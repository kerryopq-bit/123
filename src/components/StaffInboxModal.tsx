import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Archive,
  Bell,
  BellOff,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cloud,
  HardDrive,
  Inbox,
  Languages,
  LayoutList,
  Layers,
  Loader2,
  LogOut,
  Megaphone,
  RefreshCw,
  Reply,
  Search,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ANNOUNCEMENT_STRINGS } from '../data/announcementStrings';
import {
  CATEGORY_ACTIVE_STYLES,
  CATEGORY_BADGE_STYLES,
  type AuthInboxStrings,
} from '../data/authInboxStrings';
import { LANGUAGE_OPTIONS } from '../data/translations';
import type { SyncUpgradeStrings } from '../data/syncStrings';
import type { UpgradeUIStrings } from '../data/upgradeStrings';
import type {
  DeskTicket,
  HotelAnnouncement,
  LocaleCode,
  RequestCategory,
} from '../types/guide';
import { isAnnouncementExpired } from '../utils/announcementStore';
import {
  REQUEST_CATEGORY_ORDER,
  formatExpiresTaipei,
  groupTicketsByRoom,
  sortTicketsForInbox,
} from '../utils/checkoutUtils';
import {
  findRoomTicketIds,
  formatTicketTime,
} from '../utils/messageStore';
import type { DesktopPermissionState } from '../utils/notifications';
import { StaffBroadcastPanel } from './StaffBroadcastPanel';

interface StaffInboxModalProps {
  open: boolean;
  locale: LocaleCode;
  tickets: DeskTicket[];
  announcements: HotelAnnouncement[];
  isCloudAdmin: boolean;
  adminEmail?: string | null;
  soundEnabled: boolean;
  desktopPermission: DesktopPermissionState;
  syncError: string | null;
  u: UpgradeUIStrings;
  s: SyncUpgradeStrings;
  a: AuthInboxStrings;
  closeLabel: string;
  onClose: () => void;
  onSignOut: () => void;
  onToggleSound: () => void;
  onRequestDesktopAlerts: () => void;
  onSwitchToGoogleSync: () => void;
  onToggleStatus: (ticketId: string) => void;
  onSaveReply: (ticketId: string, replyText: string) => void;
  onRetryMessageTranslation: (ticket: DeskTicket) => Promise<void>;
  onDeleteTicket: (ticketId: string) => Promise<void>;
  onClearRoom: (roomNumber: string) => Promise<number>;
  onClearResolved: () => Promise<number>;
  onCreateAnnouncement: (announcement: HotelAnnouncement) => Promise<void>;
  onToggleAnnouncementActive: (
    announcementId: string,
    nextActive: boolean
  ) => Promise<void>;
  onDeleteAnnouncement: (announcementId: string) => Promise<void>;
}

type StaffPortalTab = 'inbox' | 'broadcast';
type InboxStatusTab = 'all' | 'pending' | 'resolved' | 'expired_cleared';
type InboxViewMode = 'timeline' | 'by-room';

function getLangMeta(code: LocaleCode) {
  return (
    LANGUAGE_OPTIONS.find((item) => item.code === code) ?? LANGUAGE_OPTIONS[0]
  );
}

interface StaffTicketCardProps {
  ticket: DeskTicket;
  compact: boolean;
  locale: LocaleCode;
  draft: string;
  isSaved: boolean;
  isRetrying: boolean;
  isShowingOriginal: boolean;
  isConfirmingDelete: boolean;
  cleanupBusy: boolean;
  u: UpgradeUIStrings;
  s: SyncUpgradeStrings;
  a: AuthInboxStrings;
  onDraftChange: (ticketId: string, value: string) => void;
  onReplySubmit: (ticketId: string, text: string) => void;
  onToggleOriginal: (ticketId: string) => void;
  onRetryTranslate: (ticket: DeskTicket) => void;
  onToggleStatus: (ticketId: string) => void;
  onRequestDelete: (ticketId: string) => void;
  onCancelDelete: () => void;
  onConfirmDelete: (ticketId: string) => void;
}

