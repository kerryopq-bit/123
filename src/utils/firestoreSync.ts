import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
} from '../firebase';
import type {
  AnnouncementPriority,
  AnnouncementTargetScope,
  DeskTicket,
  GuestProfile,
  HotelAnnouncement,
  LocaleCode,
  RequestCategory,
  TicketStatus,
} from '../types/guide';
import { sanitizeTargetRooms } from './announcementStore';
import { resolveRequestCategory } from './checkoutUtils';
import { resolveLocale } from './guideUtils';

const TICKETS_COLLECTION = 'tickets';
const USERS_COLLECTION = 'users';
const ANNOUNCEMENTS_COLLECTION = 'announcements';

/**
 * [旅客端 Firebase 寫入說明 & 資安提醒]
 * 1. 旅客無須登入 Google：只要在登入頁填妥「訂房大名、房號、退房日期」，即可產生高熵值
 *    ticketId（>= 24 字元）直接寫入 `/tickets/{ticketId}` 並單筆監聽櫃檯回覆。
 * 2. 若需更嚴格歸屬驗證，請在 Firebase Console 啟用 Anonymous Auth，
 *    並將匿名 `uid` 寫入 `ownerUid`（切勿使用 Google 登入彈窗干擾旅客）。
 * 3. 【資安紅線】切勿開放 `/tickets` 全體公開讀取或列表查詢（`allow list: if true`），
 *    列表查詢必須嚴格限制給已驗證的櫃檯人員（Admin）。
 */

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val.trim()) {
    return val;
  }
  return new Date().toISOString();
}

function mapDocToTicket(id: string, data: DocumentData): DeskTicket {
  const status: TicketStatus =
    data.status === 'resolved'
      ? 'resolved'
      : data.status === 'expired_cleared'
        ? 'expired_cleared'
        : 'pending';

  const ticket: DeskTicket = {
    id,
    guestName: typeof data.guestName === 'string' ? data.guestName : 'Guest',
    roomNumber: typeof data.roomNumber === 'string' ? data.roomNumber : '',
    language: resolveLocale(data.language),
    category: resolveRequestCategory(data.category),
    message: typeof data.message === 'string' ? data.message : '',
    createdAt: toIsoString(data.createdAt),
    status,
  };

  if (typeof data.checkOutDate === 'string' && data.checkOutDate.trim()) {
    ticket.checkOutDate = data.checkOutDate.trim().slice(0, 10);
  }
  if (typeof data.expiresAt === 'string' && data.expiresAt.trim()) {
    ticket.expiresAt = data.expiresAt.trim().slice(0, 40);
  }
  if (typeof data.messageZh === 'string' && data.messageZh.trim()) {
    ticket.messageZh = data.messageZh.trim();
  }
  if (data.messageTranslationFailed === true) {
    ticket.messageTranslationFailed = true;
  }
  if (typeof data.reply === 'string' && data.reply.trim()) {
    ticket.reply = data.reply.trim();
  }
  if (typeof data.replyTranslated === 'string' && data.replyTranslated.trim()) {
    ticket.replyTranslated = data.replyTranslated.trim();
  }
  if (data.replyTranslationFailed === true) {
    ticket.replyTranslationFailed = true;
  }
  if (data.repliedAt) {
    ticket.repliedAt = toIsoString(data.repliedAt);
  }
  if (data.updatedAt) {
    ticket.updatedAt = toIsoString(data.updatedAt);
  }
  if (typeof data.ownerUid === 'string' && data.ownerUid.trim()) {
    ticket.ownerUid = data.ownerUid;
  }
  return ticket;
}

