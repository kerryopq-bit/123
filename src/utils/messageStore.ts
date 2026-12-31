import type { DeskTicket, LocaleCode, RequestCategory, TicketStatus } from '../types/guide';
import { resolveRequestCategory } from './checkoutUtils';
import { resolveLocale } from './guideUtils';

/**
 * =========================================================================
 * LocalStorage Fallback & Pure Ticket Helpers
 *
 * 當尚未以 Google 登入啟用雲端權限（或離線狀態）時，系統會以 localStorage
 * 維持同裝置即時運作與快取；一旦連接 Firebase Firestore（見 `src/utils/firestoreSync.ts`），
 * 旅客與櫃檯即自動切換至跨裝置雲端即時同步。
 *
 * [未來替換為 Supabase 的對應位置]
 * - createDeskTicket()   -> `supabase.from('tickets').insert(...)`
 * - deleteDeskTicket()   -> `supabase.from('tickets').delete().eq('id', id)`
 * - clearRoomTickets()   -> `supabase.from('tickets').delete().eq('room_number', room)`
 * =========================================================================
 */
export const MESSAGES_STORAGE_KEY = 'ferrary_hotel_desk_tickets_v1';
export const GUEST_TICKET_IDS_KEY = 'ferrary_hotel_guest_ticket_ids_v1';
export const STAFF_SESSION_KEY = 'ferrary_hotel_staff_authed_v1';
export const STAFF_SOUND_KEY = 'ferrary_hotel_staff_sound_v1';

/**
 * Generate a high-entropy URL/Firestore-safe ticket ID (>= 24 chars).
 * Satisfies Firestore rule `ticketId.size() >= 24 && isValidId(ticketId)`.
 */
export function generateSecureTicketId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `t_${crypto.randomUUID().replace(/-/g, '')}`;
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      return `t_${hex}`;
    }
  } catch {
    // Fallback below
  }
  const ts = Date.now().toString(36);
  const r1 = Math.random().toString(36).slice(2, 12);
  const r2 = Math.random().toString(36).slice(2, 12);
  return `t_${ts}${r1}${r2}`.slice(0, 36);
}

export function parseDeskTickets(raw: string | null): DeskTicket[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Partial<DeskTicket> => Boolean(item && typeof item === 'object'))
      .map((item) => {
        const status: TicketStatus =
          item.status === 'resolved'
            ? 'resolved'
            : item.status === 'expired_cleared'
              ? 'expired_cleared'
              : 'pending';
        const ticket: DeskTicket = {
          id: typeof item.id === 'string' && item.id.trim() ? item.id : generateSecureTicketId(),
          guestName: typeof item.guestName === 'string' ? item.guestName.trim().slice(0, 60) : '',
          roomNumber: typeof item.roomNumber === 'string' ? item.roomNumber.trim().slice(0, 20) : '',
          category: resolveRequestCategory(item.category),
          language: resolveLocale(item.language),
          message: typeof item.message === 'string' ? item.message.trim().slice(0, 1000) : '',
          createdAt:
            typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
          status,
        };
        if (typeof item.checkOutDate === 'string' && item.checkOutDate.trim()) {
          ticket.checkOutDate = item.checkOutDate.trim().slice(0, 10);
        }
        if (typeof item.expiresAt === 'string' && item.expiresAt.trim()) {
          ticket.expiresAt = item.expiresAt.trim();
        }
        if (typeof item.messageZh === 'string' && item.messageZh.trim()) {
          ticket.messageZh = item.messageZh.trim().slice(0, 1500);
        }
        if (item.messageTranslationFailed === true) {
          ticket.messageTranslationFailed = true;
        }
        if (typeof item.updatedAt === 'string') {
          ticket.updatedAt = item.updatedAt;
        }
        if (typeof item.reply === 'string' && item.reply.trim()) {
          ticket.reply = item.reply.trim().slice(0, 1000);
        }
        if (typeof item.replyTranslated === 'string' && item.replyTranslated.trim()) {
          ticket.replyTranslated = item.replyTranslated.trim().slice(0, 1500);
        }
        if (item.replyTranslationFailed === true) {
          ticket.replyTranslationFailed = true;
        }
        if (typeof item.repliedAt === 'string') {
          ticket.repliedAt = item.repliedAt;
        }
        if (typeof item.ownerUid === 'string' && item.ownerUid.trim()) {
          ticket.ownerUid = item.ownerUid.trim();
        }
        return ticket;
      })
      .filter((item) => item.message.length > 0);
  } catch {
    return [];
  }
}

