import { memo, useMemo, useState } from 'react';
import {
  Banknote,
  Building2,
  Car,
  Clock,
  ExternalLink,
  Landmark,
  MapPin,
  Mountain,
  Pill,
  ShoppingBag,
  Store,
  TrainFront,
  Utensils,
  WashingMachine,
  Sparkles,
} from 'lucide-react';
import type { HotelPlace, LocaleCode } from '../types/guide';
import type { UIStrings } from '../data/translations';
import { buildGoogleMapsUrl } from '../utils/guideUtils';

interface PlaceCardProps {
  place: HotelPlace;
  locale: LocaleCode;
  t: UIStrings;
  index: number;
}

function PlateIcon({ icon }: { icon: HotelPlace['plateIcon'] }) {
  const cls = 'h-6 w-6 text-[#E6CFA0]';
  switch (icon) {
    case 'noodles':
    case 'burger':
    case 'bag':
      return <Utensils className={cls} aria-hidden="true" />;
    case 'temple':
    case 'landmark':
      return <Landmark className={cls} aria-hidden="true" />;
    case 'shopping':
      return <ShoppingBag className={cls} aria-hidden="true" />;
    case 'store':
      return <Store className={cls} aria-hidden="true" />;
    case 'pharmacy':
      return <Pill className={cls} aria-hidden="true" />;
    case 'laundry':
      return <WashingMachine className={cls} aria-hidden="true" />;
    case 'parking':
      return <Car className={cls} aria-hidden="true" />;
    case 'exchange':
      return <Banknote className={cls} aria-hidden="true" />;
    case 'mountain':
      return <Mountain className={cls} aria-hidden="true" />;
    case 'nightmarket':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'transit':
      return <TrainFront className={cls} aria-hidden="true" />;
    default:
      return <Building2 className={cls} aria-hidden="true" />;
  }
}

interface PlateTheme {
  bg: string;
  iconBox: string;
  ring: string;
  accent: string;
}

function getEditorialPlateTheme(place: HotelPlace): PlateTheme {
  if (place.category === 'food') {
    switch (place.foodSubcategory) {
      case 'local-snacks':
        return {
          bg: 'bg-gradient-to-br from-[#4A2518] via-[#2F1812] to-[#1D1210]',
          iconBox: 'bg-[#6B3722]/70 border-[#E6CFA0]/40',
          ring: 'border-[#E6CFA0]/20',
          accent: 'text-[#F3D9A4]',
        };
      case 'hotpot-dining':
        return {
          bg: 'bg-gradient-to-br from-[#521A1D] via-[#341216] to-[#1E0E12]',
          iconBox: 'bg-[#74262A]/70 border-[#F2C79B]/40',
          ring: 'border-[#F2C79B]/20',
          accent: 'text-[#F6D3AE]',
        };
      case 'cafe-dessert':
        return {
          bg: 'bg-gradient-to-br from-[#3D2B1F] via-[#291D16] to-[#1A130F]',
          iconBox: 'bg-[#5B412E]/70 border-[#E6CFA0]/40',
          ring: 'border-[#E6CFA0]/20',
          accent: 'text-[#EED7A9]',
        };
      case 'fast-late':
        return {
          bg: 'bg-gradient-to-br from-[#1D2D4C] via-[#15223B] to-[#0E1728]',
          iconBox: 'bg-[#2A426E]/70 border-[#E6CFA0]/40',
          ring: 'border-[#E6CFA0]/20',
          accent: 'text-[#E6CFA0]',
        };
    }
  }

  if (place.category === 'attractions' || place.category === 'must-visit') {
    switch (place.plateIcon) {
      case 'temple':
        return {
          bg: 'bg-gradient-to-br from-[#4A1C21] via-[#2E1318] to-[#1B0E12]',
          iconBox: 'bg-[#6D2A31]/70 border-[#E6CFA0]/40',
          ring: 'border-[#E6CFA0]/25',
          accent: 'text-[#F3D9A4]',
        };
      case 'mountain':
        return {
          bg: 'bg-gradient-to-br from-[#183834] via-[#132928] to-[#0E1D1E]',
          iconBox: 'bg-[#24524C]/70 border-[#CFE7DA]/35',
          ring: 'border-[#CFE7DA]/20',
          accent: 'text-[#D7ECDF]',
        };
      case 'nightmarket':
        return {
          bg: 'bg-gradient-to-br from-[#3B1B30] via-[#271525] to-[#160F1C]',
          iconBox: 'bg-[#592948]/70 border-[#F4C98C]/40',
          ring: 'border-[#F4C98C]/20',
          accent: 'text-[#F7D7A7]',
        };
      case 'shopping':
        return {
          bg: 'bg-gradient-to-br from-[#1D314F] via-[#16253E] to-[#0F192B]',
          iconBox: 'bg-[#2B4873]/70 border-[#E6CFA0]/40',
          ring: 'border-[#E6CFA0]/20',
          accent: 'text-[#E6CFA0]',
        };
      default:
        return {
          bg: 'bg-gradient-to-br from-[#2B2639] via-[#1D1C2E] to-[#131423]',
          iconBox: 'bg-[#403854]/70 border-[#E6CFA0]/40',
          ring: 'border-[#E6CFA0]/20',
          accent: 'text-[#E6CFA0]',
        };
    }
  }

  return {
    bg: 'bg-gradient-to-br from-[#1A304D] via-[#162A44] to-[#101F33]',
    iconBox: 'bg-[#1F395B] border-[#C59B4D]/35',
    ring: 'border-[#C59B4D]/20',
    accent: 'text-[#E6CFA0]',
  };
}

