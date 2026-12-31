import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Languages,
  X,
} from 'lucide-react';
import { POINT_SHOW_CARDS } from '../data/pointShowCards';
import type { UpgradeUIStrings } from '../data/upgradeStrings';
import type { LocaleCode } from '../types/guide';

interface PointAndShowModalProps {
  open: boolean;
  locale: LocaleCode;
  u: UpgradeUIStrings;
  closeLabel: string;
  onClose: () => void;
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function PointAndShowModal({
  open,
  locale,
  u,
  closeLabel,
  onClose,
}: PointAndShowModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const activeCard =
    selectedIndex !== null ? POINT_SHOW_CARDS[selectedIndex] : null;

  function handleClose() {
    setSelectedIndex(null);
    onClose();
  }

  async function handleCopy(id: string, text: string) {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 2000);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#FAF7F2] text-[#1B2430]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="point-show-title"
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
            <Languages
              className="h-5 w-5 text-[#E6CFA0] shrink-0"
              aria-hidden="true"
            />
          )}
          <div className="min-w-0">
            <h2
              id="point-show-title"
              className="font-serif text-lg font-semibold leading-tight truncate"
            >
              {u.tools.pointShowTitle}
            </h2>
            {!activeCard && (
              <p className="text-xs text-[#D5DFEA] truncate">
                {u.tools.pointShowSubtitle}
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

      {/* Body: Either Grid of Cards OR Fullscreen Single Card */}
      {activeCard ? (
        <div className="flex-1 flex flex-col items-center justify-center p-5 sm:p-8 bg-[#162A44]">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-8 sm:p-12 text-center shadow-2xl border-4 border-[#C59B4D] space-y-6">
            <p className="text-5xl sm:text-7xl font-black tracking-tight text-[#162A44] leading-tight">
              {activeCard.zhText}
            </p>
            <p className="text-base sm:text-xl font-medium text-[#9F7028]">
              {activeCard.pinyin}
            </p>
            <div className="border-t border-[#E4DBCB] pt-4">
              <p className="text-lg sm:text-xl font-semibold text-[#4C5766]">
                {activeCard.meaning[locale]}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleCopy(activeCard.id, activeCard.zhText)}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#FAF7F2] border border-[#D8CEBC] px-5 text-sm font-semibold text-[#162A44] hover:border-[#C59B4D] cursor-pointer"
              >
                {copiedId === activeCard.id ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>{u.tools.copiedPhrase}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>{u.tools.copyPhrase}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Prev / Next Navigation */}
          <div className="mt-6 flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                setSelectedIndex(
                  (selectedIndex! - 1 + POINT_SHOW_CARDS.length) %
                    POINT_SHOW_CARDS.length
                )
              }
              className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-5 text-sm font-semibold text-white hover:bg-white/25 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              <span>{u.tools.prevCard}</span>
            </button>
            <span className="text-sm font-semibold text-[#E6CFA0] tabular-nums">
              {selectedIndex! + 1} / {POINT_SHOW_CARDS.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setSelectedIndex((selectedIndex! + 1) % POINT_SHOW_CARDS.length)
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
            {POINT_SHOW_CARDS.map((card, index) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className="group flex flex-col justify-between rounded-2xl border-2 border-[#E4DBCB] bg-white p-6 text-left shadow-xs hover:border-[#C59B4D] hover:bg-[#FDFBF7] transition-all cursor-pointer"
              >
                <div>
                  <p className="text-4xl font-black tracking-tight text-[#162A44] leading-snug">
                    {card.zhText}
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#9F7028]">
                    {card.pinyin}
                  </p>
                  <p className="mt-1.5 text-base font-semibold text-[#4C5766]">
                    {card.meaning[locale]}
                  </p>
                </div>
                <p className="mt-4 text-xs font-semibold text-[#162A44]/70 group-hover:text-[#9F7028]">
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