export function serializeDeskTickets(tickets: DeskTicket[]): string {
  // Strip transient UI-only loading flags so reloads never stick on "Translating..."
  const cleaned = tickets.map((ticket) => {
    if (!ticket.messageTranslating && !ticket.replyTranslating) return ticket;
    const copy: DeskTicket = { ...ticket };
    delete copy.messageTranslating;
    delete copy.replyTranslating;
    return copy;
  });
  return JSON.stringify(cleaned);
}

export function loadDeskTickets(): DeskTicket[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseDeskTickets(window.localStorage.getItem(MESSAGES_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveDeskTickets(tickets: DeskTicket[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MESSAGES_STORAGE_KEY, serializeDeskTickets(tickets));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

export function loadGuestTicketIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_TICKET_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
      .slice(-40);
  } catch {
    return [];
  }
}

export function saveGuestTicketId(ticketId: string): string[] {
  const existing = loadGuestTicketIds();
  const next = existing.includes(ticketId)
    ? existing
    : [...existing, ticketId].slice(-40);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(GUEST_TICKET_IDS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function createDeskTicket(
  tickets: DeskTicket[],
  input: {
    guestName: string;
    roomNumber: string;
    checkOutDate?: string;
    expiresAt?: string;
    category?: RequestCategory;
    language: LocaleCode;
    message: string;
    messageZh?: string;
    messageTranslationFailed?: boolean;
    messageTranslating?: boolean;
    ownerUid?: string;
  },
  nowIso: string = new Date().toISOString(),
  idOverride?: string
): DeskTicket[] {
  const cleanMessage = input.message.trim().slice(0, 1000);
  if (!cleanMessage) return tickets;

  const newTicket: DeskTicket = {
    id: idOverride ?? generateSecureTicketId(),
    guestName: (input.guestName.trim() || 'Guest').slice(0, 60),
    roomNumber: input.roomNumber.trim().slice(0, 20),
    category: resolveRequestCategory(input.category),
    language: resolveLocale(input.language),
    message: cleanMessage,
    createdAt: nowIso,
    status: 'pending',
  };

  if (typeof input.checkOutDate === 'string' && input.checkOutDate.trim()) {
    newTicket.checkOutDate = input.checkOutDate.trim().slice(0, 10);
  }
  if (typeof input.expiresAt === 'string' && input.expiresAt.trim()) {
    newTicket.expiresAt = input.expiresAt.trim();
  }
  if (typeof input.messageZh === 'string' && input.messageZh.trim()) {
    newTicket.messageZh = input.messageZh.trim().slice(0, 1500);
  }
  if (input.messageTranslationFailed) {
    newTicket.messageTranslationFailed = true;
  }
  if (input.messageTranslating) {
    newTicket.messageTranslating = true;
  }
  if (input.ownerUid) {
    newTicket.ownerUid = input.ownerUid;
  }

  return [...tickets, newTicket];
}

export function toggleDeskTicketStatus(
  tickets: DeskTicket[],
  ticketId: string
): DeskTicket[] {
  return tickets.map((ticket) =>
    ticket.id === ticketId
      ? {
          ...ticket,
          status: ticket.status === 'pending' ? 'resolved' : 'pending',
        }
      : ticket
  );
}

export function setDeskTicketReply(
  tickets: DeskTicket[],
  ticketId: string,
  replyText: string,
  nowIso: string = new Date().toISOString(),
  translation?: {
    replyTranslated?: string;
    replyTranslationFailed?: boolean;
    replyTranslating?: boolean;
  }
): DeskTicket[] {
  const clean = replyText.trim().slice(0, 1000);
  if (!clean) return tickets;
  return tickets.map((ticket) => {
    if (ticket.id !== ticketId) return ticket;
    const updated: DeskTicket = {
      ...ticket,
      reply: clean,
      repliedAt: nowIso,
      updatedAt: nowIso,
    };
    if (translation?.replyTranslating) {
      updated.replyTranslating = true;
      delete updated.replyTranslated;
      delete updated.replyTranslationFailed;
    } else if (translation?.replyTranslated && translation.replyTranslated.trim()) {
      updated.replyTranslated = translation.replyTranslated.trim().slice(0, 1500);
      delete updated.replyTranslationFailed;
      delete updated.replyTranslating;
    } else if (translation?.replyTranslationFailed) {
      delete updated.replyTranslated;
      delete updated.replyTranslating;
      updated.replyTranslationFailed = true;
    } else {
      delete updated.replyTranslating;
    }
    return updated;
  });
}

export function updateTicketMessageTranslation(
  tickets: DeskTicket[],
  ticketId: string,
  result: { messageZh?: string; messageTranslationFailed: boolean; messageTranslating?: boolean }
): DeskTicket[] {
  return tickets.map((ticket) => {
    if (ticket.id !== ticketId) return ticket;
    const next: DeskTicket = { ...ticket };
    if (result.messageTranslating) {
      next.messageTranslating = true;
      delete next.messageTranslationFailed;
      return next;
    }
    delete next.messageTranslating;
    if (result.messageZh && result.messageZh.trim()) {
      next.messageZh = result.messageZh.trim().slice(0, 1500);
    }
    if (result.messageTranslationFailed) {
      next.messageTranslationFailed = true;
    } else {
      delete next.messageTranslationFailed;
    }
    return next;
  });
}

export function deleteDeskTicket(
  tickets: DeskTicket[],
  ticketId: string
): DeskTicket[] {
  return tickets.filter((ticket) => ticket.id !== ticketId);
}

export function clearResolvedTickets(tickets: DeskTicket[]): DeskTicket[] {
  return tickets.filter((ticket) => ticket.status !== 'resolved');
}

export function normalizeRoomKey(room: string): string {
  return room.trim().toLowerCase().replace(/\s+/g, '');
}

export function findRoomTicketIds(
  tickets: DeskTicket[],
  roomNumber: string
): string[] {
  const target = normalizeRoomKey(roomNumber);
  if (!target) return [];
  return tickets
    .filter((ticket) => normalizeRoomKey(ticket.roomNumber) === target)
    .map((ticket) => ticket.id);
}

export function clearRoomTickets(
  tickets: DeskTicket[],
  roomNumber: string
): DeskTicket[] {
  const target = normalizeRoomKey(roomNumber);
  if (!target) return tickets;
  return tickets.filter((ticket) => normalizeRoomKey(ticket.roomNumber) !== target);
}

export function mergeTicketsById(
  localTickets: DeskTicket[],
  cloudTickets: DeskTicket[]
): DeskTicket[] {
  const map = new Map<string, DeskTicket>();
  for (const t of localTickets) {
    map.set(t.id, t);
  }
  for (const t of cloudTickets) {
    const prev = map.get(t.id);
    if (prev) {
      const merged: DeskTicket = { ...t };
      // Keep active transient translation indicator until cloud receives translated text or fails
      if (prev.messageTranslating && !t.messageZh && !t.messageTranslationFailed) {
        merged.messageTranslating = true;
      }
      if (prev.replyTranslating && !t.replyTranslated && !t.replyTranslationFailed) {
        merged.replyTranslating = true;
      }
      map.set(t.id, merged);
    } else {
      map.set(t.id, t);
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)
  );
}

export function countPendingTickets(tickets: DeskTicket[]): number {
  return tickets.filter((ticket) => ticket.status === 'pending').length;
}

export function verifyStaffCredentials(
  usernameInput: string,
  passwordInput: string,
  expectedUsername: string,
  expectedPassword: string
): boolean {
  return (
    usernameInput.trim() === expectedUsername &&
    passwordInput === expectedPassword
  );
}

export function formatTicketTime(iso: string, locale: LocaleCode): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return date.toLocaleString(locale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
