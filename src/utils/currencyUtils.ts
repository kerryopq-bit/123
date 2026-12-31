export type TargetCurrencyCode = 'USD' | 'JPY' | 'KRW' | 'THB' | 'VND' | 'PHP';

export interface CurrencyRateMeta {
  code: TargetCurrencyCode;
  flag: string;
  symbol: string;
  /** Approximate units per 1 TWD (static reference rate — edit anytime) */
  perTwd: number;
  decimals: number;
}

/**
 * Static approximate exchange rates per 1 TWD for quick traveler estimates.
 * Always display with a "reference only" disclaimer.
 */
export const STATIC_TWD_RATES: CurrencyRateMeta[] = [
  { code: 'USD', flag: '🇺🇸', symbol: '$', perTwd: 0.031, decimals: 2 },
  { code: 'JPY', flag: '🇯🇵', symbol: '¥', perTwd: 4.65, decimals: 0 },
  { code: 'KRW', flag: '🇰🇷', symbol: '₩', perTwd: 43.0, decimals: 0 },
  { code: 'THB', flag: '🇹🇭', symbol: '฿', perTwd: 1.07, decimals: 1 },
  { code: 'VND', flag: '🇻🇳', symbol: '₫', perTwd: 785.0, decimals: 0 },
  { code: 'PHP', flag: '🇵🇭', symbol: '₱', perTwd: 1.8, decimals: 1 },
];

export function parseTwdInput(raw: string): number {
  const cleaned = raw.replace(/[,_\s]/g, '').trim();
  if (!cleaned) return 0;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(value, 10_000_000);
}

export function convertFromTwd(amountTwd: number, meta: CurrencyRateMeta): number {
  if (!Number.isFinite(amountTwd) || amountTwd <= 0) return 0;
  const raw = amountTwd * meta.perTwd;
  const factor = 10 ** meta.decimals;
  return Math.round(raw * factor) / factor;
}

export function formatConvertedAmount(amountTwd: number, meta: CurrencyRateMeta): string {
  const converted = convertFromTwd(amountTwd, meta);
  return `${meta.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  })}`;
}
