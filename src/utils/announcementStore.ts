import type {
  AnnouncementPriority,
  AnnouncementTargetScope,
  HotelAnnouncement,
  LocaleCode,
} from '../types/guide';
import { isValidRoomNumber, VALID_HOTEL_ROOMS } from './checkoutUtils';

export const ANNOUNCEMENTS_STORAGE_KEY = 'ferrary_hotel_announcements_v1';
export const DISMISSED_ANNOUNCEMENTS_KEY = 'ferrary_hotel_dismissed_announcements_v1';
export const ANNOUNCEMENT_TRANSLATIONS_KEY = 'ferrary_hotel_announcement_translations_v1';

export interface FloorGroup {
  floor: number;
  label: string;
  rooms: string[];
}

export interface AnnouncementTranslationCacheEntry {
  title?: string;
  message: string;
}

export type AnnouncementTranslationCache = Record<
  string,
  AnnouncementTranslationCacheEntry
>;

export function getTranslationCacheKey(
  announcementId: string,
  locale: LocaleCode
): string {
  return `${announcementId}::${locale}`;
}

export function generateAnnouncementId(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `ann_${Date.now().toString(36)}_${hex}`;
}

/**
 * Group valid hotel room numbers by floor (3F, 5F–12F — no 4th floor).
 */
export function groupRoomsByFloor(
  rooms: Iterable<string> = VALID_HOTEL_ROOMS
): FloorGroup[] {
  const byFloor = new Map<number, string[]>();
  for (const room of rooms) {
    const trimmed = room.trim();
    if (!isValidRoomNumber(trimmed)) continue;
    const num = Number(trimmed);
    const floor = Math.floor(num / 100);
    const list = byFloor.get(floor) ?? [];
    if (!list.includes(trimmed)) {
      list.push(trimmed);
    }
    byFloor.set(floor, list);
  }
  return Array.from(byFloor.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([floor, list]) => ({
      floor,
      label: `${floor}F`,
      rooms: list.sort((a, b) => Number(a) - Number(b)),
    }));
}

/**
 * Keep only valid hotel rooms, deduplicated and sorted numerically.
 */
export function sanitizeTargetRooms(rooms: readonly string[]): string[] {
  const unique = new Set<string>();
  for (const raw of rooms) {
    const trimmed = raw.trim();
    if (isValidRoomNumber(trimmed)) {
      unique.add(trimmed);
    }
  }
  return Array.from(unique).sort((a, b) => Number(a) - Number(b));
}

export function computeExpiryIso(
  hours: number | null | undefined,
  nowMs: number = Date.now()
): string | undefined {
  if (typeof hours !== 'number' || !Number.isFinite(hours) || hours <= 0) {
    return undefined;
  }
  return new Date(nowMs + hours * 3_600_000).toISOString();
}

export interface CreateAnnouncementInput {
  title?: string;
  message: string;
  priority: AnnouncementPriority;
  targetScope: AnnouncementTargetScope;
  targetRooms?: string[];
  expiresInHours?: number | null;
  authorEmail?: string;
  nowMs?: number;
}

export type CreateAnnouncementResult =
  | { ok: true; announcement: HotelAnnouncement }
  | { ok: false; error: 'empty_message' | 'no_rooms_selected' };

export function createAnnouncementRecord(
  input: CreateAnnouncementInput
): CreateAnnouncementResult {
  const cleanMessage = input.message.trim().slice(0, 600);
  if (!cleanMessage) {
    return { ok: false, error: 'empty_message' };
  }

  const cleanTitle = (input.title ?? '').trim().slice(0, 80);
  const validPriority: AnnouncementPriority =
    input.priority === 'urgent' || input.priority === 'important'
      ? input.priority
      : 'info';
  const validScope: AnnouncementTargetScope =
    input.targetScope === 'rooms' ? 'rooms' : 'all';

  let cleanRooms: string[] = [];
  if (validScope === 'rooms') {
    cleanRooms = sanitizeTargetRooms(input.targetRooms ?? []);
    if (cleanRooms.length === 0) {
      return { ok: false, error: 'no_rooms_selected' };
    }
  }

  const nowMs = typeof input.nowMs === 'number' ? input.nowMs : Date.now();
  const createdAt = new Date(nowMs).toISOString();
  const expiresAt = computeExpiryIso(input.expiresInHours, nowMs);

  const announcement: HotelAnnouncement = {
    id: generateAnnouncementId(),
    title: cleanTitle,
    message: cleanMessage,
    priority: validPriority,
    targetScope: validScope,
    targetRooms: cleanRooms,
    active: true,
    createdAt,
    ...(expiresAt ? { expiresAt } : {}),
    ...(input.authorEmail ? { authorEmail: input.authorEmail.trim().slice(0, 128) } : {}),
  };

  return { ok: true, announcement };
}