const StaffTicketCard = memo(function StaffTicketCard({
  ticket,
  compact,
  locale,
  draft,
  isSaved,
  isRetrying,
  isShowingOriginal,
  isConfirmingDelete,
  cleanupBusy,
  u,
  s,
  a,
  onDraftChange,
  onReplySubmit,
  onToggleOriginal,
  onRetryTranslate,
  onToggleStatus,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: StaffTicketCardProps) {
  const langMeta = getLangMeta(ticket.language);
  const isResolved = ticket.status === 'resolved';
  const isArchived = ticket.status === 'expired_cleared';
  const needsZhTranslation = ticket.language !== 'zh-TW';
  const hasZhTranslation = Boolean(
    needsZhTranslation && ticket.messageZh && ticket.messageZh.trim()
  );
  const displayMessage =
    hasZhTranslation && !isShowingOriginal
      ? ticket.messageZh!
      : ticket.message;
  const translationUnavailable =
    needsZhTranslation &&
    !hasZhTranslation &&
    Boolean(ticket.messageTranslationFailed);
  const expiresLabel = formatExpiresTaipei(ticket.expiresAt);

  return (
    <article
      data-testid={`inbox-ticket-${ticket.id}`}
      className={`rounded-2xl border bg-white ${
        compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
      } shadow-xs space-y-3 ${
        isArchived
          ? 'border-[#D8CEBC] opacity-90'
          : isResolved
            ? 'border-[#E4DBCB]'
            : 'border-[#C59B4D]'
      }`}
    >
      {/* Ticket Meta Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-[#162A44]">
              {ticket.guestName}
            </span>
            {ticket.roomNumber && (
              <span className="rounded-md bg-[#F2ECE1] px-2 py-0.5 text-xs font-semibold text-[#162A44] tabular-nums">
                {u.staff.roomPrefix} {ticket.roomNumber}
              </span>
            )}
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE_STYLES[ticket.category]}`}
            >
              {a.categories.labels[ticket.category]}
            </span>
            <span className="text-xs text-[#667180]">
              {langMeta.flag} {langMeta.shortLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#667180] tabular-nums">
            <span>{formatTicketTime(ticket.createdAt, locale)}</span>
            {ticket.checkOutDate && (
              <span>
                {a.inbox.checkOutDateLabel}: <strong className="text-[#162A44]">{ticket.checkOutDate}</strong>
              </span>
            )}
            {expiresLabel && (
              <span className="inline-flex items-center gap-1 text-[#9F7028]">
                <CalendarClock className="h-3 w-3" aria-hidden="true" />
                {a.inbox.autoClearAtLabel}: {expiresLabel}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold border ${
              isArchived
                ? 'bg-stone-100 text-stone-700 border-stone-300'
                : isResolved
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            {isArchived ? (
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
            ) : isResolved ? (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isArchived
              ? a.inbox.archivedBadge
              : isResolved
                ? u.staff.resolvedBadge
                : u.staff.pendingBadge}
          </span>

          <button
            type="button"
            onClick={() => onToggleStatus(ticket.id)}
            className="min-h-[34px] rounded-xl border border-[#D8CEBC] bg-[#FAF7F2] px-2.5 text-xs font-semibold text-[#162A44] hover:border-[#162A44] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isArchived
              ? a.inbox.restorePending
              : isResolved
                ? u.staff.markPending
                : u.staff.markResolved}
          </button>

          {isConfirmingDelete ? (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={cleanupBusy}
                onClick={() => onConfirmDelete(ticket.id)}
                className="min-h-[34px] rounded-xl bg-[#C2410C] px-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                {s.cleanup.confirmDelete}
              </button>
              <button
                type="button"
                onClick={onCancelDelete}
                className="min-h-[34px] rounded-xl border border-[#D8CEBC] bg-white px-2 text-xs text-[#4C5766] cursor-pointer"
              >
                {s.cleanup.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onRequestDelete(ticket.id)}
              aria-label={s.cleanup.deleteTicket}
              title={s.cleanup.deleteTicket}
              className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-xl border border-[#E4DBCB] text-[#667180] hover:border-[#C2410C] hover:text-[#C2410C] transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Dual-language Guest Message */}
      <div className="rounded-xl bg-[#FAF7F2] px-3.5 py-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#667180]">
            <Languages className="h-3.5 w-3.5 text-[#9F7028]" aria-hidden="true" />
            <span>
              {hasZhTranslation && !isShowingOriginal
                ? s.translation.autoTranslatedBadge
                : `${langMeta.flag} ${langMeta.nativeName}`}
            </span>
          </div>

          {hasZhTranslation && (
            <button
              type="button"
              onClick={() => onToggleOriginal(ticket.id)}
              className="text-[11px] font-semibold text-[#162A44] underline decoration-[#C59B4D] underline-offset-2 hover:text-[#9F7028] cursor-pointer"
            >
              {isShowingOriginal
                ? s.translation.showTranslated
                : s.translation.showOriginal}
            </button>
          )}

          {translationUnavailable && (
            <button
              type="button"
              disabled={isRetrying}
              onClick={() => onRetryTranslate(ticket)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A3412] hover:underline cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3 w-3 ${isRetrying ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {isRetrying
                  ? s.translation.retryingButton
                  : s.translation.retryButton}
              </span>
            </button>
          )}
        </div>

        <p className="text-sm leading-relaxed text-[#1B2430] whitespace-pre-wrap break-words">
          {displayMessage}
        </p>

        {needsZhTranslation && ticket.messageTranslating && (
          <p className="text-[11px] text-[#9F7028] flex items-center gap-1.5">
            <Loader2 className="h-3 w-3 animate-spin shrink-0" aria-hidden="true" />
            <span>{s.translation.translating}</span>
          </p>
        )}

        {translationUnavailable && !ticket.messageTranslating && (
          <p className="text-[11px] text-[#9A3412] flex items-center gap-1">
            <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{s.translation.unavailableNotice}</span>
          </p>
        )}
      </div>

      {/* Existing Reply Display */}
      {ticket.reply && (
        <div className="rounded-xl border border-[#C59B4D]/40 bg-[#F6EEDC]/70 px-3.5 py-2.5 text-sm text-[#162A44] space-y-1.5">
          <p className="text-[11px] font-semibold text-[#9F7028]">
            {u.staff.repliedLabel}
            {ticket.repliedAt
              ? ` · ${formatTicketTime(ticket.repliedAt, locale)}`
              : ''}
          </p>
          <p className="whitespace-pre-wrap break-words">{ticket.reply}</p>
          {ticket.language !== 'zh-TW' && ticket.replyTranslating && !ticket.replyTranslated && (
            <p className="border-t border-[#C59B4D]/25 pt-1.5 text-[11px] text-[#9F7028] inline-flex items-center gap-1.5">
              <Loader2 className="h-3 w-3 animate-spin shrink-0" aria-hidden="true" />
              <span>{s.translation.translating}</span>
            </p>
          )}
          {ticket.language !== 'zh-TW' && ticket.replyTranslated && (
            <p className="border-t border-[#C59B4D]/25 pt-1.5 text-xs text-[#4C5766] whitespace-pre-wrap break-words">
              <span className="font-semibold text-[#162A44]">
                {langMeta.flag} {langMeta.shortLabel}:
              </span>{' '}
              {ticket.replyTranslated}
            </p>
          )}
          {ticket.language !== 'zh-TW' &&
            !ticket.replyTranslating &&
            !ticket.replyTranslated &&
            ticket.replyTranslationFailed && (
              <p className="text-[11px] text-[#9A3412]">
                {s.translation.unavailableNotice}
              </p>
            )}
        </div>
      )}

      {/* Reply Composer (hidden only for archived unless restored) */}
      {!isArchived && (
        <div className="flex flex-col sm:flex-row gap-2 pt-0.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => onDraftChange(ticket.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onReplySubmit(ticket.id, draft);
              }
            }}
            placeholder={u.staff.replyPlaceholder}
            className="flex-1 min-h-[42px] rounded-xl border border-[#D8CEBC] bg-white px-3.5 text-base sm:text-sm text-[#1B2430] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:outline-none"
          />
          <button
            type="button"
            disabled={!draft.trim()}
            onClick={() => onReplySubmit(ticket.id, draft)}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#B8863B] px-4 text-xs font-semibold text-white hover:bg-[#9F7028] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Reply className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isSaved ? u.staff.replySaved : u.staff.saveReply}</span>
          </button>
        </div>
      )}
    </article>
  );
});

