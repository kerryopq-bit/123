import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../data/translations';
import type { LocaleCode } from '../types/guide';

interface LanguageDropdownProps {
  value: LocaleCode;
  onChange: (next: LocaleCode) => void;
  ariaLabel: string;
}

export function LanguageDropdown({
  value,
  onChange,
  ariaLabel,
}: LanguageDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const active =
    LANGUAGE_OPTIONS.find((opt) => opt.code === value) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${active.nativeName}`}
        className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#C59B4D]/45 bg-[#1F395B] px-3 py-2 text-sm font-medium text-[#FAF7F2] transition-colors duration-150 hover:bg-[#2B4C76] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B4D] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span className="text-base leading-none" aria-hidden="true">
          {active.flag}
        </span>
        <span className="tracking-wide">{active.shortLabel}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#E6CFA0] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="animate-modal-rise absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-[#E4DBCB] bg-[#FDFBF7] py-1.5 shadow-xl shadow-[#0F1D30]/18 z-50"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const isSelected = opt.code === value;
            return (
              <li key={opt.code} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.code);
                    setOpen(false);
                  }}
                  className={`flex w-full min-h-[44px] items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#F2ECE1] font-semibold text-[#162A44]'
                      : 'text-[#1B2430] hover:bg-[#F6F1E8]'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <span className="text-lg leading-none" aria-hidden="true">
                      {opt.flag}
                    </span>
                    <span>{opt.nativeName}</span>
                  </span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 text-[#9F7028] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