export async function createCloudTicket(input: {
  id: string;
  guestName: string;
  roomNumber: string;
  checkOutDate?: string;
  expiresAt?: string;
  language: LocaleCode;
  category: RequestCategory;
  message: string;
  messageZh?: string;
  messageTranslationFailed?: boolean;
  ownerUid?: string;
}): Promise<void> {
  const path = `${TICKETS_COLLECTION}/${input.id}`;
  const payload: Record<string, unknown> = {
    guestName: (input.guestName.trim() || 'Guest').slice(0, 60),
    roomNumber: input.roomNumber.trim().slice(0, 20),
    language: resolveLocale(input.language),
    category: resolveRequestCategory(input.category),
    message: input.message.trim().slice(0, 1000),
    status: 'pending' as TicketStatus,
    createdAt: serverTimestamp(),
  };

  if (input.checkOutDate && input.checkOutDate.trim()) {
    payload.checkOutDate = input.checkOutDate.trim().slice(0, 10);
  }
  if (input.expiresAt && input.expiresAt.trim()) {
    payload.expiresAt = input.expiresAt.trim().slice(0, 40);
  }
  if (typeof input.messageZh === 'string' && input.messageZh.trim()) {
    payload.messageZh = input.messageZh.trim().slice(0, 1500);
  }
  if (input.messageTranslationFailed === true) {
    payload.messageTranslationFailed = true;
  }
  if (input.ownerUid && /^[a-zA-Z0-9_-]{1,128}$/.test(input.ownerUid)) {
    payload.ownerUid = input.ownerUid;
  }

  try {
    await setDoc(doc(db, TICKETS_COLLECTION, input.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudTicketStatus(
  ticketId: string,
  status: TicketStatus
): Promise<void> {
  const path = `${TICKETS_COLLECTION}/${ticketId}`;
  try {
    await updateDoc(doc(db, TICKETS_COLLECTION, ticketId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCloudTicketReply(
  ticketId: string,
  input: {
    reply: string;
    replyTranslated?: string;
    replyTranslationFailed: boolean;
  }
): Promise<void> {
  const path = `${TICKETS_COLLECTION}/${ticketId}`;
  const payload: Record<string, unknown> = {
    reply: input.reply.trim().slice(0, 1000),
    replyTranslationFailed: input.replyTranslationFailed,
    repliedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.replyTranslated && input.replyTranslated.trim()) {
    payload.replyTranslated = input.replyTranslated.trim().slice(0, 1500);
  } else {
    payload.replyTranslated = '';
  }

  try {
    await updateDoc(doc(db, TICKETS_COLLECTION, ticketId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudTicketMessageTranslation(
  ticketId: string,
  input: {
    messageZh?: string;
    messageTranslationFailed: boolean;
  }
): Promise<void> {
  const path = `${TICKETS_COLLECTION}/${ticketId}`;
  try {
    await updateDoc(doc(db, TICKETS_COLLECTION, ticketId), {
      messageZh: (input.messageZh ?? '').trim().slice(0, 1500),
      messageTranslationFailed: input.messageTranslationFailed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudTicket(ticketId: string): Promise<void> {
  const path = `${TICKETS_COLLECTION}/${ticketId}`;
  try {
    await deleteDoc(doc(db, TICKETS_COLLECTION, ticketId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function batchDeleteCloudTickets(
  ticketIds: string[]
): Promise<void> {
  if (ticketIds.length === 0) return;
  try {
    // Firestore batch limit is 500 operations; chunk safely at 200
    for (let i = 0; i < ticketIds.length; i += 200) {
      const batch = writeBatch(db);
      const slice = ticketIds.slice(i, i + 200);
      for (const id of slice) {
        batch.delete(doc(db, TICKETS_COLLECTION, id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, TICKETS_COLLECTION);
  }
}

/**
 * Mark tickets past their 12:00 UTC+8 check-out timestamp as `expired_cleared`.
 *
 * [未來後端排程自動刪除 / Future Backend TTL & Cron Cleanup]
 * 若需在瀏覽器未開啟時也自動清除過期資料：
 * - Firestore: 針對 `expiresAt`（改存 Firestore Timestamp）啟用 TTL Policy，
 *   或建立 Cloud Scheduler + Cloud Function 每日台灣時間 12:00 批次封存/刪除。
 * - Supabase / Postgres: 使用 `pg_cron` 每日 UTC 04:00 (台灣 12:00) 執行
 *   `UPDATE tickets SET status = 'expired_cleared' WHERE expires_at <= NOW();`
 */
export async function batchArchiveExpiredCloudTickets(
  ticketIds: string[]
): Promise<void> {
  if (ticketIds.length === 0) return;
  try {
    for (let i = 0; i < ticketIds.length; i += 200) {
      const batch = writeBatch(db);
      const slice = ticketIds.slice(i, i + 200);
      for (const id of slice) {
        batch.update(doc(db, TICKETS_COLLECTION, id), {
          status: 'expired_cleared' as TicketStatus,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, TICKETS_COLLECTION);
  }
}

/**
 * Subscribe to all tickets for verified Front Desk Admins (bounded at 100 latest docs).
 * Used for real-time cross-device sync, unread badges, and new-message alerts.
 */
export function subscribeAllTicketsForAdmin(
  onTickets: (tickets: DeskTicket[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, TICKETS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToTicket(d.id, d.data()))
        .reverse();
      onTickets(items);
    },
    (error) => {
      console.error('Admin ticket subscription error:', error);
      try {
        handleFirestoreError(error, OperationType.LIST, TICKETS_COLLECTION);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

/**
 * Subscribe to tickets owned by a signed-in Google guest user across all devices.
 */
export function subscribeGuestOwnedTickets(
  ownerUid: string,
  onTickets: (tickets: DeskTicket[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, TICKETS_COLLECTION),
    where('ownerUid', '==', ownerUid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToTicket(d.id, d.data()))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      onTickets(items);
    },
    (error) => {
      console.error('Guest ticket subscription error:', error);
      try {
        handleFirestoreError(error, OperationType.LIST, TICKETS_COLLECTION);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

/**
 * Live single-doc listener so non-signed-in guests still receive replies
 * from the front desk in real time using their private high-entropy ticket ID.
 */
export function subscribeGuestTicketById(
  ticketId: string,
  onTicket: (
    ticket: DeskTicket | null,
    meta: { fromCache: boolean; hasPendingWrites: boolean }
  ) => void
): Unsubscribe {
  const ref = doc(db, TICKETS_COLLECTION, ticketId);
  return onSnapshot(
    ref,
    (snapshot) => {
      const meta = {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      };
      if (!snapshot.exists()) {
        onTicket(null, meta);
        return;
      }
      onTicket(mapDocToTicket(snapshot.id, snapshot.data()), meta);
    },
    (error) => {
      // Silently tolerate offline/permission denials for single guest bearer IDs
      console.warn('Guest ticket doc sync warning:', error);
    }
  );
}

export async function loadCloudGuestProfile(
  userId: string
): Promise<GuestProfile | null> {
  const path = `${USERS_COLLECTION}/${userId}`;
  try {
    const snap = await getDoc(doc(db, USERS_COLLECTION, userId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      name: typeof d.name === 'string' ? d.name : '',
      room: typeof d.room === 'string' ? d.room : '',
      checkOutDate: typeof d.checkOutDate === 'string' ? d.checkOutDate : '',
      expiresAt: typeof d.expiresAt === 'string' ? d.expiresAt : '',
      language: resolveLocale(d.language),
      onboarded: Boolean(d.onboarded),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudGuestProfile(
  userId: string,
  profile: GuestProfile
): Promise<void> {
  const path = `${USERS_COLLECTION}/${userId}`;
  try {
    await setDoc(doc(db, USERS_COLLECTION, userId), {
      name: profile.name.trim().slice(0, 60),
      room: profile.room.trim().slice(0, 20),
      checkOutDate: (profile.checkOutDate ?? '').trim().slice(0, 10),
      expiresAt: (profile.expiresAt ?? '').trim().slice(0, 40),
      language: resolveLocale(profile.language),
      onboarded: Boolean(profile.onboarded),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function mapDocToAnnouncement(
  id: string,
  data: DocumentData
): HotelAnnouncement {
  const priority: AnnouncementPriority =
    data.priority === 'urgent' || data.priority === 'important'
      ? data.priority
      : 'info';
  const targetScope: AnnouncementTargetScope =
    data.targetScope === 'rooms' ? 'rooms' : 'all';
  const targetRooms = Array.isArray(data.targetRooms)
    ? sanitizeTargetRooms(data.targetRooms.map(String))
    : [];

  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    message: typeof data.message === 'string' ? data.message : '',
    priority,
    targetScope,
    targetRooms: targetScope === 'rooms' ? targetRooms : [],
    active: Boolean(data.active),
    createdAt: toIsoString(data.createdAt),
    ...(typeof data.expiresAt === 'string' && data.expiresAt
      ? { expiresAt: data.expiresAt }
      : {}),
    ...(data.updatedAt ? { updatedAt: toIsoString(data.updatedAt) } : {}),
    ...(typeof data.authorEmail === 'string' && data.authorEmail
      ? { authorEmail: data.authorEmail }
      : {}),
  };
}

export async function createCloudAnnouncement(
  announcement: HotelAnnouncement
): Promise<void> {
  const path = `${ANNOUNCEMENTS_COLLECTION}/${announcement.id}`;
  const payload: Record<string, unknown> = {
    title: announcement.title.trim().slice(0, 80),
    message: announcement.message.trim().slice(0, 600),
    priority: announcement.priority,
    targetScope: announcement.targetScope,
    targetRooms:
      announcement.targetScope === 'rooms'
        ? sanitizeTargetRooms(announcement.targetRooms)
        : [],
    active: Boolean(announcement.active),
    createdAt: serverTimestamp(),
  };

  if (announcement.expiresAt) {
    payload.expiresAt = announcement.expiresAt.trim().slice(0, 40);
  }
  if (announcement.authorEmail) {
    payload.authorEmail = announcement.authorEmail.trim().slice(0, 128);
  }

  try {
    await setDoc(doc(db, ANNOUNCEMENTS_COLLECTION, announcement.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function setCloudAnnouncementActive(
  announcementId: string,
  active: boolean
): Promise<void> {
  const path = `${ANNOUNCEMENTS_COLLECTION}/${announcementId}`;
  try {
    await updateDoc(doc(db, ANNOUNCEMENTS_COLLECTION, announcementId), {
      active: Boolean(active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudAnnouncement(
  announcementId: string
): Promise<void> {
  const path = `${ANNOUNCEMENTS_COLLECTION}/${announcementId}`;
  try {
    await deleteDoc(doc(db, ANNOUNCEMENTS_COLLECTION, announcementId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Subscribe to all announcements (active & withdrawn) for signed-in Front Desk Admin.
 */
export function subscribeAllAnnouncementsForAdmin(
  onAnnouncements: (items: HotelAnnouncement[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, ANNOUNCEMENTS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapDocToAnnouncement(d.id, d.data()));
      onAnnouncements(items);
    },
    (error) => {
      console.error('Admin announcements subscription error:', error);
      try {
        handleFirestoreError(error, OperationType.LIST, ANNOUNCEMENTS_COLLECTION);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

/**
 * Subscribe to active hotel announcements for logged-in in-house guest devices.
 * Uses a single-field equality query (`active == true`) so zero custom composite indexes are required.
 */
export function subscribeActiveAnnouncementsForGuest(
  onAnnouncements: (items: HotelAnnouncement[]) => void
): Unsubscribe {
  const q = query(
    collection(db, ANNOUNCEMENTS_COLLECTION),
    where('active', '==', true),
    limit(30)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToAnnouncement(d.id, d.data()))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onAnnouncements(items);
    },
    (error) => {
      // Silently tolerate offline / transient rules states on guest devices
      console.warn('Guest announcements sync warning:', error);
    }
  );
}