export function StaffInboxModal({
  open,
  locale,
  tickets,
  announcements,
  isCloudAdmin,
  adminEmail,
  soundEnabled,
  desktopPermission,
  syncError,
  u,
  s,
  a,
  closeLabel,
  onClose,
  onSignOut,
  onToggleSound,
  onRequestDesktopAlerts,
  onSwitchToGoogleSync,
  onToggleStatus,
  onSaveReply,
  onRetryMessageTranslation,
  onDeleteTicket,
  onClearRoom,
  onClearResolved,
  onCreateAnnouncement,
  onToggleAnnouncementActive,
  onDeleteAnnouncement,
}: StaffInboxModalProps) {
  const [portalTab, setPortalTab] = useState<StaffPortalTab>('inbox');
  const [statusTab, setStatusTab] = useState<InboxStatusTab>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | RequestCategory>('all');
  const [viewMode, setViewMode] = useState<InboxViewMode>('timeline');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRooms, setExpandedRooms] = useState<Record<string, boolean>>({});
  const annStaffCopy = ANNOUNCEMENT_STRINGS[locale].staff;
  const liveAnnouncementCount = useMemo(
    () =>
      announcements.filter((item) => item.active && !isAnnouncementExpired(item))
        .length,
    [announcements]
  );

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [showOriginalMap, setShowOriginalMap] = useState<Record<string, boolean>>({});

  // Checkout cleanup inline confirmation states (no window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [roomQuery, setRoomQuery] = useState('');
  const [confirmRoomCount, setConfirmRoomCount] = useState<number | null>(null);
  const [confirmResolvedOpen, setConfirmResolvedOpen] = useState(false);
  const [cleanupFeedback, setCleanupFeedback] = useState<string | null>(null);
  const [cleanupBusy, setCleanupBusy] = useState(false);
  const cleanupTimerRef = useRef<number | null>(null);
  const savedNoticeTimerRef = useRef<number | null>(null);
  const retryingIdRef = useRef<string | null>(null);

  useEffect(() => {
    retryingIdRef.current = retryingId;
  }, [retryingId]);

  useEffect(() => {
    return () => {
      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
      }
      if (savedNoticeTimerRef.current !== null) {
        window.clearTimeout(savedNoticeTimerRef.current);
      }
    };
  }, []);

  const counts = useMemo(() => {
    let pending = 0;
    let resolved = 0;
    let archived = 0;
    for (const tk of tickets) {
      if (tk.status === 'pending') pending += 1;
      else if (tk.status === 'resolved') resolved += 1;
      else archived += 1;
    }
    return {
      activeAll: pending + resolved,
      pending,
      resolved,
      archived,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = tickets.filter((ticket) => {
      if (statusTab === 'all') {
        if (ticket.status === 'expired_cleared') return false;
      } else if (ticket.status !== statusTab) {
        return false;
      }

      if (categoryFilter !== 'all' && ticket.category !== categoryFilter) {
        return false;
      }

      if (q) {
        const hay = `${ticket.roomNumber} ${ticket.guestName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
    return sortTicketsForInbox(list);
  }, [tickets, statusTab, categoryFilter, searchTerm]);

  const roomGroups = useMemo(
    () => groupTicketsByRoom(filteredTickets),
    [filteredTickets]
  );

  const showCleanupNotice = useCallback((message: string) => {
    setCleanupFeedback(message);
    if (cleanupTimerRef.current !== null) {
      window.clearTimeout(cleanupTimerRef.current);
    }
    cleanupTimerRef.current = window.setTimeout(() => {
      setCleanupFeedback((curr) => (curr === message ? null : curr));
      cleanupTimerRef.current = null;
    }, 3200);
  }, []);

  const handleDraftChange = useCallback((ticketId: string, value: string) => {
    setReplyDrafts((prev) => ({ ...prev, [ticketId]: value }));
  }, []);

  const handleToggleOriginal = useCallback((ticketId: string) => {
    setShowOriginalMap((prev) => ({ ...prev, [ticketId]: !prev[ticketId] }));
  }, []);

  const handleCancelDelete = useCallback(() => {
    setConfirmDeleteId(null);
  }, []);

  const handleReplySubmit = useCallback(
    (ticketId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      // Optimistic UI: clear draft & dispatch immediately without waiting for AI translation
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: '' }));
      onSaveReply(ticketId, clean);
      setSavedNoticeId(ticketId);
      if (savedNoticeTimerRef.current !== null) {
        window.clearTimeout(savedNoticeTimerRef.current);
      }
      savedNoticeTimerRef.current = window.setTimeout(() => {
        setSavedNoticeId((curr) => (curr === ticketId ? null : curr));
        savedNoticeTimerRef.current = null;
      }, 1800);
    },
    [onSaveReply]
  );

  const handleRetryTranslate = useCallback(
    async (ticket: DeskTicket) => {
      if (retryingIdRef.current) return;
      setRetryingId(ticket.id);
      try {
        await onRetryMessageTranslation(ticket);
      } finally {
        setRetryingId(null);
      }
    },
    [onRetryMessageTranslation]
  );

  const handleConfirmSingleDelete = useCallback(
    async (ticketId: string) => {
      setCleanupBusy(true);
      try {
        await onDeleteTicket(ticketId);
        setConfirmDeleteId(null);
        showCleanupNotice(s.cleanup.cleanedToast.replace('{count}', '1'));
      } finally {
        setCleanupBusy(false);
      }
    },
    [onDeleteTicket, showCleanupNotice, s.cleanup.cleanedToast]
  );

  if (!open) return null;

  function handlePrepareRoomClear() {
    const ids = findRoomTicketIds(tickets, roomQuery);
    if (ids.length === 0) {
      setConfirmRoomCount(null);
      showCleanupNotice(s.cleanup.noRoomMatches);
      return;
    }
    setConfirmResolvedOpen(false);
    setConfirmRoomCount(ids.length);
  }

  async function handleConfirmRoomClear() {
    setCleanupBusy(true);
    try {
      const removed = await onClearRoom(roomQuery);
      setRoomQuery('');
      setConfirmRoomCount(null);
      showCleanupNotice(s.cleanup.cleanedToast.replace('{count}', String(removed)));
    } finally {
      setCleanupBusy(false);
    }
  }

  async function handleConfirmResolvedClear() {
    setCleanupBusy(true);
    try {
      const removed = await onClearResolved();
      setConfirmResolvedOpen(false);
      showCleanupNotice(s.cleanup.cleanedToast.replace('{count}', String(removed)));
    } finally {
      setCleanupBusy(false);
    }
  }

  function renderTicketCard(ticket: DeskTicket, compact = false) {
    return (
      <StaffTicketCard
        key={ticket.id}
        ticket={ticket}
        compact={compact}
        locale={locale}
        draft={replyDrafts[ticket.id] ?? ''}
        isSaved={savedNoticeId === ticket.id}
        isRetrying={retryingId === ticket.id}
        isShowingOriginal={Boolean(showOriginalMap[ticket.id])}
        isConfirmingDelete={confirmDeleteId === ticket.id}
        cleanupBusy={cleanupBusy}
        u={u}
        s={s}
        a={a}
        onDraftChange={handleDraftChange}
        onReplySubmit={handleReplySubmit}
        onToggleOriginal={handleToggleOriginal}
        onRetryTranslate={handleRetryTranslate}
        onToggleStatus={onToggleStatus}
        onRequestDelete={setConfirmDeleteId}
        onCancelDelete={handleCancelDelete}
        onConfirmDelete={handleConfirmSingleDelete}
      />
    );
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1D30]/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-inbox-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-rise flex h-[96dvh] sm:h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#E4DBCB] bg-[#FAF7F2] shadow-2xl"
      >
        {/* Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 bg-[#162A44] px-4 py-3 sm:px-5 sm:py-3.5 text-[#FAF7F2]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C59B4D]/20 text-[#E6CFA0] shrink-0">
              <Inbox className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="staff-inbox-title"
                  className="font-serif text-lg sm:text-xl font-semibold leading-tight truncate"
                >
                  {u.staff.inboxTitle}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    isCloudAdmin
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                      : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                  }`}
                >
                  {isCloudAdmin ? (
                    <Cloud className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <HardDrive className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{isCloudAdmin ? s.sync.cloudBadge : s.sync.localBadge}</span>
                </span>
              </div>
              <p className="text-xs text-[#D5DFEA] truncate">
                {adminEmail ? `${adminEmail} · ` : ''}
                {u.staff.inboxSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? s.notifications.soundOn : s.notifications.soundOff}
              aria-label={soundEnabled ? s.notifications.soundOn : s.notifications.soundOff}
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-[#E6CFA0]/30 px-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#E6CFA0]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#A9B7C7]" aria-hidden="true" />
              )}
              <span className="hidden lg:inline">
                {soundEnabled ? s.notifications.soundOn : s.notifications.soundOff}
              </span>
            </button>

            {desktopPermission !== 'unsupported' && (
              <button
                type="button"
                onClick={onRequestDesktopAlerts}
                disabled={desktopPermission === 'denied'}
                className="min-h-[38px] inline-flex items-center gap-1 rounded-xl border border-[#E6CFA0]/30 px-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1F395B] disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap"
              >
                {desktopPermission === 'granted' ? (
                  <Bell className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                ) : (
                  <BellOff className="h-4 w-4 text-[#E6CFA0]" aria-hidden="true" />
                )}
                <span className="hidden lg:inline">
                  {desktopPermission === 'granted'
                    ? s.notifications.desktopEnabled
                    : desktopPermission === 'denied'
                      ? s.notifications.desktopBlocked
                      : s.notifications.desktopEnable}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#E6CFA0]/35 px-3 text-xs font-semibold text-[#E6CFA0] hover:bg-[#1F395B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{u.staff.signOut}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#FAF7F2] hover:bg-[#1F395B] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {!isCloudAdmin && (
          <div
            role="status"
            data-testid="staff-local-mode-banner"
            className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-950"
          >
            <div className="flex items-start gap-2 min-w-0">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span className="leading-snug">{s.sync.localModeBanner}</span>
            </div>
            <button
              type="button"
              data-testid="switch-google-sync-btn"
              onClick={onSwitchToGoogleSync}
              className="min-h-[34px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#162A44] px-3.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Cloud className="h-3.5 w-3.5 text-[#E6CFA0]" aria-hidden="true" />
              <span>{s.sync.switchGoogleSync}</span>
            </button>
          </div>
        )}

        {syncError && (
          <div className="shrink-0 flex items-center gap-2 bg-[#FFF4ED] border-b border-[#F3C5AA] px-4 py-2 text-xs text-[#9A3412]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{s.sync.syncError}</span>
          </div>
        )}

        {/* Top-Level Staff Portal Mode Switcher: Guest Inbox vs Broadcast Room Notice */}
        <div
          role="tablist"
          aria-label="Front Desk portal mode"
          className="shrink-0 grid grid-cols-2 gap-2 border-b border-[#E4DBCB] bg-[#F3EDE2] px-4 py-2.5 sm:px-5"
        >
          <button
            type="button"
            role="tab"
            data-testid="staff-tab-inbox"
            aria-selected={portalTab === 'inbox'}
            onClick={() => setPortalTab('inbox')}
            className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border px-3 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              portalTab === 'inbox'
                ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2] shadow-xs'
                : 'border-[#D8CEBC] bg-white text-[#162A44] hover:border-[#C59B4D]'
            }`}
          >
            <Inbox
              className={`h-4 w-4 shrink-0 ${
                portalTab === 'inbox' ? 'text-[#E6CFA0]' : 'text-[#9F7028]'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">{annStaffCopy.tabInbox}</span>
            {counts.pending > 0 && (
              <span className="rounded-md bg-[#C2410C] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                {counts.pending}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            data-testid="staff-tab-broadcast"
            aria-selected={portalTab === 'broadcast'}
            onClick={() => setPortalTab('broadcast')}
            className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border px-3 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              portalTab === 'broadcast'
                ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2] shadow-xs'
                : 'border-[#D8CEBC] bg-white text-[#162A44] hover:border-[#C59B4D]'
            }`}
          >
            <Megaphone
              className={`h-4 w-4 shrink-0 ${
                portalTab === 'broadcast' ? 'text-[#E6CFA0]' : 'text-[#9F7028]'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">{annStaffCopy.tabBroadcast}</span>
            {liveAnnouncementCount > 0 && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                  portalTab === 'broadcast'
                    ? 'bg-[#C59B4D] text-[#0F1D30]'
                    : 'bg-[#162A44]/10 text-[#162A44]'
                }`}
              >
                {liveAnnouncementCount}
              </span>
            )}
          </button>
        </div>

        {portalTab === 'broadcast' ? (
          <StaffBroadcastPanel
            locale={locale}
            announcements={announcements}
            tickets={tickets}
            isCloudAdmin={isCloudAdmin}
            adminEmail={adminEmail}
            onCreateAnnouncement={onCreateAnnouncement}
            onToggleAnnouncementActive={onToggleAnnouncementActive}
            onDeleteAnnouncement={onDeleteAnnouncement}
          />
        ) : (
          <>
        {/* Controls Bar */}
        <div className="shrink-0 border-b border-[#E4DBCB] bg-[#FDFBF7] px-4 py-3 sm:px-5 space-y-2.5">
          {/* Row 1: Search + View Mode Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667180]"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="inbox-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={a.inbox.searchPlaceholder}
                className="w-full min-h-[40px] rounded-xl border border-[#D8CEBC] bg-white pl-9 pr-8 text-base sm:text-xs text-[#1B2430] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:outline-none focus:ring-2 focus:ring-[#C59B4D]/30"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#667180] hover:text-[#162A44] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="inline-flex rounded-xl border border-[#D8CEBC] bg-white p-0.5 shrink-0">
              <button
                type="button"
                data-testid="view-mode-timeline"
                onClick={() => setViewMode('timeline')}
                className={`min-h-[34px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'timeline'
                    ? 'bg-[#162A44] text-[#FAF7F2]'
                    : 'text-[#4C5766] hover:text-[#162A44]'
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{a.inbox.viewTimeline}</span>
              </button>
              <button
                type="button"
                data-testid="view-mode-room"
                onClick={() => setViewMode('by-room')}
                className={`min-h-[34px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'by-room'
                    ? 'bg-[#162A44] text-[#FAF7F2]'
                    : 'text-[#4C5766] hover:text-[#162A44]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{a.inbox.viewByRoom}</span>
              </button>
            </div>
          </div>

          {/* Row 2: 4 Status Filter Tabs + Cleanup controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  ['all', a.inbox.statusAll, counts.activeAll],
                  ['pending', a.inbox.statusPending, counts.pending],
                  ['resolved', a.inbox.statusResolved, counts.resolved],
                  ['expired_cleared', a.inbox.statusArchived, counts.archived],
                ] as Array<[InboxStatusTab, string, number]>
              ).map(([key, label, count]) => {
                const active = statusTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    data-testid={`inbox-tab-${key}`}
                    onClick={() => setStatusTab(key)}
                    className={`min-h-[36px] inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2]'
                        : 'border-[#E4DBCB] bg-white text-[#1B2430] hover:border-[#C59B4D]'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`tabular-nums ${
                        active ? 'text-[#E6CFA0]' : 'text-[#667180]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
              <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                <input
                  type="text"
                  value={roomQuery}
                  onChange={(e) => {
                    setRoomQuery(e.target.value);
                    setConfirmRoomCount(null);
                  }}
                  placeholder={s.cleanup.roomPlaceholder}
                  maxLength={20}
                  className="w-full sm:w-36 min-h-[34px] rounded-lg border border-[#D8CEBC] bg-white px-2.5 text-base sm:text-xs text-[#1B2430] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:outline-none tabular-nums"
                />
                <button
                  type="button"
                  disabled={!roomQuery.trim() || cleanupBusy}
                  onClick={handlePrepareRoomClear}
                  className="min-h-[34px] shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#D8CEBC] bg-white px-2.5 text-xs font-semibold text-[#162A44] hover:border-[#9A3412] hover:text-[#9A3412] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{s.cleanup.clearRoomButton}</span>
                </button>
              </div>

              <button
                type="button"
                disabled={counts.resolved === 0 || cleanupBusy}
                onClick={() => {
                  setConfirmRoomCount(null);
                  setConfirmResolvedOpen(true);
                }}
                className="min-h-[34px] shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#F3C5AA] bg-[#FFF4ED] px-2.5 text-xs font-semibold text-[#9A3412] hover:bg-[#FEE4D2] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{s.cleanup.clearResolvedButton}</span>
              </button>
            </div>
          </div>

          {/* Row 3: Request Category Filter Tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`min-h-[30px] shrink-0 rounded-lg border px-2.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'border-[#162A44] bg-[#162A44] text-white'
                  : 'border-[#E4DBCB] bg-white text-[#4C5766] hover:border-[#C59B4D]'
              }`}
            >
              {a.categories.filterAll}
            </button>
            {REQUEST_CATEGORY_ORDER.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  data-testid={`inbox-cat-${cat}`}
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-[30px] shrink-0 rounded-lg border px-2.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    active
                      ? CATEGORY_ACTIVE_STYLES[cat]
                      : CATEGORY_BADGE_STYLES[cat]
                  }`}
                >
                  {a.categories.labels[cat]}
                </button>
              );
            })}
          </div>

          {confirmRoomCount !== null && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F3C5AA] bg-[#FFF4ED] px-3.5 py-2 text-xs text-[#9A3412]">
              <span className="font-semibold">
                {s.cleanup.confirmRoomPrefix} {confirmRoomCount}{' '}
                {s.cleanup.confirmRoomSuffix} (#{roomQuery.trim()})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmRoomCount(null)}
                  className="min-h-[30px] rounded-lg border border-[#D8CEBC] bg-white px-2.5 font-semibold text-[#4C5766] cursor-pointer"
                >
                  {s.cleanup.cancel}
                </button>
                <button
                  type="button"
                  disabled={cleanupBusy}
                  onClick={handleConfirmRoomClear}
                  className="min-h-[30px] rounded-lg bg-[#C2410C] px-3 font-semibold text-white hover:bg-[#9A3412] cursor-pointer"
                >
                  {s.cleanup.confirmDelete}
                </button>
              </div>
            </div>
          )}

          {confirmResolvedOpen && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F3C5AA] bg-[#FFF4ED] px-3.5 py-2 text-xs text-[#9A3412]">
              <span className="font-semibold">
                {s.cleanup.confirmResolvedPrefix} {counts.resolved}{' '}
                {s.cleanup.confirmResolvedSuffix}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmResolvedOpen(false)}
                  className="min-h-[30px] rounded-lg border border-[#D8CEBC] bg-white px-2.5 font-semibold text-[#4C5766] cursor-pointer"
                >
                  {s.cleanup.cancel}
                </button>
                <button
                  type="button"
                  disabled={cleanupBusy}
                  onClick={handleConfirmResolvedClear}
                  className="min-h-[30px] rounded-lg bg-[#C2410C] px-3 font-semibold text-white hover:bg-[#9A3412] cursor-pointer"
                >
                  {s.cleanup.confirmDelete}
                </button>
              </div>
            </div>
          )}

          {cleanupFeedback && (
            <p className="text-xs font-semibold text-emerald-800">{cleanupFeedback}</p>
          )}
        </div>

        {/* Tickets List / Room Groups */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3.5">
          {filteredTickets.length === 0 ? (
            <div className="rounded-2xl border border-[#E4DBCB] bg-white px-6 py-12 text-center space-y-3">
              <p className="text-sm text-[#667180]">
                {searchTerm.trim() || categoryFilter !== 'all'
                  ? a.inbox.noSearchResults
                  : u.staff.emptyInbox}
              </p>
              {(searchTerm.trim() || categoryFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setCategoryFilter('all');
                  }}
                  className="min-h-[38px] rounded-xl border border-[#D8CEBC] bg-[#FAF7F2] px-4 text-xs font-semibold text-[#162A44] hover:border-[#162A44] cursor-pointer"
                >
                  {a.inbox.clearFilters}
                </button>
              )}
            </div>
          ) : viewMode === 'timeline' ? (
            filteredTickets.map((ticket) => renderTicketCard(ticket))
          ) : (
            roomGroups.map((group) => {
              const expanded = Boolean(expandedRooms[group.roomKey]);
              const expiresShort = formatExpiresTaipei(group.expiresAt);
              return (
                <section
                  key={group.roomKey}
                  data-testid={`room-group-${group.roomKey}`}
                  className={`rounded-2xl border bg-white shadow-xs overflow-hidden ${
                    group.pendingCount > 0
                      ? 'border-[#C59B4D]'
                      : 'border-[#E4DBCB]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedRooms((prev) => ({
                        ...prev,
                        [group.roomKey]: !prev[group.roomKey],
                      }))
                    }
                    className="w-full p-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#162A44] px-2.5 py-1 text-xs font-bold text-[#FAF7F2] tabular-nums">
                          {u.staff.roomPrefix} {group.roomNumber}
                        </span>
                        <span className="font-semibold text-[#162A44] truncate">
                          {group.guestName}
                        </span>
                        {group.pendingCount > 0 && (
                          <span className="rounded-md bg-[#C2410C] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                            {group.pendingCount} {a.inbox.pendingBadgeShort}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#667180] tabular-nums">
                        <span>
                          {group.tickets.length}{' '}
                          {locale === 'en' && group.tickets.length === 1
                            ? 'message'
                            : a.inbox.roomRequestsCount}
                        </span>
                        {group.checkOutDate && (
                          <span>
                            {a.inbox.checkOutDateLabel}: <strong className="text-[#162A44]">{group.checkOutDate}</strong>
                          </span>
                        )}
                        {expiresShort && (
                          <span className="inline-flex items-center gap-1 text-[#9F7028]">
                            <CalendarClock className="h-3 w-3" aria-hidden="true" />
                            {a.inbox.autoClearAtLabel}: {expiresShort}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#4C5766] truncate pt-0.5">
                        {group.latestPreview}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#162A44] shrink-0">
                      <span>{expanded ? a.inbox.collapseThread : a.inbox.expandThread}</span>
                      {expanded ? (
                        <ChevronUp className="h-4 w-4 text-[#9F7028]" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[#9F7028]" aria-hidden="true" />
                      )}
                    </div>
                  </button>

                  {expanded && (
                    <div className="border-t border-[#E4DBCB] bg-[#FAF7F2] p-3 sm:p-4 space-y-3">
                      {group.tickets.map((ticket) => renderTicketCard(ticket, true))}
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>
          </>
        )}

        {/* Footer note */}
        <div className="shrink-0 border-t border-[#E4DBCB] bg-[#F3EDE2] px-4 sm:px-5 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-[11px] leading-snug text-[#4C5766] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <span>{a.inbox.autoArchiveNote}</span>
          <span className="text-[#667180]">{s.notifications.webPushNote}</span>
        </div>
      </div>
    </div>
  );
}