export function isAnnouncementExpired(
  announcement: Pick<HotelAnnouncement, 'expiresAt'>,
  nowMs: number = Date.now()
): boolean {
  if (!announcement.expiresAt) return false;
  const ts = Date.parse(announcement.expiresAt);
  if (Number.isNaN(ts)) return false;
  return nowMs >= ts;
}

const PRIORITY_RANK: Record<AnnouncementPriority, number> = {
  urgent: 0,
  important: 1,
  info: 2,
};

/**
 * Filter active, non-expired announcements that apply to a specific valid room number.
 * Sorted by urgency (urgent -> important -> info) then newest first.
 */
export function filterAnnouncementsForRoom(
  announcements: readonly HotelAnnouncement[],
  roomNumber: string,
  nowMs: number = Date.now()
): HotelAnnouncement[] {
  const normalizedRoom = roomNumber.trim();
  if (!isValidRoomNumber(normalizedRoom)) {
    return [];
  }

  return announcements
    .filter((item) => {
      if (!item.active) return false;
      if (isAnnouncementExpired(item, nowMs)) return false;
      if (item.targetScope === 'all') return true;
      return Array.isArray(item.targetRooms) && item.targetRooms.includes(normalizedRoom);
    })
    .sort((a, b) => {
      const rankDiff = (PRIORITY_RANK[a.priority] ?? 2) - (PRIORITY_RANK[b.priority] ?? 2);
      if (rankDiff !== 0) return rankDiff;
      return b.createdAt.localeCompare(a.createdAt);
    });
}

export function sortAnnouncementsForStaff(
  announcements: readonly HotelAnnouncement[]
): HotelAnnouncement[] {
  return [...announcements].sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function mergeAnnouncementsById(
  localItems: readonly HotelAnnouncement[],
  cloudItems: readonly HotelAnnouncement[]
): HotelAnnouncement[] {
  const map = new Map<string, HotelAnnouncement>();
  for (const item of localItems) {
    map.set(item.id, item);
  }
  for (const item of cloudItems) {
    map.set(item.id, item);
  }
  return Array.from(map.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function countUnreadAnnouncements(
  visibleAnnouncements: readonly HotelAnnouncement[],
  dismissedIds: readonly string[]
): number {
  const dismissedSet = new Set(dismissedIds);
  let unread = 0;
  for (const item of visibleAnnouncements) {
    if (!dismissedSet.has(item.id)) unread += 1;
  }
  return unread;
}

export function loadAnnouncements(): HotelAnnouncement[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ANNOUNCEMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is HotelAnnouncement =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.message === 'string' &&
          typeof item.createdAt === 'string'
      )
      .map((item) => ({
        id: item.id,
        title: typeof item.title === 'string' ? item.title : '',
        message: item.message,
        priority:
          item.priority === 'urgent' || item.priority === 'important'
            ? item.priority
            : 'info',
        targetScope: item.targetScope === 'rooms' ? 'rooms' : 'all',
        targetRooms: Array.isArray(item.targetRooms)
          ? sanitizeTargetRooms(item.targetRooms.map(String))
          : [],
        active: Boolean(item.active),
        createdAt: item.createdAt,
        ...(typeof item.expiresAt === 'string' && item.expiresAt
          ? { expiresAt: item.expiresAt }
          : {}),
        ...(typeof item.updatedAt === 'string' && item.updatedAt
          ? { updatedAt: item.updatedAt }
          : {}),
        ...(typeof item.authorEmail === 'string' && item.authorEmail
          ? { authorEmail: item.authorEmail }
          : {}),
      }));
  } catch {
    return [];
  }
}

export function saveAnnouncements(items: readonly HotelAnnouncement[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ANNOUNCEMENTS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function loadDismissedAnnouncementIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DISMISSED_ANNOUNCEMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function saveDismissedAnnouncementIds(ids: readonly string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(new Set(ids)).slice(-100);
    window.localStorage.setItem(DISMISSED_ANNOUNCEMENTS_KEY, JSON.stringify(unique));
  } catch {
    // ignore storage errors
  }
}

export function loadAnnouncementTranslations(): AnnouncementTranslationCache {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ANNOUNCEMENT_TRANSLATIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as AnnouncementTranslationCache;
  } catch {
    return {};
  }
}

export function saveAnnouncementTranslations(
  cache: AnnouncementTranslationCache
): void {
  if (typeof window === 'undefined') return;
  try {
    // Keep cache bounded to latest 120 entries
    const entries = Object.entries(cache).slice(-120);
    window.localStorage.setItem(
      ANNOUNCEMENT_TRANSLATIONS_KEY,
      JSON.stringify(Object.fromEntries(entries))
    );
  } catch {
    // ignore storage errors
  }
}
