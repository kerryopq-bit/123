import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  X,
} from 'lucide-react';
import { DESK_REQUEST_CARDS, type HotelToolsStrings } from '../data/hotelTools';
import type { UpgradeUIStrings } from '../data/upgradeStrings';
import type { LocaleCode } from '../types/guide';
import { copyTextSafely } from '../utils/copyText';

interface ShowToDeskModalProps {
  open: boolean;
  locale: LocaleCode;
  toolsUi: HotelToolsStrings;
  u: UpgradeUIStrings;
  closeLabel: string;
  onClose: () => void;
}

export function ShowToDeskModal({
  open,
  locale,
  toolsUi,
  u,
  closeLabel,
  onClose,
}: ShowToDeskModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!open) return null;

  const activeCard =
    selectedIndex !== null ? DESK_REQUEST_CARDS[selectedIndex] : null;

  function handleClose() {
    setSelectedIndex(null);
    onClose();
  }

  async function handleCopy(id: string, text: string) {
    const ok = await copyTextSafely(text);
    if (!ok) return;
    setCopiedId(id);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#FAF7F2] text-[#1B2430]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="show-desk-title"
      data-testid="show-desk-modal"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 bg-[#162A44] px-5 py-4 text-[#FAF7F2]">
        <div className="flex items-center gap-2.5 min-w-0">
          {activeCard ? (
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-semibold text-[#FAF7F2] hover:bg-white/20 cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{u.tools.backToCards}</span>
            </button>
          ) : (
            <BellRing
              className="h-5 w-5 text-[#E6CFA0] shrink-0"
              aria-hidden="true"
            />
          )}
          <div className="min-w-0">
            <h2
              id="show-desk-title"
              className="font-serif text-lg font-semibold leading-tight truncate"
            >
              {toolsUi.deskModalTitle}
            </h2>
            {!activeCard && (
              <p className="text-xs text-[#D5DFEA] truncate">
                {toolsUi.deskModalSubtitle}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label={closeLabel}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer shrink-0"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Fullscreen Single Card OR Grid of 8 Cards */}
      {activeCard ? (
        <div className="flex-1 flex flex-col items-center justify-center p-5 sm:p-8 bg-[#162A44]">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-8 sm:p-12 text-center shadow-2xl border-4 border-[#C59B4D] space-y-5">
            <p
              data-testid="desk-card-enlarged-zh"
              className="text-5xl sm:text-6xl font-black tracking-tight text-[#162A44] leading-tight"
            >
              {activeCard.zhText}
            </p>
            <p className="text-base sm:text-lg font-medium text-[#9F7028]">
              {activeCard.pinyin}
            </p>
            <div className="border-t border-[#E4DBCB] pt-4">
              <p className="text-lg sm:text-xl font-semibold text-[#4C5766]">
                {activeCard.meaning[locale]}
              </p>
            </div>
            <div className="flex items-center justify-center pt-1">
              <button
                type="button"
                onClick={() => void handleCopy(activeCard.id, activeCard.zhText)}
                className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-[#FAF7F2] border border-[#D8CEBC] px-5 text-sm font-semibold text-[#162A44] hover:border-[#C59B4D] cursor-pointer"
              >
                {copiedId === activeCard.id ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>{toolsUi.copiedLabel}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>{toolsUi.copyLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                setSelectedIndex(
                  (selectedIndex! - 1 + DESK_REQUEST_CARDS.length) %
                    DESK_REQUEST_CARDS.length
                )
              }
              className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-5 text-sm font-semibold text-white hover:bg-white/25 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              <span>{u.tools.prevCard}</span>
            </button>
            <span className="text-sm font-semibold text-[#E6CFA0] tabular-nums">
              {selectedIndex! + 1} / {DESK_REQUEST_CARDS.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setSelectedIndex((selectedIndex! + 1) % DESK_REQUEST_CARDS.length)
              }
              className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-5 text-sm font-semibold text-white hover:bg-white/25 cursor-pointer"
            >
              <span>{u.tools.nextCard}</span>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-4">
            {DESK_REQUEST_CARDS.map((card, index) => (
              <button
                key={card.id}
                type="button"
                data-testid={`desk-card-${card.id}`}
                onClick={() => setSelectedIndex(index)}
                className="group flex flex-col justify-between rounded-2xl border-2 border-[#E4DBCB] bg-white p-5 sm:p-6 text-left shadow-xs hover:border-[#C59B4D] hover:bg-[#FDFBF7] transition-colors cursor-pointer"
              >
                <div>
                  <p className="text-2xl sm:text-3xl font-black tracking-tight text-[#162A44] leading-snug">
                    {card.zhText}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-[#9F7028]">
                    {card.pinyin}
                  </p>
                  <p className="mt-1.5 text-sm sm:text-base font-semibold text-[#4C5766]">
                    {card.meaning[locale]}
                  </p>
                </div>
                <p className="mt-3 text-xs font-semibold text-[#162A44]/70 group-hover:text-[#9F7028]">
                  {u.tools.tapToEnlarge} →
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
