import {
  ArrowLeftRight,
  BellRing,
  CarFront,
  CalendarClock,
  Coffee,
  Compass,
  ExternalLink,
  Inbox,
  Info,
  Languages,
  LogOut,
  MapPin,
  MessageSquare,
  PhoneCall,
  UserPen,
  UserRound,
  X,
} from 'lucide-react';
import type { AuthInboxStrings } from '../data/authInboxStrings';
import { HOTEL_CONFIG } from '../data/config';
import type { HotelToolsStrings } from '../data/hotelTools';
import { ROLE_WELCOME_STRINGS } from '../data/roleWelcomeStrings';
import type { UIStrings } from '../data/translations';
import type { UpgradeUIStrings } from '../data/upgradeStrings';
import type { GuestProfile } from '../types/guide';
import { formatCheckOutShort, formatExpiresTaipei } from '../utils/checkoutUtils';
import { buildGoogleMapsUrl } from '../utils/guideUtils';

interface MenuDrawerProps {
  open: boolean;
  profile: GuestProfile;
  guestDisplayName: string;
  staffAuthed: boolean;
  pendingCount: number;
  t: UIStrings;
  u: UpgradeUIStrings;
  a: AuthInboxStrings;
  toolsUi: HotelToolsStrings;
  onClose: () => void;
  onEditProfile: () => void;
  onSwitchToGuest: () => void;
  onSignOutSwitch: () => void;
  onOpenStaffInbox: () => void;
  onOpenChat: () => void;
  onOpenTipJar: () => void;
  onOpenDriverCard: () => void;
  onOpenPointShow: () => void;
  onOpenShowDesk: () => void;
  onOpenHotelInfo: () => void;
  onOpenCurrency: () => void;
}

