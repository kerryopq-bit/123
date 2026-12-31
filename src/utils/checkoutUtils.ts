import type { DeskTicket, RequestCategory } from '../types/guide';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Strict allowlist of valid Ferrary Hotel Taipei room numbers:
 * 301–312, 501–512, 601–612, 701–712, 801–812, 901–912,
 * 1001–1012, 1101–1112, 1201–1207 (no 4th floor; 103 rooms total).
 * Must stay 1-to-1 in sync with `server/roomWifiData.ts` (without importing any Wi-Fi secrets).
 */
export const VALID_HOTEL_ROOMS: ReadonlySet<string> = (() => {
  const rooms = new Set<string>();
  const twelveRoomFloors = [3, 5, 6, 7, 8, 9, 10, 11];
  for (const floor of twelveRoomFloors) {
    for (let num = 1; num <= 12; num += 1) {
      rooms.add(`${floor}${String(num).padStart(2, '0')}`);
    }
  }
  for (let num = 1; num <= 7; num += 1) {
    rooms.add(`12${String(num).padStart(2, '0')}`);
  }
  return rooms;
})();

export const REQUEST_CATEGORY_ORDER: RequestCategory[] = [
  'housekeeping',
  'maintenance',
  'transport',
  'local-info',
  'other',
];

export function isValidRequestCategory(value: unknown): value is RequestCategory {
  return (
    typeof value === 'string' &&
    REQUEST_CATEGORY_ORDER.includes(value as RequestCategory)
  );
}

export function resolveRequestCategory(value: unknown): RequestCategory {
  return isValidRequestCategory(value) ? value : 'other';
}

/**
 * Return today's date string (`YYYY-MM-DD`) in Taiwan time (UTC+8).
 */
export function getTaipeiTodayDateString(nowMs: number = Date.now()): string {
  const taipeiOffsetMs = 8 * 60 * 60 * 1000;
  const shifted = new Date(nowMs + taipeiOffsetMs);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Return tomorrow's date string (`YYYY-MM-DD`) in Taiwan time (UTC+8).
 */
export function getTaipeiTomorrowDateString(nowMs: number = Date.now()): string {
  return getTaipeiTodayDateString(nowMs + 24 * 60 * 60 * 1000);
}

/**
 * Compute exact UTC ISO timestamp for 12:00:00 PM Taiwan time (UTC+8)
 * on the given check-out date (`YYYY-MM-DD`).
 */
export function computeTaipeiCheckoutExpiresAt(checkOutDate: string): string | null {
  const clean = checkOutDate.trim();
  if (!DATE_RE.test(clean)) return null;
  const parsed = Date.parse(`${clean}T12:00:00+08:00`);
  if (Number.isNaN(parsed)) return null;
  const [y, m, d] = clean.split('-').map(Number);
  // Reject impossible calendar dates like 2026-02-31
  const verify = new Date(Date.UTC(y, m - 1, d));
  if (
    verify.getUTCFullYear() !== y ||
    verify.getUTCMonth() !== m - 1 ||
    verify.getUTCDate() !== d
  ) {
    return null;
  }
  return new Date(parsed).toISOString();
}

export function isValidRoomNumber(room: string): boolean {
  const clean = room.trim();
  return VALID_HOTEL_ROOMS.has(clean);
}

export function isValidCheckOutDate(
  dateStr: string,
  nowMs: number = Date.now()
): boolean {
  const clean = dateStr.trim();
  if (!computeTaipeiCheckoutExpiresAt(clean)) return false;
  const today = getTaipeiTodayDateString(nowMs);
  return clean >= today;
}

export type GuestValidationErrorKey =
  | 'nameRequired'
  | 'roomRequired'
  | 'roomInvalid'
  | 'checkOutRequired'
  | 'checkOutPast';

export interface GuestLoginValidationResult {
  valid: boolean;
  errors: {
    name?: GuestValidationErrorKey;
    room?: GuestValidationErrorKey;
    checkOutDate?: GuestValidationErrorKey;
  };
  expiresAt?: string;
}

export function validateGuestLogin(
  input: { name: string; room: string; checkOutDate: string },
  nowMs: number = Date.now()
): GuestLoginValidationResult {
  const errors: GuestLoginValidationResult['errors'] = {};
  const cleanName = input.name.trim();
  const cleanRoom = input.room.trim();
  const cleanDate = input.checkOutDate.trim();

  if (!cleanName) {
    errors.name = 'nameRequired';
  }

  if (!cleanRoom) {
    errors.room = 'roomRequired';
  } else if (!isValidRoomNumber(cleanRoom)) {
    errors.room = 'roomInvalid';
  }

  let expiresAt: string | undefined;
  if (!cleanDate) {
    errors.checkOutDate = 'checkOutRequired';
  } else {
    const computed = computeTaipeiCheckoutExpiresAt(cleanDate);
    if (!computed) {
      errors.checkOutDate = 'checkOutRequired';
    } else if (cleanDate < getTaipeiTodayDateString(nowMs)) {
      errors.checkOutDate = 'checkOutPast';
    } else {
      expiresAt = computed;
    }
  }

  return {
    valid: Object.keys(errors).length === 0 && Boolean(expiresAt),
    errors,
    expiresAt,
  };
}

export function isExpiredAt(
  expiresAtIso: string | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!expiresAtIso) return false;
  const ts = Date.parse(expiresAtIso);
  if (Number.isNaN(ts)) return false;
  return nowMs >= ts;
}

