import { TRANSLATIONS } from '../data/translations';
import type { LocaleCode } from '../types/guide';
import { SUPPORTED_LOCALES } from './guideUtils';

/**
 * Zero-latency 7-language lookup table for Quick Request buttons.
 *
 * Automatically indexes every quick prompt from `TRANSLATIONS` by index so
 * guests clicking any common request (extra towels, luggage storage, taxi,
 * nearest MRT exit) get an instant pre-verified translation without calling
 * the Gemini API or waiting on a network round-trip.
 */
const normalizedIndex = new Map<string, number>();

function normalizePhrase(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[！!。.,，？?~～]+$/g, '');
}

// Build reverse index from all 7 languages at module init (runs once, O(28))
for (const locale of SUPPORTED_LOCALES) {
  const prompts = TRANSLATIONS[locale].chat.quickPrompts;
  prompts.forEach((prompt, idx) => {
    const key = `${locale}::${normalizePhrase(prompt)}`;
    normalizedIndex.set(key, idx);
    // Also allow language-agnostic fallback matching if exact phrase matches
    const bareKey = normalizePhrase(prompt);
    if (!normalizedIndex.has(bareKey)) {
      normalizedIndex.set(bareKey, idx);
    }
  });
}

/**
 * Look up a pre-translated quick prompt in O(1) time.
 * Returns `null` if the message is custom free text (requiring AI translation).
 */
export function lookupQuickPromptTranslation(
  text: string,
  sourceLang: LocaleCode,
  targetLang: LocaleCode
): string | null {
  const norm = normalizePhrase(text);
  if (!norm) return null;

  const exactIdx = normalizedIndex.get(`${sourceLang}::${norm}`);
  const idx = exactIdx ?? normalizedIndex.get(norm);
  if (idx === undefined) return null;

  const targetList = TRANSLATIONS[targetLang].chat.quickPrompts;
  const translated = targetList[idx];
  return typeof translated === 'string' && translated.trim() ? translated : null;
}

/**
 * Bounded in-memory translation cache (FIFO eviction) so identical phrases
 * translated earlier in the session never hit `/api/translate` a second time.
 */
export class SessionTranslationCache {
  private readonly maxEntries: number;
  private readonly store = new Map<string, string>();

  constructor(maxEntries = 300) {
    this.maxEntries = maxEntries;
  }

  private buildKey(text: string, sourceLang: LocaleCode, targetLang: LocaleCode): string {
    return `${sourceLang}->${targetLang}::${text.trim()}`;
  }

  get(text: string, sourceLang: LocaleCode, targetLang: LocaleCode): string | null {
    const key = this.buildKey(text, sourceLang, targetLang);
    return this.store.get(key) ?? null;
  }

  set(
    text: string,
    sourceLang: LocaleCode,
    targetLang: LocaleCode,
    translated: string
  ): void {
    const clean = translated.trim();
    if (!clean) return;
    const key = this.buildKey(text, sourceLang, targetLang);
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) this.store.delete(oldestKey);
    }
    this.store.set(key, clean);
  }

  get size(): number {
    return this.store.size;
  }
}