export function MenuDrawer({
  open,
  profile,
  guestDisplayName,
  staffAuthed,
  pendingCount,
  t,
  u,
  a,
  toolsUi,
  onClose,
  onEditProfile,
  onSwitchToGuest,
  onSignOutSwitch,
  onOpenStaffInbox,
  onOpenChat,
  onOpenTipJar,
  onOpenDriverCard,
  onOpenPointShow,
  onOpenShowDesk,
  onOpenHotelInfo,
  onOpenCurrency,
}: MenuDrawerProps) {
  if (!open) return null;

  const isVisitor = profile.role === 'visitor';
  const r = ROLE_WELCOME_STRINGS[profile.language];
  const hotelMapsUrl = buildGoogleMapsUrl(HOTEL_CONFIG.mapsQuery);
  const checkOutShort = formatCheckOutShort(profile.checkOutDate);
  const expiresFormatted = formatExpiresTaipei(profile.expiresAt);

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={t.menu.title}>
      <button
        type="button"
        onClick={onClose}
        aria-label={t.closeLabel}
        className="fixed inset-0 bg-[#0F1D30]/60 backdrop-blur-[2px] cursor-pointer"
      />

      <aside className="relative z-10 flex h-full w-80 max-w-[86vw] flex-col bg-[#FAF7F2] shadow-2xl border-r border-[#E4DBCB]">
        {/* Header */}
        <div className="flex items-center justify-between bg-[#162A44] px-5 py-4 text-[#FAF7F2]">
          <div>
            <p className="font-serif text-lg font-semibold leading-tight">
              {HOTEL_CONFIG.brandTitle}
            </p>
            <p className="text-xs text-[#E6CFA0] mt-0.5">{t.guideSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Identity Card: Visitor Mode vs In-House Guest Stay */}
          {isVisitor ? (
            <div className="rounded-2xl border border-[#E4DBCB] bg-white p-4 space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B4D]/50 bg-[#FBF4E4] px-2.5 py-0.5 text-xs font-semibold text-[#9F7028]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{r.visitor.menuBadge}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#4C5766]">
                {r.visitor.menuDescription}
              </p>
              <div className="space-y-2 pt-0.5">
                <button
                  type="button"
                  data-testid="menu-switch-to-guest"
                  onClick={() => {
                    onClose();
                    onSwitchToGuest();
                  }}
                  className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#162A44] px-3 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
                >
                  <UserRound className="h-3.5 w-3.5 text-[#E6CFA0]" aria-hidden="true" />
                  <span>{r.visitor.menuGuestLoginButton}</span>
                </button>
                <button
                  type="button"
                  data-testid="menu-signout-switch"
                  onClick={() => {
                    onClose();
                    onSignOutSwitch();
                  }}
                  className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8CEBC] bg-white px-3 text-xs font-semibold text-[#4C5766] hover:border-[#162A44] hover:text-[#162A44] transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="truncate">{a.menu.signOutSwitch}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E4DBCB] bg-white p-4 space-y-2.5">
              <p className="text-xs font-medium text-[#667180]">{a.menu.stayLabel}</p>
              <p className="font-serif text-xl font-semibold text-[#162A44] truncate">
                {profile.name || guestDisplayName}
              </p>

              {(profile.room || checkOutShort) && (
                <div className="space-y-1 rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs text-[#4C5766]">
                  {profile.room && (
                    <p className="flex items-center justify-between gap-2 tabular-nums">
                      <span>{a.menu.roomShort}</span>
                      <span className="font-semibold text-[#162A44]">#{profile.room}</span>
                    </p>
                  )}
                  {checkOutShort && (
                    <p className="flex items-center justify-between gap-2 tabular-nums">
                      <span>{a.menu.checkOutShort}</span>
                      <span className="font-semibold text-[#162A44]">{profile.checkOutDate}</span>
                    </p>
                  )}
                  {expiresFormatted && (
                    <p className="flex items-center justify-between gap-2 tabular-nums border-t border-[#E4DBCB] pt-1 text-[11px] text-[#667180]">
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="h-3 w-3 text-[#9F7028]" aria-hidden="true" />
                        {a.menu.autoClearShort}
                      </span>
                      <span className="font-medium text-[#9F7028]">{expiresFormatted}</span>
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditProfile();
                  }}
                  className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E4DBCB] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#162A44] hover:border-[#C59B4D] transition-colors cursor-pointer"
                >
                  <UserPen className="h-3.5 w-3.5 text-[#9F7028]" aria-hidden="true" />
                  <span>{t.menu.editProfile}</span>
                </button>

                <button
                  type="button"
                  data-testid="menu-signout-switch"
                  onClick={() => {
                    onClose();
                    onSignOutSwitch();
                  }}
                  className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8CEBC] bg-white px-3 text-xs font-semibold text-[#4C5766] hover:border-[#162A44] hover:text-[#162A44] transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="truncate">{a.menu.signOutSwitch}</span>
                </button>
              </div>
            </div>
          )}

          {/* Primary Actions */}
          <nav className="space-y-1.5" aria-label={t.menu.title}>
            {staffAuthed && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenStaffInbox();
                }}
                className="mb-2 flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl bg-[#162A44] px-4 py-2 text-left text-sm font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Inbox className="h-4 w-4 text-[#E6CFA0]" aria-hidden="true" />
                  <span>{a.menu.staffPortalActive}</span>
                </span>
                {pendingCount > 0 && (
                  <span className="rounded-full bg-[#C2410C] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    {pendingCount}
                  </span>
                )}
              </button>
            )}

            <p className="px-4 pb-1 text-[11px] font-semibold tracking-wider uppercase text-[#667180]">
              {u.tools.sectionLabel}
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDriverCard();
              }}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-sm font-semibold text-[#162A44] hover:bg-[#EFE8DC] transition-colors cursor-pointer"
            >
              <CarFront className="h-5 w-5 text-[#9F7028]" aria-hidden="true" />
              <span>{u.tools.driverButton}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPointShow();
              }}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-sm font-semibold text-[#162A44] hover:bg-[#EFE8DC] transition-colors cursor-pointer"
            >
              <Languages className="h-5 w-5 text-[#9F7028]" aria-hidden="true" />
              <span>{u.tools.pointShowButton}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenShowDesk();
              }}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-sm font-semibold text-[#162A44] hover:bg-[#EFE8DC] transition-colors cursor-pointer"
            >
              <BellRing className="h-5 w-5 text-[#9F7028]" aria-hidden="true" />
              <span>{toolsUi.deskButton}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenHotelInfo();
              }}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-sm font-semibold text-[#162A44] hover:bg-[#EFE8DC] transition-colors cursor-pointer"
            >
              <Info className="h-5 w-5 text-[#9F7028]" aria-hidden="true" />
              <span>{toolsUi.hotelInfoButton}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCurrency();
              }}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-sm font-semibold text-[#162A44] hover:bg-[#EFE8DC] transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="h-5 w-5 text-[#9F7028]" aria-hidden="true" />
              <span>{toolsUi.currencyButton}</span>
            </button>

            <div className="my-2 border-t border-[#E4DBCB]" />

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenChat();
              }}
              className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-[#162A44] hover:bg-[#EFE8DC] transition-colors cursor-pointer"
            >
              <MessageSquare className="h-5 w-5 text-[#162A44]" aria-hidden="true" />
              <span>{t.menu.frontDesk}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTipJar();
              }}
              className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-[#9F7028] hover:bg-[#F6EEDC] transition-colors cursor-pointer"
            >
              <Coffee className="h-5 w-5 text-[#B8863B]" aria-hidden="true" />
              <span>{t.menu.supportGuide}</span>
            </button>

            <a
              href={hotelMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-[#1B2430] hover:bg-[#EFE8DC] transition-colors"
            >
              <span className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-[#B8863B]" aria-hidden="true" />
                <span>{t.menu.openHotelMaps}</span>
              </span>
              <ExternalLink className="h-4 w-4 text-[#667180]" aria-hidden="true" />
            </a>
          </nav>

          {/* Address & Emergency Info */}
          <div className="border-t border-[#E4DBCB] pt-5 space-y-3 text-sm">
            <div>
              <p className="text-xs font-semibold text-[#667180]">
                {t.menu.hotelInfo}
              </p>
              <p className="mt-1 font-medium text-[#162A44]">
                {HOTEL_CONFIG.hotelNameZh} · {HOTEL_CONFIG.hotelNameEn}
              </p>
              <p className="mt-0.5 text-[#4C5766]">{t.footer.address}</p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl bg-[#FFF4ED] border border-[#F3C5AA] p-3 text-xs leading-relaxed text-[#9A3412]">
              <PhoneCall className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.menu.hotelPhoneNote}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
