/**
 * Tri-Role Welcome & Login Modal (`遊客` / `住客` / `櫃檯`).
 *
 * - Visitor tab (`遊客`):
 *   Zero personal info required — pick language and browse the neighborhood guide immediately.
 *
 * - Guest tab (`住客`):
 *   Mandatory fields: Full Name on Reservation, alphanumeric Room Number,
 *   and Check-out Date (>= today in Taiwan UTC+8). Computes `expiresAt`
 *   at 12:00:00 UTC+8 on the check-out date.
 *   If the guest previously signed out manually (before check-out expiry),
 *   their saved stay info is automatically pre-filled so they never have to retype.
 *
 * - Staff tab (`櫃檯`):
 *   Primary: Firebase Google Sign-In (verified admin allowlist in `firestore.rules`).
 *   Local Demo Fallback:
 *   修改測試帳號密碼請至 `src/data/config.ts` 的 `HOTEL_CONFIG.staffAuth`。
 *   預設測試帳號：admin / 密碼：ferrary2026
 */
import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Cloud,
  Compass,
  Loader2,
  Lock,
  MapPin,
  RotateCcw,
  UserRound,
  X,
} from 'lucide-react';
import { AUTH_INBOX_STRINGS } from '../data/authInboxStrings';
import { HOTEL_CONFIG } from '../data/config';
import { ROLE_WELCOME_STRINGS } from '../data/roleWelcomeStrings';
import { SYNC_STRINGS } from '../data/syncStrings';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../data/translations';
import { UPGRADE_STRINGS } from '../data/upgradeStrings';
import type { GuestProfile, LocaleCode } from '../types/guide';
import {
  getTaipeiTodayDateString,
  validateGuestLogin,
  type GuestLoginValidationResult,
} from '../utils/checkoutUtils';
import type { RememberedGuestDraft } from '../utils/guideUtils';
import { verifyStaffCredentials } from '../utils/messageStore';

export type LoginRoleTab = 'visitor' | 'guest' | 'staff';

interface OnboardingModalProps {
  initialProfile: GuestProfile;
  rememberedGuest?: RememberedGuestDraft | null;
  initialTab?: LoginRoleTab;
  isEditing?: boolean;
  expiredNotice?: boolean;
  authBusy: boolean;
  authErrorMessage: string | null;
  onComplete: (profile: GuestProfile) => void;
  onClearRememberedGuest?: () => void;
  onStaffGoogleLogin: () => void;
  onStaffLocalSuccess: () => void;
  onLanguagePreview?: (locale: LocaleCode) => void;
  onDismissExpiredNotice?: () => void;
  onCancel?: () => void;
}

