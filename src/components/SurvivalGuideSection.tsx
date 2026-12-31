import {
  Banknote,
  Droplets,
  HeartHandshake,
  PhoneCall,
  PlugZap,
  ReceiptText,
  ShieldAlert,
  Store,
  TrainFront,
  Trash2,
  Umbrella,
  Users,
} from 'lucide-react';
import type { UpgradeUIStrings } from '../data/upgradeStrings';
import type { LocaleCode, SurvivalTip } from '../types/guide';

interface SurvivalGuideSectionProps {
  tips: SurvivalTip[];
  locale: LocaleCode;
  u: UpgradeUIStrings;
}

function renderTipIcon(icon: SurvivalTip['icon']) {
  const cls = 'h-5 w-5';
  switch (icon) {
    case 'cash':
      return <Banknote className={cls} aria-hidden="true" />;
    case 'train':
      return <TrainFront className={cls} aria-hidden="true" />;
    case 'trash':
      return <Trash2 className={cls} aria-hidden="true" />;
    case 'plug':
      return <PlugZap className={cls} aria-hidden="true" />;
    case 'phone':
      return <PhoneCall className={cls} aria-hidden="true" />;
    case 'queue':
      return <Users className={cls} aria-hidden="true" />;
    case 'store':
      return <Store className={cls} aria-hidden="true" />;
    case 'traffic':
      return <ShieldAlert className={cls} aria-hidden="true" />;
    case 'heart':
      return <HeartHandshake className={cls} aria-hidden="true" />;
    case 'receipt':
      return <ReceiptText className={cls} aria-hidden="true" />;
    case 'water':
      return <Droplets className={cls} aria-hidden="true" />;
    case 'umbrella':
      return <Umbrella className={cls} aria-hidden="true" />;
  }
}

export function SurvivalGuideSection({
  tips,
  locale,
  u,
}: SurvivalGuideSectionProps) {
  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="rounded-3xl border border-[#E4DBCB] bg-[#162A44] px-6 py-6 sm:px-8 text-[#FAF7F2]">
        <p className="text-xs font-semibold tracking-widest text-[#E6CFA0] uppercase">
          {u.survival.eyebrow}
        </p>
        <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold">
          {u.survival.title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#D5DFEA]">
          {u.survival.subtitle}
        </p>
      </div>

      {/* Survival Tip Cards */}
      <div
        data-testid="survival-grid"
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        {tips.map((tip, idx) => {
          const isEmergency = tip.icon === 'phone';
          const isFeaturedDetailed = Boolean(tip.structuredPoints?.length || tip.disclaimer);
          return (
            <article
              key={tip.id}
              data-testid={`survival-card-${tip.id}`}
              className={`flex flex-col rounded-2xl border bg-white p-5 sm:p-6 shadow-xs ${
                isEmergency || isFeaturedDetailed
                  ? 'md:col-span-2 border-[#C59B4D]'
                  : 'border-[#E4DBCB]'
              }`}
            >
              {tip.disclaimer && (
                <div
                  role="note"
                  data-testid={`survival-disclaimer-top-${tip.id}`}
                  className="mb-4 rounded-xl border border-[#E5C98E] bg-[#FFF8EB] px-4 py-3 text-xs sm:text-sm font-medium leading-relaxed text-[#7A5316]"
                >
                  {tip.disclaimer[locale]}
                </div>
              )}

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isEmergency
                        ? 'bg-[#C2410C] text-white'
                        : 'bg-[#162A44] text-[#E6CFA0]'
                    }`}
                  >
                    {renderTipIcon(tip.icon)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#9F7028] tabular-nums">
                      {String(idx + 1).padStart(2, '0')} · {tip.badge[locale]}
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#162A44] leading-snug">
                      {tip.title[locale]}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm sm:text-base font-medium leading-relaxed text-[#1B2430]">
                {tip.summary[locale]}
              </p>

              <p className="mt-2.5 text-sm leading-relaxed text-[#4C5766]">
                {tip.details[locale]}
              </p>

              {tip.structuredPoints && tip.structuredPoints.length > 0 && (
                <div
                  data-testid={`survival-points-${tip.id}`}
                  className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3.5"
                >
                  {tip.structuredPoints.map((point, pIdx) => (
                    <div
                      key={pIdx}
                      className="rounded-xl border border-[#E4DBCB] bg-[#FAF7F2] p-4"
                    >
                      <p className="text-xs font-bold tracking-wide text-[#9F7028]">
                        {String(pIdx + 1).padStart(2, '0')} · {point.label[locale]}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#1B2430]">
                        {point.text[locale]}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {tip.contacts && tip.contacts.length > 0 && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {tip.contacts.map((c) => (
                    <a
                      key={c.number}
                      href={`tel:${c.number}`}
                      className="flex min-h-[60px] items-center justify-between rounded-xl border border-[#F3C5AA] bg-[#FFF4ED] px-4 py-3 text-[#9A3412] hover:bg-[#FFE8D9] transition-colors"
                    >
                      <div>
                        <p className="text-xs font-medium">{c.label[locale]}</p>
                        <p className="text-xl font-bold tracking-tight tabular-nums">
                          {c.number}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#C2410C] px-2.5 py-1.5 text-xs font-semibold text-white">
                        <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                        {u.survival.callPrefix}
                      </span>
                    </a>
                  ))}
                </div>
              )}

              {tip.disclaimer && (
                <div
                  role="note"
                  data-testid={`survival-disclaimer-bottom-${tip.id}`}
                  className="mt-5 rounded-xl border border-[#E5C98E] bg-[#FFF8EB] px-4 py-3 text-xs sm:text-sm font-medium leading-relaxed text-[#7A5316]"
                >
                  {tip.disclaimer[locale]}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