export const PlaceCard = memo(function PlaceCard({ place, locale, t, index }: PlaceCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(place.imageUrl) && !imgFailed;
  const mapsUrl = useMemo(() => buildGoogleMapsUrl(place.mapsQuery), [place.mapsQuery]);
  const categoryLabel = t.categories[place.category];
  const theme = useMemo(() => getEditorialPlateTheme(place), [place]);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4DBCB] bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C59B4D]/70 shadow-sm shadow-[#162A44]/[0.03]">
      {/* Visual header: Consistent height across photo and editorial plate cards */}
      {showPhoto ? (
        <div className="relative h-48 w-full overflow-hidden bg-[#162A44]">
          <img
            src={place.imageUrl}
            alt={place.name[locale]}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover scale-[1.04] transition-transform duration-500 group-hover:scale-[1.09]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1D30]/85 via-[#0F1D30]/15 to-transparent" />
          <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-2 text-xs font-semibold text-[#FAF7F2]">
            <span className="tracking-wide truncate drop-shadow-xs">{categoryLabel}</span>
            <span className="tabular-nums text-[#F3D9A4] shrink-0 drop-shadow-xs">
              {place.distanceLabel}
            </span>
          </div>
        </div>
      ) : (
        <div
          className={`relative flex h-44 flex-col justify-between overflow-hidden px-5 py-4 text-[#FAF7F2] ${theme.bg}`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -right-7 -bottom-9 h-36 w-36 rounded-full border ${theme.ring}`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -right-2 -bottom-4 h-24 w-24 rounded-full border ${theme.ring}`}
          />
          <div className="flex items-start justify-between">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${theme.iconBox}`}
            >
              <PlateIcon icon={place.plateIcon} />
            </div>
            <span className="font-serif text-3xl font-medium leading-none tabular-nums text-[#E6CFA0]/65">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>

          <div className="space-y-1">
            {place.highlights[0] && (
              <p className="text-[11px] font-medium text-white/75 truncate">
                {place.highlights[0][locale]}
              </p>
            )}
            <div className="flex items-center justify-between gap-2 text-xs font-medium">
              <span className={`tracking-wide truncate ${theme.accent}`}>
                {categoryLabel}
              </span>
              <span className="tabular-nums text-[#D5DFEA] shrink-0">
                {place.distanceLabel}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Quiet unboxed metadata line (Zero-Pill Discipline) */}
        <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#9F7028]">
          <span>{place.travelTime[locale]}</span>
          <span aria-hidden="true" className="text-[#C59B4D]">
            ·
          </span>
          <span className="tabular-nums text-[#667180]">
            {place.distanceLabel}
          </span>
        </div>

        <h3 className="font-serif text-xl font-semibold leading-snug text-[#162A44]">
          {place.name[locale]}
        </h3>

        {/* Subtle highlights rendered as unboxed typographic notes */}
        {place.highlights.length > 0 && (
          <p className="mt-1.5 text-xs font-medium text-[#667180]">
            {place.highlights.map((h) => h[locale]).join('  ·  ')}
          </p>
        )}

        {/* Opening hours (general reference + verify reminder) */}
        <div className="mt-4 flex items-start gap-2 text-sm text-[#4C5766]">
          <Clock
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B8863B]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div>
              <span className="font-medium text-[#1B2430]">{t.card.hoursLabel}: </span>
              <span className="tabular-nums">{place.hours[locale]}</span>
            </div>
            <p className="mt-0.5 text-[11px] leading-snug text-[#7B6D57]">
              {t.card.hoursDisclaimer}
            </p>
          </div>
        </div>

        {/* Transit instructions (Taipei Must-Visit spots) */}
        {place.transit && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#E4DBCB] bg-[#F5F0E6] px-3.5 py-2.5 text-sm leading-relaxed text-[#162A44]">
            <TrainFront
              className="mt-0.5 h-4 w-4 shrink-0 text-[#162A44]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <span className="font-semibold">{t.card.transitLabel}: </span>
              <span className="text-[#2B3748]">{place.transit[locale]}</span>
            </div>
          </div>
        )}

        {/* Local Tips */}
        <div className="mt-3 flex-1 rounded-xl bg-[#FAF7F2] px-3.5 py-3 text-sm leading-relaxed text-[#4C5766]">
          <p className="text-xs font-semibold text-[#9F7028] mb-1">
            {t.card.tipLabel}
          </p>
          <p>{place.tip[locale]}</p>
        </div>

        {/* Prominent External Google Maps / Live Status button */}
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`maps-btn-${place.id}`}
          className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#C59B4D]/70 bg-[#162A44] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2] shadow-sm transition-colors duration-150 hover:bg-[#1F395B] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8863B]"
        >
          <MapPin className="h-4 w-4 text-[#E6CFA0] shrink-0" aria-hidden="true" />
          <span className="truncate">{t.card.navigateButton}</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#E6CFA0] opacity-90 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
});
