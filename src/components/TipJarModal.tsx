import { Coffee, ExternalLink, Heart, X } from 'lucide-react';
import { HOTEL_CONFIG } from '../data/config';
import type { UIStrings } from '../data/translations';

interface TipJarModalProps {
  open: boolean;
  t: UIStrings;
  onClose: () => void;
}

export function TipJarModal({ open, t, onClose }: TipJarModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1D30]/65 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tip-jar-title"
    >
      <div className="animate-modal-rise w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E4DBCB] bg-[#FAF7F2] shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between bg-[#162A44] px-6 py-5 text-[#FAF7F2]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C59B4D]/20 border border-[#C59B4D]/40">
              <Coffee className="h-5 w-5 text-[#E6CFA0]" aria-hidden="true" />
            </div>
            <h2 id="tip-jar-title" className="font-serif text-xl font-semibold leading-snug">
              {t.tipJar.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm sm:text-base leading-relaxed text-[#4C5766]">
            {t.tipJar.modalBody}
          </p>

          <div className="space-y-3">
            <a
              href={HOTEL_CONFIG.buyMeACoffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#B8863B] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#9F7028] transition-colors"
            >
              <Coffee className="h-4 w-4" aria-hidden="true" />
              <span>{t.tipJar.bmcButton}</span>
              <ExternalLink className="h-4 w-4 opacity-85" aria-hidden="true" />
            </a>

            <a
              href={HOTEL_CONFIG.koFiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-[#162A44] bg-white px-5 py-3 text-sm font-semibold text-[#162A44] hover:bg-[#F2ECE1] transition-colors"
            >
              <Heart className="h-4 w-4 text-[#B8863B]" aria-hidden="true" />
              <span>{t.tipJar.kofiButton}</span>
              <ExternalLink className="h-4 w-4 opacity-70" aria-hidden="true" />
            </a>
          </div>

          <p className="text-xs leading-relaxed text-[#667180] text-center">
            {t.tipJar.placeholderNotice}
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl text-sm font-medium text-[#4C5766] hover:bg-[#EFE8DC] transition-colors cursor-pointer"
          >
            {t.tipJar.closeButton}
          </button>
        </div>
      </div>
    </div>
  );
}
