import {
  Clock,
  Compass,
  Info,
  Landmark,
  MapPin,
  Mountain,
  Palette,
  Sunset,
  TrainFront,
} from 'lucide-react';
import type { OneDayTour, ToursUIStrings } from '../data/oneDayTours';
import type { LocaleCode } from '../types/guide';

interface OneDayToursSectionProps {
  tours: OneDayTour[];
  locale: LocaleCode;
  ui: ToursUIStrings;
}

function renderTourIcon(icon: OneDayTour['icon']) {
  const cls = 'h-5 w-5';
  switch (icon) {
    case 'city':
      return <Compass className={cls} aria-hidden="true" />;
    case 'mountain':
      return <Mountain className={cls} aria-hidden="true" />;
    case 'sunset':
      return <Sunset className={cls} aria-hidden="true" />;
    case 'temple':
      return <Landmark className={cls} aria-hidden="true" />;
    case 'art':
      return <Palette className={cls} aria-hidden="true" />;
  }
}

export function OneDayToursSection({
  tours,
  locale,
  ui,
}: OneDayToursSectionProps) {
  return (
    <div className="space-y-6" data-testid="tours-section">
      {/* Section Header */}
      <div className="rounded-3xl border border-[#E4DBCB] bg-[#162A44] px-6 py-6 sm:px-8 text-[#FAF7F2]">
        <p className="text-xs font-semibold tracking-widest text-[#E6CFA0] uppercase">
          {ui.eyebrow}
        </p>
        <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold">
          {ui.title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#D5DFEA]">
          {ui.subtitle}
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#E6CFA0]">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{ui.startPointLabel}</span>
        </p>
      </div>

      {/* Prominent Friendly Disclaimer Box (Top of Tab) */}
      <div
        role="note"
        data-testid="tours-top-disclaimer"
        className="flex items-start gap-3 rounded-2xl border border-[#C59B4D]/60 bg-[#FDF6E7] px-4 py-3.5 sm:px-5 sm:py-4 text-sm text-[#4A3B22]"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#9F7028]" aria-hidden="true" />
        <div className="leading-relaxed">
          <span className="font-semibold text-[#162A44]">{ui.disclaimerTitle}：</span>
          <span>{ui.disclaimerBody}</span>
        </div>
      </div>

      {/* Tour Route Cards */}
      <div className="grid grid-cols-1 gap-6" data-testid="tours-grid">
        {tours.map((tour, idx) => (
          <article
            key={tour.id}
            data-testid={`tour-card-${tour.id}`}
            className="overflow-hidden rounded-3xl border border-[#E4DBCB] bg-white shadow-xs"
          >
            {tour.imageUrl && (
              <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-[#162A44]">
                <img
                  src={tour.imageUrl}
                  alt={tour.title[locale]}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1D30]/80 via-[#0F1D30]/20 to-transparent" />
                <div className="absolute bottom-3.5 left-5 right-5 flex items-center justify-between gap-2 text-xs font-semibold text-[#FAF7F2]">
                  <span className="text-[#F3D9A4] tabular-nums drop-shadow-xs">
                    0{idx + 1} · {tour.areaBadge[locale]}
                  </span>
                  <span className="rounded-md bg-[#162A44]/80 border border-[#E6CFA0]/30 px-2.5 py-0.5 text-[11px] text-[#FAF7F2]">
                    {tour.totalDuration[locale]}
                  </span>
                </div>
              </div>
            )}

            {/* Card Header */}
            <div className="border-b border-[#EFE8DC] bg-[#FDFBF7] px-5 py-5 sm:px-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#162A44] text-[#E6CFA0]">
                    {renderTourIcon(tour.icon)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#9F7028] tabular-nums">
                      0{idx + 1} · {tour.areaBadge[locale]}
                    </p>
                    <h3 className="mt-0.5 font-serif text-xl sm:text-2xl font-semibold text-[#162A44] leading-snug">
                      {tour.title[locale]}
                    </h3>
                    <p className="mt-1 text-sm text-[#4C5766] leading-relaxed">
                      {tour.subtitle[locale]}
                    </p>
                  </div>
                </div>
              </div>

              {/* Meta Row */}
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#4C5766]">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DBCB] bg-white px-2.5 py-1.5 font-medium">
                  <Clock className="h-3.5 w-3.5 text-[#9F7028]" aria-hidden="true" />
                  <span>{tour.totalDuration[locale]}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DBCB] bg-white px-2.5 py-1.5 font-medium">
                  <TrainFront className="h-3.5 w-3.5 text-[#162A44]" aria-hidden="true" />
                  <span>{tour.transitOverview[locale]}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DBCB] bg-white px-2.5 py-1.5 font-medium">
                  <span className="text-[#9F7028] font-semibold">{ui.bestForLabel}:</span>
                  <span>{tour.bestFor[locale]}</span>
                </span>
              </div>
            </div>

            {/* Timeline Stops */}
            <div className="px-5 py-5 sm:px-6 space-y-4">
              <ol className="relative space-y-5 border-l-2 border-[#E4DBCB] pl-5 sm:pl-6 ml-2">
                {tour.stops.map((stop) => (
                  <li key={`${tour.id}-${stop.period}`} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[27px] sm:-left-[31px] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#C59B4D] ring-2 ring-[#162A44]/20"
                    />
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span className="rounded-md bg-[#162A44] px-2 py-0.5 text-[#E6CFA0] tabular-nums">
                        {stop.timeLabel} · {ui.periodLabels[stop.period]}
                      </span>
                      <span className="rounded-md bg-[#F2ECE1] px-2 py-0.5 text-[#667180]">
                        {ui.durationLabel}: {stop.durationHint[locale]}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-base font-semibold text-[#162A44] leading-snug">
                      {stop.stopName[locale]}
                    </h4>
                    <p className="mt-1 text-xs sm:text-sm font-medium text-[#9F7028] flex items-start gap-1.5">
                      <TrainFront className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {ui.transitLabel}: {stop.transit[locale]}
                      </span>
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#4C5766]">
                      {stop.description[locale]}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Per-Card Bottom Disclaimer */}
            <div className="flex items-start gap-2.5 border-t border-[#EFE8DC] bg-[#FAF7F2] px-5 py-3 text-xs leading-relaxed text-[#5C4B2D]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9F7028]" aria-hidden="true" />
              <span>
                <strong className="text-[#162A44]">{ui.disclaimerTitle}: </strong>
                {ui.disclaimerBody}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