export function formatCheckOutShort(checkOutDate: string): string {
  const clean = checkOutDate.trim();
  if (!DATE_RE.test(clean)) return '';
  const [, month, day] = clean.split('-');
  return `${month}/${day}`;
}

export function formatExpiresTaipei(expiresAtIso: string | undefined): string {
  if (!expiresAtIso) return '';
  const ms = Date.parse(expiresAtIso);
  if (Number.isNaN(ms)) return '';
  const taipei = new Date(ms + 8 * 60 * 60 * 1000);
  const mm = String(taipei.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(taipei.getUTCDate()).padStart(2, '0');
  const hh = String(taipei.getUTCHours()).padStart(2, '0');
  const min = String(taipei.getUTCMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${min}`;
}

/**
 * Mark tickets whose check-out expiry (`expiresAt`) has passed as `expired_cleared`.
 */
export function autoArchiveExpiredTickets(
  tickets: DeskTicket[],
  nowMs: number = Date.now()
): { nextTickets: DeskTicket[]; newlyExpiredIds: string[] } {
  const newlyExpiredIds: string[] = [];
  const nextTickets = tickets.map((ticket) => {
    if (
      ticket.status !== 'expired_cleared' &&
      isExpiredAt(ticket.expiresAt, nowMs)
    ) {
      newlyExpiredIds.push(ticket.id);
      return {
        ...ticket,
        status: 'expired_cleared' as const,
      };
    }
    return ticket;
  });
  return { nextTickets, newlyExpiredIds };
}

/**
 * Sort tickets for Staff Inbox timeline mode:
 * Pending newest first -> Resolved newest first -> Expired archived newest first.
 */
export function sortTicketsForInbox(tickets: DeskTicket[]): DeskTicket[] {
  const rank = (status: DeskTicket['status']) => {
    if (status === 'pending') return 0;
    if (status === 'resolved') return 1;
    return 2;
  };
  return [...tickets].sort((a, b) => {
    const rDiff = rank(a.status) - rank(b.status);
    if (rDiff !== 0) return rDiff;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export interface RoomTicketGroup {
  roomKey: string;
  roomNumber: string;
  guestName: string;
  checkOutDate?: string;
  expiresAt?: string;
  pendingCount: number;
  resolvedCount: number;
  expiredCount: number;
  latestAt: string;
  latestPreview: string;
  tickets: DeskTicket[];
}

export function groupTicketsByRoom(tickets: DeskTicket[]): RoomTicketGroup[] {
  const groups = new Map<string, RoomTicketGroup>();

  for (const ticket of tickets) {
    const key = ticket.roomNumber.trim().toLowerCase() || '__unknown__';
    const existing = groups.get(key);
    const preview = ticket.messageZh || ticket.message;

    if (!existing) {
      groups.set(key, {
        roomKey: key,
        roomNumber: ticket.roomNumber.trim() || '—',
        guestName: ticket.guestName,
        checkOutDate: ticket.checkOutDate,
        expiresAt: ticket.expiresAt,
        pendingCount: ticket.status === 'pending' ? 1 : 0,
        resolvedCount: ticket.status === 'resolved' ? 1 : 0,
        expiredCount: ticket.status === 'expired_cleared' ? 1 : 0,
        latestAt: ticket.createdAt,
        latestPreview: preview,
        tickets: [ticket],
      });
    } else {
      existing.tickets.push(ticket);
      if (ticket.status === 'pending') existing.pendingCount += 1;
      else if (ticket.status === 'resolved') existing.resolvedCount += 1;
      else existing.expiredCount += 1;

      if (ticket.createdAt >= existing.latestAt) {
        existing.latestAt = ticket.createdAt;
        existing.guestName = ticket.guestName;
        existing.latestPreview = preview;
        if (ticket.checkOutDate) existing.checkOutDate = ticket.checkOutDate;
        if (ticket.expiresAt) existing.expiresAt = ticket.expiresAt;
      }
    }
  }

  return Array.from(groups.values())
    .map((group) => ({
      ...group,
      tickets: [...group.tickets].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      ),
    }))
    .sort((a, b) => {
      if (a.pendingCount > 0 && b.pendingCount === 0) return -1;
      if (b.pendingCount > 0 && a.pendingCount === 0) return 1;
      return b.latestAt.localeCompare(a.latestAt);
    });
}
