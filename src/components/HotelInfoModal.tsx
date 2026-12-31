import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  Clock,
  Coffee,
  Copy,
  Eye,
  EyeOff,
  Info,
  Lock,
  PhoneCall,
  Search,
  Wifi,
  X,
} from 'lucide-react';
import { HOTEL_CONFIG } from '../data/config';
import { HOTEL_INFO_DETAILS, type HotelToolsStrings } from '../data/hotelTools';
import { ROOM_WIFI_STRINGS } from '../data/roomWifiStrings';
import type { GuestProfile, LocaleCode } from '../types/guide';
import { copyTextSafely } from '../utils/copyText';

interface HotelInfoModalProps {
  open: boolean;
  locale: LocaleCode;
  profile: GuestProfile;
  toolsUi: HotelToolsStrings;
  closeLabel: string;
  onClose: () => void;
}

interface RoomWifiResult {
  roomNumber: string;
  ssid: string;
  password: string;
}

const ROOM_DIGITS_RE = /^\d{3,4}$/;

export function HotelInfoModal({
  open,
  locale,
  profile,
  toolsUi,
  closeLabel,
  onClose,
}: HotelInfoModalProps) {
  const wifiUi = ROOM_WIFI_STRINGS[locale];
  const [copiedKey, setCopiedKey] = useState<'ssid' | 'pass' | 'phone' | null>(null);
  const [roomInput, setRoomInput] = useState(profile.room || '');
  const [nameInput, setNameInput] = useState(profile.name || '');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [wifiResult, setWifiResult] = useState<RoomWifiResult | null>(null);
  const [showPassword, setShowPassword] = useState(true);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      setRoomInput(profile.room || '');
      setNameInput(profile.name || '');
      setErrorMessage(null);
      setWifiResult(null);
      setShowPassword(true);
    }
  }, [open, profile.room, profile.name]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!open) return null;

  async function handleCopy(key: 'ssid' | 'pass' | 'phone', value: string) {
    const ok = await copyTextSafely(value);
    if (!ok) return;
    setCopiedKey(key);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 2000);
  }

  async function handleWifiLookup(e: FormEvent) {
    e.preventDefault();
    const cleanedRoom = roomInput.trim();
    const cleanedName = nameInput.trim();

    if (!cleanedRoom) {
      setWifiResult(null);
      setErrorMessage(wifiUi.errors.roomRequired);
      return;
    }
    if (!ROOM_DIGITS_RE.test(cleanedRoom)) {
      setWifiResult(null);
      setErrorMessage(wifiUi.errors.roomInvalid);
      return;
    }
    if (!cleanedName) {
      setWifiResult(null);
      setErrorMessage(wifiUi.errors.nameRequired);
      return;
    }

    // If guest is signed in with a reservation name, verify the entered name matches it
    const registeredName = profile.name.trim();
    if (
      registeredName &&
      cleanedName.toLowerCase() !== registeredName.toLowerCase()
    ) {
      setWifiResult(null);
      setErrorMessage(wifiUi.errors.nameMismatch);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/room-wifi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomNumber: cleanedRoom,
          guestName: cleanedName,
        }),
      });

      const payload = (await response.json()) as
        | { ok: true; roomNumber: string; ssid: string; password: string }
        | { ok: false; error?: string };

      if (!response.ok || !payload.ok) {
        setWifiResult(null);
        const code = !payload.ok ? payload.error : undefined;
        if (response.status === 429 || code === 'RATE_LIMITED') {
          setErrorMessage(wifiUi.errors.rateLimited);
        } else if (code === 'MISSING_NAME') {
          setErrorMessage(wifiUi.errors.nameRequired);
        } else if (code === 'INVALID_ROOM') {
          setErrorMessage(wifiUi.errors.roomInvalid);
        } else {
          setErrorMessage(wifiUi.errors.notFound);
        }
        return;
      }

      setWifiResult({
        roomNumber: payload.roomNumber,
        ssid: payload.ssid,
        password: payload.password,
      });
    } catch {
      setWifiResult(null);
      setErrorMessage(wifiUi.errors.networkError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1D30]/65 p-0 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hotel-info-title"
      data-testid="hotel-info-modal"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="fixed inset-0 cursor-pointer"
      />

      <div className="relative z-10 flex w-full max-w-lg flex-col max-h-[90dvh] overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#E4DBCB] bg-[#FAF7F2] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 bg-[#162A44] px-5 py-4 text-[#FAF7F2]">
          <div className="min-w-0">
            <h2
              id="hotel-info-title"
              className="font-serif text-xl font-semibold leading-snug"
            >
              {toolsUi.hotelInfoTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#D5DFEA]">
              {HOTEL_CONFIG.hotelNameZh} · {HOTEL_CONFIG.hotelNameEn}
            </p>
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
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {/* Private Room Wi-Fi Lookup Card */}
          <div
            data-testid="room-wifi-card"
            className="rounded-2xl border border-[#C59B4D] bg-white p-4 space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#162A44]">
                <Wifi className="h-4 w-4 text-[#B8863B]" aria-hidden="true" />
                <span>{wifiUi.sectionTitle}</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#E4DBCB] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-semibold text-[#7A5316]">
                <Lock className="h-3 w-3" aria-hidden="true" />
                {wifiUi.privacyBadge}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[#4C5766]">
              {wifiUi.helperText}
            </p>

            <form onSubmit={(e) => void handleWifiLookup(e)} noValidate className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="wifi-room-input"
                    className="block text-xs font-semibold text-[#162A44]"
                  >
                    {wifiUi.roomInputLabel}
                  </label>
                  <input
                    id="wifi-room-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    placeholder={wifiUi.roomPlaceholder}
                    value={roomInput}
                    onChange={(e) => {
                      setRoomInput(e.target.value.replace(/[^\d]/g, '').slice(0, 4));
                      setErrorMessage(null);
                    }}
                    className="mt-1 w-full min-h-[42px] rounded-xl border border-[#D9CFC0] bg-[#FAF7F2] px-3 text-sm font-semibold tabular-nums text-[#162A44] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C59B4D]/35"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wifi-name-input"
                    className="block text-xs font-semibold text-[#162A44]"
                  >
                    {wifiUi.nameInputLabel}
                  </label>
                  <input
                    id="wifi-name-input"
                    type="text"
                    autoComplete="off"
                    maxLength={60}
                    placeholder={wifiUi.namePlaceholder}
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      setErrorMessage(null);
                    }}
                    className="mt-1 w-full min-h-[42px] rounded-xl border border-[#D9CFC0] bg-[#FAF7F2] px-3 text-sm text-[#162A44] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C59B4D]/35"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                data-testid="room-wifi-submit"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#162A44] px-4 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1F395B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4 text-[#E6CFA0]" aria-hidden="true" />
                <span>{loading ? wifiUi.lookingUpButton : wifiUi.lookupButton}</span>
              </button>
            </form>

            {errorMessage && (
              <div
                role="alert"
                data-testid="room-wifi-error"
                className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[#991B1B]"
              >
                {errorMessage}
              </div>
            )}

            {wifiResult && (
              <div
                data-testid="room-wifi-result"
                className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-3.5 space-y-2.5"
              >
                <p className="text-xs font-bold text-[#14532D] tabular-nums">
                  {wifiUi.resultHeading.replace('{room}', wifiResult.roomNumber)}
                </p>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#D1FAE5] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#667180]">
                      {toolsUi.wifiLabel}
                    </p>
                    <p
                      data-testid="room-wifi-ssid"
                      className="font-mono text-base font-bold text-[#162A44] break-all"
                    >
                      {wifiResult.ssid}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="copy-wifi-ssid"
                    onClick={() => void handleCopy('ssid', wifiResult.ssid)}
                    className="min-h-[36px] shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#D8CEBC] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#162A44] hover:border-[#C59B4D] cursor-pointer"
                  >
                    {copiedKey === 'ssid' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        <span>{toolsUi.copiedLabel}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{toolsUi.copyLabel}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#D1FAE5] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#667180]">
                      {toolsUi.wifiPasswordLabel}
                    </p>
                    <p
                      data-testid="room-wifi-password"
                      className="font-mono text-base font-bold text-[#162A44] break-all"
                    >
                      {showPassword ? wifiResult.password : '••••••••'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? wifiUi.hidePassword : wifiUi.showPassword}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#D8CEBC] bg-[#FAF7F2] text-[#162A44] hover:border-[#C59B4D] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      data-testid="copy-wifi-password"
                      onClick={() => void handleCopy('pass', wifiResult.password)}
                      className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#D8CEBC] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#162A44] hover:border-[#C59B4D] cursor-pointer"
                    >
                      {copiedKey === 'pass' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          <span>{toolsUi.copiedLabel}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{toolsUi.copyLabel}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <p className="text-[11px] leading-relaxed text-[#667180]">
              {wifiUi.privacyNote}
            </p>
          </div>

          {/* Check-out Time */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E4DBCB] bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#162A44] text-[#E6CFA0] shrink-0">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#667180]">
                  {toolsUi.checkOutLabel}
                </p>
                <p className="text-base font-bold text-[#162A44]">
                  {toolsUi.checkOutValue}
                </p>
              </div>
            </div>
          </div>

          {/* Front Desk Extension & Phone */}
          <div className="rounded-2xl border border-[#E4DBCB] bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#991B1B] text-white shrink-0">
                  <PhoneCall className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#667180]">
                    {toolsUi.phoneExtLabel}
                  </p>
                  <p className="text-lg font-bold text-[#162A44] tabular-nums">
                    {HOTEL_INFO_DETAILS.roomPhoneExt}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF7F2] px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#667180]">
                  {toolsUi.hotelPhoneLabel}
                </p>
                <p className="font-mono text-sm font-semibold text-[#162A44] tabular-nums">
                  {HOTEL_INFO_DETAILS.hotelPhone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy('phone', HOTEL_INFO_DETAILS.hotelPhone)}
                className="min-h-[36px] shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#D8CEBC] bg-white px-3 text-xs font-semibold text-[#162A44] hover:border-[#C59B4D] cursor-pointer"
              >
                {copiedKey === 'phone' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>{toolsUi.copiedLabel}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{toolsUi.copyLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Breakfast Placeholder */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#E4DBCB] bg-white p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EDE2] text-[#9F7028] shrink-0">
              <Coffee className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#667180]">
                {toolsUi.breakfastLabel}
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-[#1B2430]">
                {HOTEL_INFO_DETAILS.breakfastPlaceholder[locale]}
              </p>
            </div>
          </div>

          {/* Help note */}
          <div className="flex items-start gap-2 rounded-xl border border-[#E4DBCB] bg-[#FDF8EE] px-3.5 py-2.5 text-xs leading-relaxed text-[#7A5920]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{toolsUi.editPlaceholderNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