export function OnboardingModal({
  initialProfile,
  rememberedGuest = null,
  initialTab = 'visitor',
  isEditing = false,
  expiredNotice = false,
  authBusy,
  authErrorMessage,
  onComplete,
  onClearRememberedGuest,
  onStaffGoogleLogin,
  onStaffLocalSuccess,
  onLanguagePreview,
  onDismissExpiredNotice,
  onCancel,
}: OnboardingModalProps) {
  const [roleTab, setRoleTab] = useState<LoginRoleTab>(isEditing ? 'guest' : initialTab);
  const [language, setLanguage] = useState<LocaleCode>(initialProfile.language);
  const [name, setName] = useState(
    () => initialProfile.name || rememberedGuest?.name || ''
  );
  const [room, setRoom] = useState(
    () => initialProfile.room || rememberedGuest?.room || ''
  );
  const [checkOutDate, setCheckOutDate] = useState(
    () => initialProfile.checkOutDate || rememberedGuest?.checkOutDate || ''
  );
  const [showRememberedBanner, setShowRememberedBanner] = useState(
    () => Boolean(!isEditing && rememberedGuest && !expiredNotice)
  );
  const [errors, setErrors] = useState<GuestLoginValidationResult['errors']>({});

  // Staff demo fallback state
  const [staffUser, setStaffUser] = useState('');
  const [staffPass, setStaffPass] = useState('');
  const [staffLocalError, setStaffLocalError] = useState(false);

  const t = TRANSLATIONS[language];
  const u = UPGRADE_STRINGS[language];
  const s = SYNC_STRINGS[language];
  const a = AUTH_INBOX_STRINGS[language];
  const r = ROLE_WELCOME_STRINGS[language];
  const todayTaipei = getTaipeiTodayDateString();

  function handleLanguageSelect(next: LocaleCode) {
    setLanguage(next);
    onLanguagePreview?.(next);
  }

  function handleVisitorStart() {
    onDismissExpiredNotice?.();
    onComplete({
      role: 'visitor',
      name: '',
      room: '',
      checkOutDate: '',
      expiresAt: '',
      language,
      onboarded: true,
    });
  }

  function handleClearRemembered() {
    setName('');
    setRoom('');
    setCheckOutDate('');
    setErrors({});
    setShowRememberedBanner(false);
    onClearRememberedGuest?.();
  }

  function handleGuestSubmit(event: FormEvent) {
    event.preventDefault();
    const check = validateGuestLogin({ name, room, checkOutDate });
    if (!check.valid || !check.expiresAt) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    onDismissExpiredNotice?.();
    onComplete({
      role: 'guest',
      name: name.trim(),
      room: room.trim(),
      checkOutDate: checkOutDate.trim(),
      expiresAt: check.expiresAt,
      language,
      onboarded: true,
    });
  }

  function handleStaffLocalSubmit(event: FormEvent) {
    event.preventDefault();
    const ok = verifyStaffCredentials(
      staffUser,
      staffPass,
      HOTEL_CONFIG.staffAuth.username,
      HOTEL_CONFIG.staffAuth.password
    );
    if (!ok) {
      setStaffLocalError(true);
      return;
    }
    setStaffLocalError(false);
    setStaffUser('');
    setStaffPass('');
    onStaffLocalSuccess();
  }

  const modalTitle =
    roleTab === 'staff'
      ? a.auth.staffTabTitle
      : roleTab === 'visitor'
        ? r.visitor.title
        : t.onboarding.title;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1D30]/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="animate-modal-rise relative w-full max-w-lg max-h-[94dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#E4DBCB] bg-[#FAF7F2] shadow-2xl pb-[env(safe-area-inset-bottom)]">
        {/* Top atmospheric editorial header */}
        <div className="relative h-40 sm:h-44 overflow-hidden bg-[#162A44]">
          <img
            src={HOTEL_CONFIG.heroImageUrl}
            alt="Ximending twilight view near Ferrary Hotel Taipei"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#162A44] via-[#162A44]/50 to-transparent" />

          {isEditing && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label={t.closeLabel}
              className="absolute right-4 top-4 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-[#0F1D30]/70 text-[#FAF7F2] hover:bg-[#0F1D30] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}

          <div className="absolute bottom-4 left-5 right-5 sm:left-6 sm:right-6 text-[#FAF7F2]">
            <p className="text-[11px] sm:text-xs font-medium tracking-widest text-[#E6CFA0] uppercase">
              {t.onboarding.eyebrow}
            </p>
            <h2
              id="onboarding-title"
              className="mt-0.5 font-serif text-2xl sm:text-3xl font-semibold tracking-tight leading-tight"
            >
              {modalTitle}
            </h2>
          </div>
        </div>

        {/* 3-Role Switcher Tabs (Visitor / Guest / Staff) — hidden only when an existing guest is editing stay details */}
        {!isEditing && (
          <div
            role="tablist"
            aria-label="Role selector"
            className="grid grid-cols-3 border-b border-[#E4DBCB] bg-[#F3EDE2] p-1.5 gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'visitor'}
              data-testid="tab-visitor-login"
              onClick={() => setRoleTab('visitor')}
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                roleTab === 'visitor'
                  ? 'bg-[#162A44] text-[#FAF7F2] shadow-xs'
                  : 'text-[#4C5766] hover:bg-white/70 hover:text-[#162A44]'
              }`}
            >
              <MapPin
                className={`h-4 w-4 shrink-0 ${
                  roleTab === 'visitor' ? 'text-[#E6CFA0]' : 'text-[#9F7028]'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{r.tabs.visitor}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'guest'}
              data-testid="tab-guest-login"
              onClick={() => setRoleTab('guest')}
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                roleTab === 'guest'
                  ? 'bg-[#162A44] text-[#FAF7F2] shadow-xs'
                  : 'text-[#4C5766] hover:bg-white/70 hover:text-[#162A44]'
              }`}
            >
              <UserRound
                className={`h-4 w-4 shrink-0 ${
                  roleTab === 'guest' ? 'text-[#E6CFA0]' : 'text-[#9F7028]'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{r.tabs.guest}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'staff'}
              data-testid="tab-staff-login"
              onClick={() => setRoleTab('staff')}
              className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl px-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                roleTab === 'staff'
                  ? 'bg-[#162A44] text-[#FAF7F2] shadow-xs'
                  : 'text-[#4C5766] hover:bg-white/70 hover:text-[#162A44]'
              }`}
            >
              <Lock
                className={`h-4 w-4 shrink-0 ${
                  roleTab === 'staff' ? 'text-[#E6CFA0]' : 'text-[#9F7028]'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{r.tabs.staff}</span>
            </button>
          </div>
        )}

        {/* Friendly Expired Stay Notice Banner */}
        {expiredNotice && roleTab === 'guest' && (
          <div
            role="status"
            data-testid="expired-notice-banner"
            className="mx-5 mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-900"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span className="flex-1 leading-relaxed">{a.auth.expiredBanner}</span>
            {onDismissExpiredNotice && (
              <button
                type="button"
                onClick={onDismissExpiredNotice}
                aria-label={t.closeLabel}
                className="text-emerald-700 hover:text-emerald-950 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {roleTab === 'visitor' ? (
          /* Visitor Tab — Zero room/name required */
          <div className="p-5 sm:p-6 space-y-5">
            <p className="text-sm leading-relaxed text-[#4C5766]">
              {r.visitor.subtitle}
            </p>

            {/* 7-Language Selector */}
            <fieldset>
              <legend className="text-sm font-semibold text-[#162A44] mb-2.5">
                {t.onboarding.chooseLanguage}
              </legend>
              <div className="flex flex-wrap justify-center gap-2">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = opt.code === language;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => handleLanguageSelect(opt.code)}
                      aria-pressed={selected}
                      className={`min-h-[42px] flex-1 basis-[44%] sm:basis-[30%] sm:max-w-[33%] inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2]'
                          : 'border-[#E4DBCB] bg-white text-[#1B2430] hover:border-[#C59B4D]'
                      }`}
                    >
                      <span className="text-base leading-none shrink-0" aria-hidden="true">
                        {opt.flag}
                      </span>
                      <span className="truncate">{opt.nativeName}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Visitor Highlights */}
            <ul className="rounded-2xl border border-[#E4DBCB] bg-white px-4 py-3.5 space-y-2 text-xs sm:text-sm text-[#4C5766]">
              {r.visitor.bullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B8863B]" aria-hidden="true" />
                  <span className="leading-relaxed">{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                data-testid="start-visitor-btn"
                onClick={handleVisitorStart}
                className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#162A44] px-6 py-3 text-base font-semibold text-[#FAF7F2] shadow-md shadow-[#162A44]/20 transition-colors hover:bg-[#1F395B] active:scale-[0.99] cursor-pointer"
              >
                <Compass className="h-5 w-5 text-[#E6CFA0]" aria-hidden="true" />
                <span>{r.visitor.startButton}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setRoleTab('guest')}
                className="w-full py-1 text-center text-xs font-medium text-[#9F7028] hover:text-[#162A44] underline underline-offset-2 cursor-pointer"
              >
                {r.visitor.guestSwitchHint}
              </button>
            </div>
          </div>
        ) : roleTab === 'guest' ? (
          <form onSubmit={handleGuestSubmit} noValidate className="p-5 sm:p-6 space-y-5">
            <p className="text-sm leading-relaxed text-[#4C5766]">
              {t.onboarding.subtitle}
            </p>

            {/* Remembered Stay Banner — appears after accidental Sign-Out so guest doesn't have to retype */}
            {showRememberedBanner && (
              <div
                role="status"
                data-testid="remembered-guest-banner"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border border-[#C59B4D]/60 bg-[#FBF4E4] px-4 py-3 text-xs sm:text-sm text-[#162A44]"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9F7028]" aria-hidden="true" />
                  <span className="font-medium leading-relaxed">{r.guest.rememberedBanner}</span>
                </div>
                <button
                  type="button"
                  data-testid="clear-remembered-guest-btn"
                  onClick={handleClearRemembered}
                  className="self-end sm:self-center shrink-0 inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D8CEBC] bg-white px-2.5 text-xs font-semibold text-[#4C5766] hover:border-[#162A44] hover:text-[#162A44] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{r.guest.clearRememberedButton}</span>
                </button>
              </div>
            )}

            {/* 7-Language Selector */}
            <fieldset>
              <legend className="text-sm font-semibold text-[#162A44] mb-2.5">
                {t.onboarding.chooseLanguage}
              </legend>
              <div className="flex flex-wrap justify-center gap-2">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = opt.code === language;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => handleLanguageSelect(opt.code)}
                      aria-pressed={selected}
                      className={`min-h-[42px] flex-1 basis-[44%] sm:basis-[30%] sm:max-w-[33%] inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2]'
                          : 'border-[#E4DBCB] bg-white text-[#1B2430] hover:border-[#C59B4D]'
                      }`}
                    >
                      <span className="text-base leading-none shrink-0" aria-hidden="true">
                        {opt.flag}
                      </span>
                      <span className="truncate">{opt.nativeName}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Mandatory Guest Reservation Fields */}
            <div className="space-y-3.5">
              {/* Full Name on Reservation */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="guest-name-input"
                    className="text-sm font-semibold text-[#162A44]"
                  >
                    {a.auth.nameLabel}
                  </label>
                  <span className="text-[11px] font-semibold text-[#B91C1C]">
                    * {a.auth.requiredBadge}
                  </span>
                </div>
                <input
                  id="guest-name-input"
                  data-testid="guest-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder={a.auth.namePlaceholder}
                  maxLength={60}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'guest-name-error' : undefined}
                  className={`w-full min-h-[46px] rounded-xl border bg-white px-4 text-base text-[#1B2430] placeholder:text-[#8A94A3] focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                      : 'border-[#D8CEBC] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                  }`}
                />
                {errors.name && (
                  <p
                    id="guest-name-error"
                    data-testid="guest-name-error"
                    role="alert"
                    className="mt-1 flex items-center gap-1 text-xs font-medium text-[#DC2626]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{a.auth.errors[errors.name]}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                {/* Room Number (alphanumeric only) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="guest-room-input"
                      className="text-sm font-semibold text-[#162A44]"
                    >
                      {a.auth.roomLabel}
                    </label>
                    <span className="text-[11px] font-semibold text-[#B91C1C]">
                      * {a.auth.requiredBadge}
                    </span>
                  </div>
                  <input
                    id="guest-room-input"
                    data-testid="guest-room-input"
                    type="text"
                    inputMode="numeric"
                    value={room}
                    onChange={(e) => {
                      setRoom(e.target.value);
                      if (errors.room) setErrors((prev) => ({ ...prev, room: undefined }));
                    }}
                    placeholder={a.auth.roomPlaceholder}
                    maxLength={4}
                    aria-invalid={Boolean(errors.room)}
                    aria-describedby={errors.room ? 'guest-room-error' : undefined}
                    className={`w-full min-h-[46px] rounded-xl border bg-white px-4 text-base tabular-nums text-[#1B2430] placeholder:text-[#8A94A3] focus:outline-none focus:ring-2 ${
                      errors.room
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                        : 'border-[#D8CEBC] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                    }`}
                  />
                  {errors.room && (
                    <p
                      id="guest-room-error"
                      data-testid="guest-room-error"
                      role="alert"
                      className="mt-1 flex items-center gap-1 text-xs font-medium text-[#DC2626]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{a.auth.errors[errors.room]}</span>
                    </p>
                  )}
                </div>

                {/* Check-out Date Picker (cannot select past dates in Taiwan time) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="guest-checkout-input"
                      className="text-sm font-semibold text-[#162A44] inline-flex items-center gap-1"
                    >
                      <CalendarDays className="h-3.5 w-3.5 text-[#9F7028]" aria-hidden="true" />
                      <span>{a.auth.checkOutLabel}</span>
                    </label>
                    <span className="text-[11px] font-semibold text-[#B91C1C]">
                      * {a.auth.requiredBadge}
                    </span>
                  </div>
                  <input
                    id="guest-checkout-input"
                    data-testid="guest-checkout-input"
                    type="date"
                    min={todayTaipei}
                    value={checkOutDate}
                    onChange={(e) => {
                      setCheckOutDate(e.target.value);
                      if (errors.checkOutDate) {
                        setErrors((prev) => ({ ...prev, checkOutDate: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.checkOutDate)}
                    aria-describedby={
                      errors.checkOutDate ? 'guest-checkout-error' : 'guest-checkout-helper'
                    }
                    className={`w-full min-h-[46px] rounded-xl border bg-white px-3.5 text-base tabular-nums text-[#1B2430] focus:outline-none focus:ring-2 ${
                      errors.checkOutDate
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                        : 'border-[#D8CEBC] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                    }`}
                  />
                  {errors.checkOutDate ? (
                    <p
                      id="guest-checkout-error"
                      data-testid="guest-checkout-error"
                      role="alert"
                      className="mt-1 flex items-center gap-1 text-xs font-medium text-[#DC2626]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{a.auth.errors[errors.checkOutDate]}</span>
                    </p>
                  ) : (
                    <p id="guest-checkout-helper" className="mt-1 text-[11px] leading-snug text-[#667180]">
                      {a.auth.checkOutHelper}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex gap-2.5">
                {isEditing && onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="min-h-[50px] rounded-xl border border-[#D8CEBC] bg-white px-5 text-sm font-semibold text-[#4C5766] hover:border-[#162A44] cursor-pointer"
                  >
                    {a.auth.cancelEdit}
                  </button>
                )}
                <button
                  type="submit"
                  data-testid="start-exploring-btn"
                  className="flex-1 min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#162A44] px-6 py-3 text-base font-semibold text-[#FAF7F2] shadow-md shadow-[#162A44]/20 transition-colors hover:bg-[#1F395B] active:scale-[0.99] cursor-pointer"
                >
                  <Compass className="h-5 w-5 text-[#E6CFA0]" aria-hidden="true" />
                  <span>
                    {showRememberedBanner ? r.guest.quickResumeButton : t.onboarding.startButton}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="text-center text-xs text-[#667180]">
                {a.auth.privacyAutoClearNote}
              </p>
            </div>
          </form>
        ) : (
          /* Staff Login Tab */
          <div className="p-5 sm:p-6 space-y-4">
            {/* Compact language picker so staff can also switch UI language before signing in */}
            <div className="flex flex-wrap gap-1.5 justify-center">
              {LANGUAGE_OPTIONS.map((opt) => {
                const selected = opt.code === language;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => handleLanguageSelect(opt.code)}
                    className={`min-h-[32px] rounded-lg border px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2]'
                        : 'border-[#E4DBCB] bg-white text-[#4C5766] hover:border-[#C59B4D]'
                    }`}
                  >
                    {opt.flag} {opt.shortLabel}
                  </button>
                );
              })}
            </div>

            <p className="text-sm leading-relaxed text-[#4C5766]">
              {a.auth.staffTabSubtitle}
            </p>

            {/* Primary Google Cloud Admin Login */}
            <div className="space-y-2">
              <button
                type="button"
                disabled={authBusy}
                onClick={onStaffGoogleLogin}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#C59B4D] px-4 text-sm font-semibold text-[#0F1D30] hover:bg-[#D5AD61] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Cloud className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{s.sync.staffGoogleButton}</span>
              </button>
              <p className="text-[11px] leading-snug text-[#667180] text-center">
                {s.sync.staffGoogleHint}
              </p>
              {authErrorMessage && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#F3C5AA] bg-[#FFF4ED] px-3 py-2 text-xs font-medium text-[#9A3412]"
                >
                  {authErrorMessage}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E4DBCB]" />
              <span className="text-[11px] font-medium text-[#667180] whitespace-nowrap">
                {s.sync.staffOrDivider}
              </span>
              <div className="h-px flex-1 bg-[#E4DBCB]" />
            </div>

            {/* Local Demo Account Fallback */}
            <form onSubmit={handleStaffLocalSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="login-staff-username"
                  className="block text-xs font-semibold text-[#162A44] mb-1"
                >
                  {u.staff.usernameLabel}
                </label>
                <input
                  id="login-staff-username"
                  data-testid="staff-username-input"
                  type="text"
                  autoComplete="username"
                  value={staffUser}
                  onChange={(e) => {
                    setStaffUser(e.target.value);
                    setStaffLocalError(false);
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#D8CEBC] bg-white px-3.5 text-base sm:text-sm text-[#1B2430] focus:border-[#162A44] focus:outline-none focus:ring-2 focus:ring-[#C59B4D]/35"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="login-staff-password"
                  className="block text-xs font-semibold text-[#162A44] mb-1"
                >
                  {u.staff.passwordLabel}
                </label>
                <input
                  id="login-staff-password"
                  data-testid="staff-password-input"
                  type="password"
                  autoComplete="current-password"
                  value={staffPass}
                  onChange={(e) => {
                    setStaffPass(e.target.value);
                    setStaffLocalError(false);
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#D8CEBC] bg-white px-3.5 text-base sm:text-sm text-[#1B2430] focus:border-[#162A44] focus:outline-none focus:ring-2 focus:ring-[#C59B4D]/35"
                  required
                />
              </div>

              {staffLocalError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#F3C5AA] bg-[#FFF4ED] px-3 py-2 text-xs font-medium text-[#9A3412]"
                >
                  {u.staff.loginError}
                </p>
              )}

              <p className="rounded-xl border border-[#E4DBCB] bg-[#F3EDE2] px-3 py-2 text-xs text-[#4C5766]">
                {u.staff.demoHint}
              </p>

              <button
                type="submit"
                data-testid="staff-login-submit"
                className="w-full min-h-[46px] rounded-xl bg-[#162A44] px-4 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
              >
                {u.staff.loginButton}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
