import type { LocaleCode } from '../types/guide';
import {
  SessionTranslationCache,
  lookupQuickPromptTranslation,
} from './quickReplyLookup';

export const TRANSLATION_TIMEOUT_MS = 5000;

export interface TranslationResult {
  ok: boolean;
  translatedText: string;
  skipped?: boolean;
  cached?: boolean;
  timedOut?: boolean;
  error?: string;
}

const clientCache = new SessionTranslationCache(300);

/**
 * Synchronous zero-latency lookup for built-in quick prompts or previously
 * translated phrases in the current session. Returns `null` on cache miss.
 */
export function getCachedTranslation(
  text: string,
  sourceLang: LocaleCode,
  targetLang: LocaleCode
): string | null {
  const clean = text.trim();
  if (!clean) return '';
  if (sourceLang === targetLang) return clean;
  const quick = lookupQuickPromptTranslation(clean, sourceLang, targetLang);
  if (quick !== null) return quick;
  return clientCache.get(clean, sourceLang, targetLang);
}

/**
 * Fast bidirectional translation helper for Front Desk ↔ Guest messages.
 *
 * Order of resolution:
 * 1. Same-language skip (0ms).
 * 2. Built-in 7-language quick-prompt lookup table (0ms, zero AI call).
 * 3. Bounded in-memory session cache (0ms, zero duplicate API call).
 * 4. Backend `POST /api/translate` (`gemini-3.5-flash-lite`, `store: false`)
 *    guarded by a strict 5-second `AbortController` timeout.
 *
 * Never throws: on timeout, offline, or API error returns `{ ok: false }`
 * so the UI keeps showing the original message immediately.
 */
export async function translateText(
  text: string,
  sourceLang: LocaleCode,
  targetLang: LocaleCode,
  timeoutMs: number = TRANSLATION_TIMEOUT_MS
): Promise<TranslationResult> {
  const clean = text.trim();
  if (!clean) {
    return { ok: true, translatedText: '', skipped: true };
  }

  if (sourceLang === targetLang) {
    return { ok: true, translatedText: clean, skipped: true };
  }

  const quick = lookupQuickPromptTranslation(clean, sourceLang, targetLang);
  if (quick !== null) {
    return { ok: true, translatedText: quick, skipped: true, cached: true };
  }

  const cached = clientCache.get(clean, sourceLang, targetLang);
  if (cached !== null) {
    return { ok: true, translatedText: cached, cached: true };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        text: clean.slice(0, 1000),
        sourceLang,
        targetLang,
      }),
    });

    if (!response.ok) {
      return {
        ok: false,
        translatedText: clean,
        error: 'TRANSLATION_UNAVAILABLE',
      };
    }

    const data = (await response.json()) as {
      ok?: boolean;
      translatedText?: string;
      skipped?: boolean;
      cached?: boolean;
      error?: string;
    };

    if (
      !data.ok ||
      typeof data.translatedText !== 'string' ||
      !data.translatedText.trim()
    ) {
      return {
        ok: false,
        translatedText: clean,
        error: data.error ?? 'TRANSLATION_UNAVAILABLE',
      };
    }

    const finalTranslation = data.translatedText.trim();
    clientCache.set(clean, sourceLang, targetLang, finalTranslation);

    return {
      ok: true,
      translatedText: finalTranslation,
      skipped: Boolean(data.skipped),
      cached: Boolean(data.cached),
    };
  } catch (err) {
    const isAbort =
      err instanceof Error &&
      (err.name === 'AbortError' || err.message.toLowerCase().includes('abort'));
    return {
      ok: false,
      translatedText: clean,
      timedOut: isAbort,
      error: isAbort ? 'TRANSLATION_TIMEOUT' : 'TRANSLATION_UNAVAILABLE',
    };
  } finally {
    clearTimeout(timer);
  }
}
