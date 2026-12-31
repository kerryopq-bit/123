import { memo, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Clock,
  Info,
  Languages,
  Megaphone,
  X,
} from 'lucide-react';
import { ANNOUNCEMENT_STRINGS } from '../data/announcementStrings';
import type {
  AnnouncementPriority,
  HotelAnnouncement,
  LocaleCode,
} from '../types/guide';
import {
  getTranslationCacheKey,
  loadAnnouncementTranslations,
  saveAnnouncementTranslations,
  type AnnouncementTranslationCache,
} from '../utils/announcementStore';
import { formatTicketTime } from '../utils/messageStore';
import { translateText } from '../utils/translate';

/**
 * Background-translates visible notices from Traditional Chinese into the guest's UI language,
 * persisting translations in localStorage to avoid duplicate API requests.
 */
export function useAnnouncementTranslations(
  announcements: readonly HotelAnnouncement[],
  locale: LocaleCode
): {
  cache: AnnouncementTranslationCache;
  translatingIds: Record<string, boolean>;
} {
  const [cache, setCache] = useState<AnnouncementTranslationCache>(() =>
    loadAnnouncementTranslations()
  );
  const [translatingIds, setTranslatingIds] = useState<Record<string, boolean>>({});
  const inFlightRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (locale === 'zh-TW' || announcements.length === 0) return;

    let cancelled = false;
    const toTranslate = announcements.filter((item) => {
      const key = getTranslationCacheKey(item.id, locale);
      return !cache[key] && !inFlightRef.current.has(key);
    });

    if (toTranslate.length === 0) return;

    for (const item of toTranslate) {
      const key = getTranslationCacheKey(item.id, locale);
      inFlightRef.current.add(key);
      setTranslatingIds((prev) => ({ ...prev, [item.id]: true }));

      void (async () => {
        try {
          const [msgRes, titleRes] = await Promise.all([
            translateText(item.message, 'zh-TW', locale),
            item.title.trim()
              ? translateText(item.title, 'zh-TW', locale)
              : Promise.resolve(null),
          ]);

          if (cancelled) return;
          if (msgRes.ok && msgRes.translatedText.trim()) {
            setCache((prev) => {
              const next: AnnouncementTranslationCache = {
                ...prev,
                [key]: {
                  message: msgRes.translatedText.trim(),
                  ...(titleRes?.ok && titleRes.translatedText.trim()
                    ? { title: titleRes.translatedText.trim() }
                    : {}),
                },
              };
              saveAnnouncementTranslations(next);
              return next;
            });
          }
        } finally {
          inFlightRef.current.delete(key);
          if (!cancelled) {
            setTranslatingIds((prev) => {
              const copy = { ...prev };
              delete copy[item.id];
              return copy;
            });
          }
        }
      })();
    }

    return () => {
      cancelled = true;
    };
  }, [announcements, locale, cache]);

  return { cache, translatingIds };
}

const CARD_TONE: Record<
  AnnouncementPriority,
  {
    card: string;
    badge: string;
    iconBox: string;
  }
> = {
  urgent: {
    card: 'border-red-300 bg-white shadow-md ring-1 ring-red-200/70',
    badge: 'bg-red-700 text-white',
    iconBox: 'bg-red-100 text-red-700',
  },
  important: {
    card: 'border-amber-300 bg-white shadow-md ring-1 ring-amber-200/70',
    badge: 'bg-amber-600 text-white',
    iconBox: 'bg-amber-100 text-amber-800',
  },
  info: {
    card: 'border-[#C59B4D]/60 bg-white shadow-sm',
    badge: 'bg-[#162A44] text-[#E6CFA0]',
    iconBox: 'bg-[#162A44]/10 text-[#162A44]',
  },
};

