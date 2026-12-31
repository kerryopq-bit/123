import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  createSlidingWindowRateLimiter,
  lookupRoomWifi,
} from './server/roomWifiData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_LOCALES = new Set([
  'zh-TW',
  'en',
  'ja',
  'ko',
  'vi',
  'th',
  'tl',
]);

const LOCALE_NAMES: Record<string, string> = {
  'zh-TW': 'Traditional Chinese (Taiwan phrasing)',
  en: 'English',
  ja: 'Japanese',
  ko: 'Korean',
  vi: 'Vietnamese',
  th: 'Thai',
  tl: 'Filipino / Tagalog',
};

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

function isValidLocale(value: unknown): value is string {
  return typeof value === 'string' && ALLOWED_LOCALES.has(value);
}

const TRANSLATION_CACHE_MAX = 500;
const serverTranslationCache = new Map<string, string>();
const SERVER_TRANSLATE_TIMEOUT_MS = 4800;

function getServerCachedTranslation(
  sourceLang: string,
  targetLang: string,
  text: string
): string | null {
  return serverTranslationCache.get(`${sourceLang}->${targetLang}::${text}`) ?? null;
}

function setServerCachedTranslation(
  sourceLang: string,
  targetLang: string,
  text: string,
  translated: string
): void {
  const key = `${sourceLang}->${targetLang}::${text}`;
  if (serverTranslationCache.has(key)) {
    serverTranslationCache.delete(key);
  } else if (serverTranslationCache.size >= TRANSLATION_CACHE_MAX) {
    const oldest = serverTranslationCache.keys().next().value;
    if (oldest !== undefined) serverTranslationCache.delete(oldest);
  }
  serverTranslationCache.set(key, translated);
}

/**
 * Shared server-side translation endpoint.
 * Uses Gemini Interactions API (`gemini-3.5-flash-lite`, default minimal/no thinking)
 * with `store: false` so guest messages are never retained server-side.
 * GEMINI_API_KEY stays strictly on the server and is never sent to the browser.
 *
 * [未來 Web Push 通知預留接口 / Future Server Web Push Hook]
 * 當瀏覽器未開啟時，可在此新增 `POST /api/push/notify`（或改由 Firebase Cloud Functions
 * onDocumentCreated('tickets/{id}') / Supabase Edge Function 觸發）：
 * 1. 讀取資料庫中櫃檯人員訂閱的 PushSubscription（VAPID）或 FCM Token。
 * 2. 驗證請求來源與權限後，呼叫 `web-push` 或 `firebase-admin` messaging 發送推播。
 * 3. 請將 VAPID_PRIVATE_KEY 與服務金鑰存放在後端環境變數（Settings > Secrets），切勿放前端。
 *
 * [未來後端排程清除 / Future Checkout Auto-Cleanup Cron]
 * 每日台灣時間 12:00（UTC 04:00）可透過 Cloud Scheduler + Cloud Function、Firestore TTL Policy
 * 或 Supabase `pg_cron` 批次將 `expiresAt <= NOW()` 的留言標記為 `expired_cleared` 或永久清除，
 * 確保即使旅客與櫃檯皆未開啟網頁，過期個資仍能準時清除。
 */
async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  const wifiRateLimiter = createSlidingWindowRateLimiter(25, 10 * 60 * 1000);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      translationConfigured: Boolean(ai),
      model: 'gemini-3.5-flash-lite',
    });
  });

  app.post('/api/room-wifi', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rateCheck = wifiRateLimiter.check(clientIp);
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
      res.status(429).json({
        ok: false,
        error: 'RATE_LIMITED',
        retryAfterSec: rateCheck.retryAfterSec,
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const result = lookupRoomWifi(body?.roomNumber, body?.guestName);

    if (!result.ok) {
      const statusCode =
        result.error === 'NOT_FOUND' ? 404 : 400;
      res.status(statusCode).json({
        ok: false,
        error: result.error,
      });
      return;
    }

    res.json({
      ok: true,
      roomNumber: result.roomNumber,
      ssid: result.ssid,
      password: result.password,
    });
  });

  app.post('/api/translate', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
    const sourceLang = body?.sourceLang;
    const targetLang = body?.targetLang;

    if (!rawText || rawText.length > 1000) {
      res.status(400).json({
        ok: false,
        error: 'INVALID_TEXT',
        message: 'Text must be between 1 and 1000 characters.',
      });
      return;
    }

    if (!isValidLocale(sourceLang) || !isValidLocale(targetLang)) {
      res.status(400).json({
        ok: false,
        error: 'INVALID_LOCALE',
        message: 'Unsupported source or target language code.',
      });
      return;
    }

    if (sourceLang === targetLang) {
      res.json({
        ok: true,
        translatedText: rawText,
        sourceLang,
        targetLang,
        skipped: true,
      });
      return;
    }

    const cached = getServerCachedTranslation(sourceLang, targetLang, rawText);
    if (cached) {
      res.json({
        ok: true,
        translatedText: cached,
        sourceLang,
        targetLang,
        cached: true,
      });
      return;
    }

    if (!ai) {
      res.status(503).json({
        ok: false,
        error: 'TRANSLATION_UNAVAILABLE',
        message: 'Translation service is not configured on the server.',
      });
      return;
    }

    const sourceLabel = LOCALE_NAMES[sourceLang];
    const targetLabel = LOCALE_NAMES[targetLang];

    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    try {
      const apiPromise = ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        system_instruction:
          `Translate naturally and politely for a Taipei hotel front desk from ${sourceLabel} to ${targetLabel}. ` +
          `Return ONLY the translated text without quotes or commentary. Preserve numbers, room codes, and names.`,
        input: rawText,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutHandle = setTimeout(() => {
          reject(new Error('TRANSLATION_TIMEOUT'));
        }, SERVER_TRANSLATE_TIMEOUT_MS);
      });

      const interaction = await Promise.race([apiPromise, timeoutPromise]);

      const translatedText = interaction.output_text?.trim();
      if (!translatedText) {
        res.status(502).json({
          ok: false,
          error: 'TRANSLATION_UNAVAILABLE',
          message: 'Empty translation output received.',
        });
        return;
      }

      setServerCachedTranslation(sourceLang, targetLang, rawText, translatedText);

      res.json({
        ok: true,
        translatedText,
        sourceLang,
        targetLang,
      });
    } catch (error) {
      const isTimeout = error instanceof Error && error.message === 'TRANSLATION_TIMEOUT';
      console.error('Translation API error:', isTimeout ? 'timeout' : error);
      res.status(isTimeout ? 504 : 502).json({
        ok: false,
        error: isTimeout ? 'TRANSLATION_TIMEOUT' : 'TRANSLATION_UNAVAILABLE',
        message: isTimeout ? 'Translation timed out.' : 'Failed to translate text.',
      });
    } finally {
      if (timeoutHandle) clearTimeout(timeoutHandle);
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ferrary Hotel Taipei Guide server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
