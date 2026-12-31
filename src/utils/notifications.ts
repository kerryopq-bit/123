/**
 * Front Desk Notification Utilities (Sound + Badge + Desktop Notification + Web Push stub).
 *
 * [未來背景 Web Push 推播預留 / Future Server-Side Web Push Hook]
 * 當櫃檯人員將瀏覽器分頁關閉時，純前端 Notification API 與音效無法觸發。
 * 未來若需要「關閉瀏覽器也能收到推播」，請實作以下後端流程：
 * 1. 於網站根目錄建立 Service Worker (`public/sw.js`) 監聽 `push` 事件並顯示系統通知。
 * 2. 使用 VAPID 公私鑰（私鑰僅存於後端 Settings > Secrets），在前端呼叫
 *    `registration.pushManager.subscribe({ applicationServerKey: VAPID_PUBLIC_KEY })`
 *    將 PushSubscription 存入資料庫（或改用 Firebase Cloud Messaging Token）。
 * 3. 在 Firebase Cloud Functions (`onDocumentCreated('tickets/{ticketId}')`) 或
 *    Supabase Edge Function 偵測到新 `pending` 訊息時，透過後端送出 Web Push。
 */

export type DesktopPermissionState = NotificationPermission | 'unsupported';

const BASE_TITLE = 'Ferrary Hotel Taipei Guide | 華麗大飯店周邊指南';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

/**
 * Play a gentle two-note warm concierge bell chime using Web Audio API.
 * Silently skips if the browser blocks autoplay or audio is unavailable.
 */
export function playNotificationChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const notes = [
      { freq: 659.25, start: 0, duration: 0.24 }, // E5
      { freq: 880, start: 0.14, duration: 0.34 }, // A5
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.09, now + note.start + 0.025);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.02);
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function getDesktopNotificationPermission(): DesktopPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export async function requestDesktopNotificationPermission(): Promise<DesktopPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await window.Notification.requestPermission();
  } catch {
    return window.Notification.permission;
  }
}

export function showDesktopNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (window.Notification.permission !== 'granted') return;
  try {
    const notification = new window.Notification(title, {
      body: body.slice(0, 140),
      tag: 'ferrary-front-desk-ticket',
    });
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  } catch {
    // Some mobile browsers require ServiceWorkerRegistration.showNotification
  }
}

export function updateDocumentTitleBadge(pendingCount: number): void {
  if (typeof document === 'undefined') return;
  document.title =
    pendingCount > 0 ? `(${pendingCount}) ${BASE_TITLE}` : BASE_TITLE;
}

/**
 * Reserved integration hook for future Service Worker Web Push registration.
 * Returns null until a backend VAPID/FCM endpoint and `public/sw.js` are enabled.
 */
export async function registerWebPushSubscription(): Promise<PushSubscription | null> {
  return null;
}