function PriorityIcon({ priority }: { priority: AnnouncementPriority }) {
  if (priority === 'urgent') {
    return <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  if (priority === 'important') {
    return <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  return <Info className="h-4 w-4 shrink-0" aria-hidden="true" />;
}

interface GuestAnnouncementBannerProps {
  locale: LocaleCode;
  roomNumber: string;
  allVisible: HotelAnnouncement[];
  dismissedIds: string[];
  translationCache: AnnouncementTranslationCache;
  translatingIds: Record<string, boolean>;
  onDismiss: (announcementId: string) => void;
  onOpenCenter: () => void;
}

/**
 * Prominent top-of-screen notice banner rendered immediately below the sticky header
 * whenever an in-house guest has unread notices targeting their room or all rooms.
 */
export const GuestAnnouncementBanner = memo(function GuestAnnouncementBanner({
  locale,
  roomNumber,
  allVisible,
  dismissedIds,
  translationCache,
  translatingIds,
  onDismiss,
  onOpenCenter,
}: GuestAnnouncementBannerProps) {
  const [showOriginalMap, setShowOriginalMap] = useState<Record<string, boolean>>({});
  const copy = ANNOUNCEMENT_STRINGS[locale].guest;

  const dismissedSet = new Set(dismissedIds);
  const unreadItems = allVisible.filter((item) => !dismissedSet.has(item.id));

  if (unreadItems.length === 0) return null;

  const hasUrgent = unreadItems.some((item) => item.priority === 'urgent');
  const shownItems = unreadItems.slice(0, 3);
  const hiddenCount = unreadItems.length - shownItems.length;

  return (
    <section
      aria-label={copy.sectionTitle}
      data-testid="guest-announcement-banner"
      className={`border-b-2 transition-colors ${
        hasUrgent
          ? 'border-red-500 bg-gradient-to-b from-red-50 via-[#FFF6F5] to-[#FAF7F2]'
          : 'border-[#C59B4D] bg-gradient-to-b from-[#FFF8E8] via-[#FCF4DF] to-[#FAF7F2]'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 py-3.5 sm:px-6 sm:py-4 space-y-2.5">
        {/* Top strip header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex h-3 w-3 shrink-0">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  hasUrgent ? 'bg-red-500' : 'bg-amber-500'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  hasUrgent ? 'bg-red-600' : 'bg-amber-600'
                }`}
              />
            </span>
            <Megaphone
              className={`h-4 w-4 shrink-0 ${
                hasUrgent ? 'text-red-700' : 'text-[#966C29]'
              }`}
              aria-hidden="true"
            />
            <p
              className={`text-xs sm:text-sm font-extrabold tracking-tight ${
                hasUrgent ? 'text-red-900' : 'text-[#162A44]'
              }`}
            >
              {copy.sectionTitle}
            </p>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                hasUrgent
                  ? 'bg-red-700 text-white'
                  : 'bg-[#162A44] text-[#E6CFA0]'
              }`}
            >
              {unreadItems.length}
            </span>
          </div>

          {allVisible.length > 1 && (
            <button
              type="button"
              onClick={onOpenCenter}
              className="text-xs font-bold text-[#162A44] underline underline-offset-2 hover:text-[#966C29] cursor-pointer whitespace-nowrap"
            >
              {copy.viewAllBtn.replace('{count}', String(allVisible.length))}
            </button>
          )}
        </div>

        {/* Unread Notice Cards */}
        <div className="space-y-2.5">
          {shownItems.map((item) => {
            const tone = CARD_TONE[item.priority];
            const cacheKey = getTranslationCacheKey(item.id, locale);
            const translated = locale !== 'zh-TW' ? translationCache[cacheKey] : undefined;
            const showOriginal = Boolean(showOriginalMap[item.id]);
            const displayTitle =
              translated?.title && !showOriginal ? translated.title : item.title;
            const displayMessage =
              translated?.message && !showOriginal ? translated.message : item.message;
            const isTranslating = Boolean(translatingIds[item.id]);

            return (
              <article
                key={item.id}
                data-testid={`guest-notice-card-${item.id}`}
                className={`rounded-2xl border p-3.5 sm:p-4 ${tone.card}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone.iconBox}`}
                  >
                    <PriorityIcon priority={item.priority} />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ${tone.badge}`}
                      >
                        {copy.priorityLabel[item.priority]}
                      </span>

                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          item.targetScope === 'rooms'
                            ? 'bg-[#C59B4D]/25 text-[#6D4D14] border border-[#C59B4D]/60'
                            : 'bg-[#162A44]/8 text-[#162A44]'
                        }`}
                      >
                        {item.targetScope === 'rooms'
                          ? copy.roomExclusiveBadge.replace('{room}', roomNumber)
                          : copy.allRoomsBadge}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] text-[#667180] tabular-nums ml-auto">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatTicketTime(item.createdAt, locale)}
                      </span>
                    </div>

                    {displayTitle && (
                      <h2 className="text-sm sm:text-base font-extrabold text-[#162A44] leading-snug">
                        {displayTitle}
                      </h2>
                    )}

                    <p className="text-sm leading-relaxed text-[#1B2430] whitespace-pre-wrap break-words">
                      {displayMessage}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                      <div className="flex items-center gap-2">
                        {locale !== 'zh-TW' && translated && (
                          <button
                            type="button"
                            onClick={() =>
                              setShowOriginalMap((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D8CEBC] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-semibold text-[#4C5766] hover:text-[#162A44] cursor-pointer"
                          >
                            <Languages className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {showOriginal
                                ? copy.showTranslatedBtn
                                : copy.showOriginalBtn}
                            </span>
                          </button>
                        )}
                        {locale !== 'zh-TW' && isTranslating && !translated && (
                          <span className="text-[11px] text-[#667180]">
                            {copy.translatingHint}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        data-testid={`dismiss-notice-btn-${item.id}`}
                        onClick={() => onDismiss(item.id)}
                        className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-[#162A44] px-3.5 text-xs font-bold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer ml-auto"
                      >
                        <Check className="h-3.5 w-3.5 text-[#E6CFA0]" aria-hidden="true" />
                        <span>{copy.acknowledgeBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={onOpenCenter}
            className="w-full min-h-[38px] rounded-xl border border-[#C59B4D]/60 bg-white/90 px-3 text-xs font-bold text-[#162A44] hover:bg-white transition-colors cursor-pointer"
          >
            {copy.viewAllBtn.replace('{count}', String(allVisible.length))}
          </button>
        )}
      </div>
    </section>
  );
});

interface GuestAnnouncementModalProps {
  open: boolean;
  locale: LocaleCode;
  roomNumber: string;
  allVisible: HotelAnnouncement[];
  dismissedIds: string[];
  translationCache: AnnouncementTranslationCache;
  translatingIds: Record<string, boolean>;
  onDismiss: (announcementId: string) => void;
  onDismissAll: () => void;
  onClose: () => void;
}

export const GuestAnnouncementModal = memo(function GuestAnnouncementModal({
  open,
  locale,
  roomNumber,
  allVisible,
  dismissedIds,
  translationCache,
  translatingIds,
  onDismiss,
  onDismissAll,
  onClose,
}: GuestAnnouncementModalProps) {
  const [showOriginalMap, setShowOriginalMap] = useState<Record<string, boolean>>({});
  const copy = ANNOUNCEMENT_STRINGS[locale].guest;

  if (!open) return null;

  const dismissedSet = new Set(dismissedIds);
  const unreadCount = allVisible.filter((item) => !dismissedSet.has(item.id)).length;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1D30]/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-notices-modal-title"
      data-testid="guest-notices-modal"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-rise flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#E4DBCB] bg-[#FAF7F2] shadow-2xl"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 bg-[#162A44] px-5 py-4 text-[#FAF7F2]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C59B4D]/20 text-[#E6CFA0] shrink-0">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="guest-notices-modal-title"
                className="font-serif text-lg font-semibold leading-tight truncate"
              >
                {copy.modalTitle}
              </h2>
              <p className="text-xs text-[#D5DFEA] truncate">
                {copy.modalSubtitle.replace('{room}', roomNumber)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeBtn}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#FAF7F2] hover:bg-[#1F395B] cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sub-toolbar */}
        {unreadCount > 0 && (
          <div className="shrink-0 flex items-center justify-between gap-2 border-b border-[#E4DBCB] bg-[#FDFBF7] px-5 py-2.5">
            <span className="text-xs font-semibold text-[#4C5766]">
              {copy.sectionTitle} ({unreadCount})
            </span>
            <button
              type="button"
              onClick={onDismissAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#162A44]/10 px-3 py-1.5 text-xs font-bold text-[#162A44] hover:bg-[#162A44]/15 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.markAllReadBtn}</span>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {allVisible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8CEBC] bg-white p-8 text-center space-y-2">
              <Bell className="mx-auto h-8 w-8 text-[#C59B4D]" aria-hidden="true" />
              <p className="font-serif text-base font-semibold text-[#162A44]">
                {copy.emptyTitle}
              </p>
              <p className="text-xs leading-relaxed text-[#667180]">
                {copy.emptyBody}
              </p>
            </div>
          ) : (
            allVisible.map((item) => {
              const isRead = dismissedSet.has(item.id);
              const tone = CARD_TONE[item.priority];
              const cacheKey = getTranslationCacheKey(item.id, locale);
              const translated =
                locale !== 'zh-TW' ? translationCache[cacheKey] : undefined;
              const showOriginal = Boolean(showOriginalMap[item.id]);
              const displayTitle =
                translated?.title && !showOriginal ? translated.title : item.title;
              const displayMessage =
                translated?.message && !showOriginal
                  ? translated.message
                  : item.message;
              const isTranslating = Boolean(translatingIds[item.id]);

              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-2 ${
                    isRead
                      ? 'border-[#E4DBCB] bg-white/80'
                      : tone.card
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ${tone.badge}`}
                    >
                      {copy.priorityLabel[item.priority]}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        item.targetScope === 'rooms'
                          ? 'bg-[#C59B4D]/25 text-[#6D4D14]'
                          : 'bg-[#162A44]/8 text-[#162A44]'
                      }`}
                    >
                      {item.targetScope === 'rooms'
                        ? copy.roomExclusiveBadge.replace('{room}', roomNumber)
                        : copy.allRoomsBadge}
                    </span>
                    {isRead && (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        {copy.acknowledgedTag}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#667180] tabular-nums ml-auto">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {formatTicketTime(item.createdAt, locale)}
                    </span>
                  </div>

                  {displayTitle && (
                    <h3 className="text-sm sm:text-base font-bold text-[#162A44] leading-snug">
                      {displayTitle}
                    </h3>
                  )}

                  <p className="text-sm leading-relaxed text-[#1B2430] whitespace-pre-wrap break-words">
                    {displayMessage}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div>
                      {locale !== 'zh-TW' && translated && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowOriginalMap((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D8CEBC] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-semibold text-[#4C5766] hover:text-[#162A44] cursor-pointer"
                        >
                          <Languages className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {showOriginal
                              ? copy.showTranslatedBtn
                              : copy.showOriginalBtn}
                          </span>
                        </button>
                      )}
                      {locale !== 'zh-TW' && isTranslating && !translated && (
                        <span className="text-[11px] text-[#667180]">
                          {copy.translatingHint}
                        </span>
                      )}
                    </div>

                    {!isRead && (
                      <button
                        type="button"
                        onClick={() => onDismiss(item.id)}
                        className="min-h-[34px] inline-flex items-center gap-1 rounded-xl bg-[#162A44] px-3 text-xs font-bold text-[#FAF7F2] hover:bg-[#1F395B] cursor-pointer ml-auto"
                      >
                        <Check className="h-3.5 w-3.5 text-[#E6CFA0]" aria-hidden="true" />
                        <span>{copy.acknowledgeBtn}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-[#E4DBCB] bg-[#F3EDE2] px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] rounded-xl bg-[#162A44] text-xs font-bold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
          >
            {copy.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
});
