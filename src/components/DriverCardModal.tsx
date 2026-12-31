import { useEffect, useState } from 'react';
import { CarFront, Check, Copy, X } from 'lucide-react';
import { HOTEL_CONFIG } from '../data/config';
import type { UpgradeUIStrings } from '../data/upgradeStrings';

interface DriverCardModalProps {
  open: boolean;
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

export function DriverCardModal({
  open,
  u,
  closeLabel,
  onClose,
}: DriverCardModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const fullAddressZh = `${HOTEL_CONFIG.hotelNameZh}（${HOTEL_CONFIG.addressZh}）`;
  const copyPayload = `${HOTEL_CONFIG.hotelNameZh} ${HOTEL_CONFIG.addressZh}`;

  async function handleCopy() {
    const ok = await copyTextSafely(copyPayload);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#162A44] text-[#FAF7F2]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="driver-card-title"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#C59B4D]/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <CarFront className="h-5 w-5 text-[#E6CFA0] shrink-0" aria-hidden="true" />
          <h2 id="driver-card-title" className="text-sm sm:text-base font-semibold truncate">
            {u.tools.driverModalTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="min-h-[46px] min-w-[46px] inline-flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer shrink-0"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Giant High-Contrast Taxi Address Card */}
      <div
        onClick={onClose}
        className="flex-1 flex items-center justify-center p-4 sm:p-8 overflow-y-auto cursor-pointer"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl rounded-3xl bg-white text-[#0F1D30] p-6 sm:p-10 shadow-2xl border-4 border-[#C59B4D] text-center space-y-6 cursor-default"
        >
          <p className="text-2xl sm:text-3xl font-bold text-[#9F7028] tracking-wide">
            {u.tools.driverHeadline}
          </p>

          <div className="space-y-3">
            <p className="text-5xl sm:text-6xl font-black tracking-tight text-[#162A44] leading-tight">
              {HOTEL_CONFIG.hotelNameZh}
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#0F1D30] leading-snug">
              {HOTEL_CONFIG.addressZh}
            </p>
          </div>

          <div className="border-t border-[#E4DBCB] pt-5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#667180]">
              {u.tools.driverEnglishLabel}
            </p>
            <p className="text-base sm:text-lg font-semibold text-[#1B2430]">
              {HOTEL_CONFIG.hotelNameEn}
            </p>
            <p className="text-sm sm:text-base text-[#4C5766]">
              {HOTEL_CONFIG.addressEn}
            </p>
          </div>

          <p className="sr-only">{fullAddressZh}</p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="w-full sm:w-auto min-h-[54px] inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#162A44] px-7 text-base font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-5 w-5 text-[#E6CFA0]" aria-hidden="true" />
                  <span>{u.tools.copiedAddress}</span>
                </>
              ) : (
                <>
                  <Copy className="h-5 w-5 text-[#E6CFA0]" aria-hidden="true" />
                  <span>{u.tools.copyAddress}</span>
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-[#667180]">{u.tools.driverTip}</p>
        </div>
      </div>
    </div>
  );
}
