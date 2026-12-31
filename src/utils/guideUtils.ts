import type {
  FoodSubcategory,
  GuestProfile,
  GuestRole,
  HotelPlace,
  LocaleCode,
  PlaceCategory,
} from '../types/guide';
import { isExpiredAt, isValidRoomNumber } from './checkoutUtils';

export const SUPPORTED_LOCALES: LocaleCode[] = [
  'zh-TW',
  'en',
  'ja',
  'ko',
  'vi',
  'th',
  'tl',
];

export const DEFAULT_LOCALE: LocaleCode = 'en';

export const GUEST_STORAGE_KEY = 'ferrary_hotel_guest_profile_v1';
export const REMEMBERED_GUEST_KEY = 'ferrary_hotel_remembered_guest_v1';

export interface RememberedGuestDraft {
  name: string;
  room: string;
  checkOutDate: string;
  expiresAt: string;
}

export function isValidLocale(value: unknown): value is LocaleCode {
  return (
    typeof value === 'string' &&
    SUPPORTED_LOCALES.includes(value as LocaleCode)
  );
}

export function resolveLocale(value: unknown): LocaleCode {
  return isValidLocale(value) ? value : DEFAULT_LOCALE;
}

export function resolveGuestRole(
  role: unknown,
  room?: string,
  checkOutDate?: string
): GuestRole {
  if (role === 'visitor' || role === 'guest') return role;
  if ((room ?? '').trim() || (checkOutDate ?? '').trim()) return 'guest';
  return 'guest';
}

export function filterPlaces(
  places: HotelPlace[],
  category: PlaceCategory,
  searchQuery: string,
  locale: LocaleCode,
  foodSubcategory: FoodSubcategory = 'all-food'
): HotelPlace[] {
  const trimmed = searchQuery.trim().toLowerCase();

  return places.filter((place) => {
    const matchesCategory = category === 'all' || place.category === category;
    if (!matchesCategory) return false;
    if (
      category === 'food' &&
      foodSubcategory !== 'all-food' &&
      place.foodSubcategory !== foodSubcategory
    ) {
      return false;
    }
    if (!trimmed) return true;

    const localizedName = (place.name[locale] ?? '').toLowerCase();
    const englishName = (place.name.en ?? '').toLowerCase();
    const chineseName = (place.name['zh-TW'] ?? '').toLowerCase();
    const localizedTip = (place.tip[locale] ?? '').toLowerCase();
    const highlightsText = place.highlights
      .map((item) => `${item[locale] ?? ''} ${item.en ?? ''}`.toLowerCase())
      .join(' ');

    return (
      localizedName.includes(trimmed) ||
      englishName.includes(trimmed) ||
      chineseName.includes(trimmed) ||
      localizedTip.includes(trimmed) ||
      highlightsText.includes(trimmed)
    );
  });
}

export function countFoodBySubcategory(
  places: HotelPlace[]
): Record<FoodSubcategory, number> {
  const counts: Record<FoodSubcategory, number> = {
    'all-food': 0,
    'local-snacks': 0,
    'hotpot-dining': 0,
    'cafe-dessert': 0,
    'fast-late': 0,
  };

  for (const place of places) {
    if (place.category !== 'food') continue;
    counts['all-food'] += 1;
    if (place.foodSubcategory) {
      counts[place.foodSubcategory] += 1;
    }
  }

  return counts;
}

export function countPlacesByCategory(
  places: HotelPlace[],
  tipsCount: number = 0,
  toursCount: number = 0
): Record<PlaceCategory, number> {
  const counts: Record<PlaceCategory, number> = {
    all: places.length,
    food: 0,
    attractions: 0,
    essentials: 0,
    'must-visit': 0,
    tours: toursCount,
    tips: tipsCount,
  };

  for (const place of places) {
    counts[place.category] += 1;
  }

  return counts;
}

export function buildGoogleMapsUrl(query: string): string {
  const cleaned = query.trim();
  if (!cleaned) {
    return 'https://www.google.com/maps/search/?api=1&query=Ferrary+Hotel+Taipei';
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    cleaned
  )}`;
}

export function parseGuestProfile(raw: string | null): GuestProfile | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<GuestProfile>;
    if (!parsed || typeof parsed !== 'object') return null;

    const name = typeof parsed.name === 'string' ? parsed.name.trim().slice(0, 60) : '';
    const room = typeof parsed.room === 'string' ? parsed.room.trim().slice(0, 20) : '';
    const checkOutDate =
      typeof parsed.checkOutDate === 'string' ? parsed.checkOutDate.trim().slice(0, 10) : '';
    const expiresAt =
      typeof parsed.expiresAt === 'string' ? parsed.expiresAt.trim() : '';

    return {
      role: resolveGuestRole(parsed.role, room, checkOutDate),
      name,
      room,
      checkOutDate,
      expiresAt,
      language: resolveLocale(parsed.language),
      onboarded: Boolean(parsed.onboarded),
    };
  } catch {
    return null;
  }
}

export function serializeGuestProfile(profile: GuestProfile): string {
  const name = profile.name.trim().slice(0, 60);
  const room = profile.room.trim().slice(0, 20);
  const checkOutDate = (profile.checkOutDate ?? '').trim().slice(0, 10);
  const expiresAt = (profile.expiresAt ?? '').trim();

  return JSON.stringify({
    role: resolveGuestRole(profile.role, room, checkOutDate),
    name,
    room,
    checkOutDate,
    expiresAt,
    language: resolveLocale(profile.language),
    onboarded: Boolean(profile.onboarded),
  });
}

export function parseRememberedGuest(
  raw: string | null,
  nowMs: number = Date.now()
): RememberedGuestDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<RememberedGuestDraft>;
    if (!parsed || typeof parsed !== 'object') return null;

    const name = typeof parsed.name === 'string' ? parsed.name.trim().slice(0, 60) : '';
    const room = typeof parsed.room === 'string' ? parsed.room.trim().slice(0, 20) : '';
    const checkOutDate =
      typeof parsed.checkOutDate === 'string' ? parsed.checkOutDate.trim().slice(0, 10) : '';
    const expiresAt = typeof parsed.expiresAt === 'string' ? parsed.expiresAt.trim() : '';

    if (!name || !room || !checkOutDate || !expiresAt) return null;
    if (!isValidRoomNumber(room)) return null;
    // Privacy rule: automatically discard remembered guest data once past check-out 12:00 UTC+8
    if (isExpiredAt(expiresAt, nowMs)) return null;

    return { name, room, checkOutDate, expiresAt };
  } catch {
    return null;
  }
}

export function serializeRememberedGuest(draft: RememberedGuestDraft): string {
  return JSON.stringify({
    name: draft.name.trim().slice(0, 60),
    room: draft.room.trim().slice(0, 20),
    checkOutDate: draft.checkOutDate.trim().slice(0, 10),
    expiresAt: draft.expiresAt.trim(),
  });
}

export function formatDisplayName(
  profile: Pick<GuestProfile, 'name' | 'room'>,
  fallbackGuestLabel: string
): string {
  const cleanName = profile.name.trim();
  const cleanRoom = profile.room.trim();

  if (cleanName && cleanRoom) {
    return `${cleanName} (#${cleanRoom})`;
  }
  if (cleanName) {
    return cleanName;
  }
  if (cleanRoom) {
    return `${fallbackGuestLabel} #${cleanRoom}`;
  }
  return fallbackGuestLabel;
}

export function formatGreeting(template: string, name: string): string {
  return template.replace('{name}', name);
}
