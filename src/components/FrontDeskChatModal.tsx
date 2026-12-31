import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  CheckCheck,
  CheckCircle2,
  Clock,
  Cloud,
  Languages,
  Loader2,
  Send,
  UserCheck,
  UserRound,
  X,
} from 'lucide-react';
import {
  CATEGORY_ACTIVE_STYLES,
  CATEGORY_BADGE_STYLES,
  type AuthInboxStrings,
} from '../data/authInboxStrings';
import { ROLE_WELCOME_STRINGS } from '../data/roleWelcomeStrings';
import type { SyncUpgradeStrings } from '../data/syncStrings';
import type { UIStrings } from '../data/translations';
import type { UpgradeUIStrings } from '../data/upgradeStrings';
import type {
  DeskTicket,
  GuestProfile,
  LocaleCode,
  RequestCategory,
} from '../types/guide';
import {
  REQUEST_CATEGORY_ORDER,
  formatCheckOutShort,
} from '../utils/checkoutUtils';
import { formatTicketTime } from '../utils/messageStore';

interface FrontDeskChatModalProps {
  open: boolean;
  locale: LocaleCode;
  profile: GuestProfile;
  tickets: DeskTicket[];
  cloudWriteError?: string | null;
  t: UIStrings;
  u: UpgradeUIStrings;
  s: SyncUpgradeStrings;
  a: AuthInboxStrings;
  onClose: () => void;
  onSwitchToGuest?: () => void;
  onSendMessage: (payload: {
    category: RequestCategory;
    message: string;
  }) => void;
}

