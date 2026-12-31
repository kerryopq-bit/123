import { useMemo, useState } from 'react';
import { ArrowLeftRight, Info, X } from 'lucide-react';
import type { HotelToolsStrings } from '../data/hotelTools';
import {
  STATIC_TWD_RATES,
  formatConvertedAmount,
  parseTwdInput,
} from '../utils/currencyUtils';

interface CurrencyModalProps {
  open: boolean;
  toolsUi: HotelToolsStrings;
  closeLabel: string;
  onClose: () => void;
}

const PRESET_AMOUNTS = [100, 300, 500, 1000, 3000];

export function CurrencyModal({
  open,
  toolsUi,
  closeLabel,
  onClose,
}: CurrencyModalProps) {
  const [rawInput, setRawInput] = useState('1000');

  const amountTwd = useMemo(() => parseTwdInput(rawInput), [rawInput]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1D30]/65 p-0 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="currency-modal-title"
      data-testid="currency-modal"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="fixed inset-0 cursor-pointer"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col max-h-[90dvh] overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#E4DBCB] bg-[#FAF7F2] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 bg-[#162A44] px-5 py-4 text-[#FAF7F2]">
          <div className="flex items-center gap-2.5 min-w-0">
            <ArrowLeftRight
              className="h-5 w-5 text-[#E6CFA0] shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="currency-modal-title"
                className="font-serif text-xl font-semibold leading-snug"
              >
                {toolsUi.currencyTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#D5DFEA]">
                {toolsUi.currencySubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="rounded-2xl border border-[#E4DBCB] bg-white p-4 space-y-3">
            <label
              htmlFor="twd-amount-input"
              className="block text-xs font-semibold text-[#162A44]"
            >
              {toolsUi.twdInputLabel}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#9F7028]">
                NT$
              </span>
              <input
                id="twd-amount-input"
                data-testid="currency-twd-input"
                type="number"
                min="0"
                inputMode="decimal"
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="1000"
                className="w-full min-h-[48px] rounded-xl border border-[#D8CEBC] bg-[#FAF7F2] pl-12 pr-4 text-lg font-bold tabular-nums text-[#162A44] focus:border-[#162A44] focus:outline-none focus:ring-2 focus:ring-[#C59B4D]/35"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#667180] mr-1">
                {toolsUi.quickAmountsLabel}:
              </span>
              {PRESET_AMOUNTS.map((val) => {
                const active = amountTwd === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setRawInput(String(val))}
                    className={`min-h-[32px] rounded-lg border px-2.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2]'
                        : 'border-[#E4DBCB] bg-[#FAF7F2] text-[#162A44] hover:border-[#C59B4D]'
                    }`}
                  >
                    {val.toLocaleString('en-US')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results */}
          <div className="grid grid-cols-2 gap-2.5" data-testid="currency-results">
            {STATIC_TWD_RATES.map((rate) => (
              <div
                key={rate.code}
                data-testid={`currency-row-${rate.code}`}
                className="rounded-2xl border border-[#E4DBCB] bg-white px-3.5 py-3"
              >
                <div className="flex items-center justify-between gap-1 text-xs font-medium text-[#667180]">
                  <span>
                    {rate.flag} {rate.code}
                  </span>
                </div>
                <p className="mt-1 text-lg font-bold tabular-nums text-[#162A44] truncate">
                  {formatConvertedAmount(amountTwd, rate)}
                </p>
                <p className="text-[11px] text-[#667180] truncate">
                  {toolsUi.currencyNames[rate.code]}
                </p>
              </div>
            ))}
          </div>

          {/* Disclaimer */}
          <div className="flex items-start gap-2 rounded-xl border border-[#E4DBCB] bg-[#FDF8EE] px-3.5 py-2.5 text-xs leading-relaxed text-[#7A5920]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{toolsUi.currencyDisclaimer}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