export function FrontDeskChatModal({
  open,
  locale,
  profile,
  tickets,
  cloudWriteError,
  t,
  u,
  s,
  a,
  onClose,
  onSwitchToGuest,
  onSendMessage,
}: FrontDeskChatModalProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<RequestCategory>('housekeeping');
  const [draft, setDraft] = useState('');
  const [showZhMap, setShowZhMap] = useState<Record<string, boolean>>({});
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [open, tickets.length]);

  if (!open) return null;

  const isVisitor = profile.role === 'visitor';
  const r = ROLE_WELCOME_STRINGS[locale];
  const checkOutShort = formatCheckOutShort(profile.checkOutDate);

  function sendText(rawText: string) {
    const clean = rawText.trim();
    if (!clean) return;

    // Optimistic UI: clear composer immediately and dispatch without waiting for AI translation
    setDraft('');
    onSendMessage({
      category: selectedCategory,
      message: clean,
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendText(draft);
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1D30]/65 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="front-desk-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-rise flex h-[94dvh] sm:h-[740px] max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#E4DBCB] bg-[#FAF7F2] shadow-2xl"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between bg-[#162A44] px-4 py-3.5 sm:px-5 text-[#FAF7F2]">
          <div className="min-w-0">
            <h2
              id="front-desk-title"
              className="font-serif text-lg font-semibold leading-tight truncate"
            >
              {t.chat.title}
            </h2>
            <p className="text-xs text-[#D5DFEA] truncate flex items-center gap-1.5">
              <Cloud className="h-3 w-3 text-[#E6CFA0] shrink-0" aria-hidden="true" />
              <span>{s.sync.cloudActive}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#FAF7F2] hover:bg-[#1F395B] transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Fixed, Non-Dismissible Prominent Emergency Banner */}
        <div
          role="alert"
          data-testid="chat-emergency-banner"
          className="shrink-0 flex items-start gap-2.5 bg-[#B91C1C] border-b border-[#991B1B] px-4 py-2.5 text-xs sm:text-[13px] font-semibold leading-snug text-white shadow-xs"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]"
            aria-hidden="true"
          />
          <span>{u.chat.emergencyBanner}</span>
        </div>

        {/* Non-blocking Cloud Write Error Notice */}
        {cloudWriteError && (
          <div
            role="status"
            data-testid="chat-cloud-error"
            className="flex items-start gap-2 bg-[#FFF4ED] border-b border-[#F3C5AA] px-4 py-2 text-xs text-[#9A3412]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{cloudWriteError}</span>
          </div>
        )}

        {/* Message List */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          <div className="flex flex-col items-start">
            <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-[#E4DBCB] bg-white px-4 py-3 text-sm leading-relaxed text-[#1B2430] shadow-xs">
              <p>{t.chat.welcomeMessage}</p>
              <p className="mt-1.5 text-xs text-[#667180]">{u.chat.waitingHint}</p>
            </div>
          </div>

          {tickets.length === 0 && (
            <p className="text-center text-xs text-[#667180] py-4">
              {u.chat.emptyNotice}
            </p>
          )}

          {tickets.map((ticket) => {
            const wantsGuestTranslation = ticket.language !== 'zh-TW';
            const hasTranslatedReply = Boolean(
              wantsGuestTranslation &&
                ticket.replyTranslated &&
                ticket.replyTranslated.trim()
            );
            const showingZhOriginal = Boolean(showZhMap[ticket.id]);
            const displayedReply =
              hasTranslatedReply && !showingZhOriginal
                ? ticket.replyTranslated!
                : ticket.reply ?? '';
            const replyTranslationUnavailable =
              wantsGuestTranslation &&
              Boolean(ticket.reply) &&
              !hasTranslatedReply &&
              Boolean(ticket.replyTranslationFailed);

            const isArchived = ticket.status === 'expired_cleared';
            const isResolved = ticket.status === 'resolved';

            return (
              <div key={ticket.id} className="space-y-2.5">
                {/* Guest message bubble */}
                <div className="flex flex-col items-end">
                  <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-[#162A44] px-4 py-2.5 text-sm leading-relaxed text-[#FAF7F2] space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#E6CFA0]">
                      <span>
                        {ticket.guestName}
                        {ticket.roomNumber ? ` · #${ticket.roomNumber}` : ''}
                      </span>
                      <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {a.categories.labels[ticket.category]}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap break-words">{ticket.message}</p>
                    {wantsGuestTranslation && ticket.messageTranslating && (
                      <p
                        data-testid={`guest-msg-translating-${ticket.id}`}
                        className="inline-flex items-center gap-1.5 text-[11px] text-[#E6CFA0]/95"
                      >
                        <Loader2 className="h-3 w-3 animate-spin shrink-0" aria-hidden="true" />
                        <span>{s.translation.translating}</span>
                      </p>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-end gap-1.5 text-[11px] text-[#667180] tabular-nums">
                    <CheckCheck className="h-3.5 w-3.5 text-[#9F7028]" aria-hidden="true" />
                    <span>{u.chat.deliveredReceipt}</span>
                    <span>·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isArchived
                          ? 'text-[#667180]'
                          : isResolved
                            ? 'text-emerald-700'
                            : 'text-[#B45309]'
                      }`}
                    >
                      {isArchived ? (
                        <Archive className="h-3 w-3" aria-hidden="true" />
                      ) : isResolved ? (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Clock className="h-3 w-3" aria-hidden="true" />
                      )}
                      {isArchived
                        ? a.inbox.archivedBadge
                        : isResolved
                          ? u.chat.statusResolved
                          : u.chat.statusPending}
                    </span>
                    <span>· {formatTicketTime(ticket.createdAt, locale)}</span>
                  </div>
                </div>

                {/* Staff reply bubble */}
                {ticket.reply && (
                  <div className="flex flex-col items-start">
                    <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-[#C59B4D]/45 bg-[#F6EEDC] px-4 py-2.5 text-sm leading-relaxed text-[#162A44] space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-[#9F7028] inline-flex items-center gap-1">
                          {hasTranslatedReply && (
                            <Languages className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>{u.chat.staffReplyLabel}</span>
                        </p>

                        {hasTranslatedReply && (
                          <button
                            type="button"
                            onClick={() =>
                              setShowZhMap((prev) => ({
                                ...prev,
                                [ticket.id]: !prev[ticket.id],
                              }))
                            }
                            className="text-[11px] font-semibold text-[#162A44] underline decoration-[#C59B4D] underline-offset-2 hover:text-[#9F7028] cursor-pointer"
                          >
                            {showingZhOriginal
                              ? s.translation.showMyLanguage
                              : s.translation.showZhOriginal}
                          </button>
                        )}
                      </div>

                      <p className="whitespace-pre-wrap break-words">{displayedReply}</p>

                      {wantsGuestTranslation && ticket.replyTranslating && !hasTranslatedReply && (
                        <p className="inline-flex items-center gap-1.5 text-[11px] text-[#9F7028]">
                          <Loader2 className="h-3 w-3 animate-spin shrink-0" aria-hidden="true" />
                          <span>{s.translation.translating}</span>
                        </p>
                      )}

                      {replyTranslationUnavailable && !ticket.replyTranslating && (
                        <p className="text-[11px] text-[#9A3412] flex items-center gap-1">
                          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{s.translation.unavailableNotice}</span>
                        </p>
                      )}
                    </div>
                    {ticket.repliedAt && (
                      <span className="mt-1 text-[11px] text-[#667180] tabular-nums">
                        {formatTicketTime(ticket.repliedAt, locale)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Auto-attached identity, Category Tag Selector & Message Composer */}
        {isVisitor ? (
          <div className="border-t border-[#E4DBCB] bg-white px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3 text-center">
            <p className="font-serif text-base font-semibold text-[#162A44]">
              {r.visitorGate.chatTitle}
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-[#4C5766]">
              {r.visitorGate.chatBody}
            </p>
            {onSwitchToGuest && (
              <button
                type="button"
                data-testid="chat-switch-to-guest"
                onClick={() => {
                  onClose();
                  onSwitchToGuest();
                }}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#162A44] px-5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
              >
                <UserRound className="h-4 w-4 text-[#E6CFA0]" aria-hidden="true" />
                <span>{r.visitorGate.switchToGuestButton}</span>
              </button>
            )}
          </div>
        ) : (
        <div className="border-t border-[#E4DBCB] bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2.5">
          {/* Read-only auto-attached stay info chip */}
          <div
            data-testid="chat-auto-profile"
            className="flex items-center justify-between gap-2 rounded-xl border border-[#E4DBCB] bg-[#FAF7F2] px-3 py-1.5 text-[11px]"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#162A44] truncate">
              <UserCheck className="h-3.5 w-3.5 text-[#9F7028] shrink-0" aria-hidden="true" />
              <span className="truncate">
                {profile.name || t.guestFallback}
                {profile.room ? ` · #${profile.room}` : ''}
                {checkOutShort ? ` · Out ${checkOutShort}` : ''}
              </span>
            </span>
            <span className="text-[10px] text-[#667180] shrink-0 hidden sm:inline">
              {a.chat.stayBadgeLabel}
            </span>
          </div>

          {/* Request Category Tag Selector */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-[#667180]">
              {a.categories.selectorLabel}
            </p>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {REQUEST_CATEGORY_ORDER.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    data-testid={`chat-cat-${cat}`}
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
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
          </div>

          {/* Quick Prompts */}
          <div>
            <p className="mb-1.5 text-[11px] font-medium text-[#667180]">
              {t.chat.quickPromptLabel}
            </p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible">
              {t.chat.quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendText(prompt)}
                  className="min-h-[34px] shrink-0 whitespace-nowrap rounded-xl border border-[#E4DBCB] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#162A44] hover:border-[#C59B4D] hover:bg-[#F6EEDC] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <label htmlFor="front-desk-input" className="sr-only">
              {t.chat.inputPlaceholder}
            </label>
            <input
              id="front-desk-input"
              data-testid="front-desk-input"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.chat.inputPlaceholder}
              className="flex-1 min-h-[44px] rounded-xl border border-[#D8CEBC] bg-[#FAF7F2] px-4 text-base sm:text-sm text-[#1B2430] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C59B4D]/35"
            />
            <button
              type="submit"
              data-testid="front-desk-send"
              disabled={!draft.trim()}
              aria-label={t.chat.sendButton}
              className="min-h-[44px] min-w-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#162A44] px-4 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1F395B] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.chat.sendButton}</span>
            </button>
          </form>
        </div>
        )}
      </div>
    </div>
  );
}
