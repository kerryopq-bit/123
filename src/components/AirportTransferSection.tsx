import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  ExternalLink,
  Luggage,
  MessageSquare,
  PlaneTakeoff,
  TrainFront,
  UserRound,
  Users,
} from 'lucide-react';
import {
  AIRPORT_A1_MAPS_QUERY,
  AIRPORT_TRANSFER_STRINGS,
} from '../data/airportTransfer';
import { ROLE_WELCOME_STRINGS } from '../data/roleWelcomeStrings';
import type { GuestProfile, LocaleCode } from '../types/guide';
import { copyTextSafely } from '../utils/copyText';
import { buildGoogleMapsUrl } from '../utils/guideUtils';
import {
  buildAirportTransferMessages,
  buildCounterSummaryText,
  getTaiwanTodayDateString,
  validateAirportTransferForm,
  type AirportDestination,
  type AirportTransferErrors,
  type ParsedAirportTransfer,
} from '../utils/airportTransferUtils';

interface AirportTransferSectionProps {
  locale: LocaleCode;
  profile: GuestProfile;
  onSubmitTransfer: (payload: {
    parsed: ParsedAirportTransfer;
    guestMessage: string;
    zhHeaderMessage: string;
    zhNoteSource?: string;
  }) => void;
  onOpenChat: () => void;
  onSwitchToGuest?: () => void;
}

export function AirportTransferSection({
  locale,
  profile,
  onSubmitTransfer,
  onOpenChat,
  onSwitchToGuest,
}: AirportTransferSectionProps) {
  const s = AIRPORT_TRANSFER_STRINGS[locale];
  const r = ROLE_WELCOME_STRINGS[locale];
  const isVisitor = profile.role === 'visitor';
  const minDate = getTaiwanTodayDateString();

  const [departureDate, setDepartureDate] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [passengers, setPassengers] = useState('');
  const [luggageLarge, setLuggageLarge] = useState('');
  const [luggageMedium, setLuggageMedium] = useState('');
  const [luggageSmall, setLuggageSmall] = useState('');
  const [destination, setDestination] = useState<'' | AirportDestination>('');
  const [otherDestination, setOtherDestination] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<AirportTransferErrors>({});
  const [counterSummary, setCounterSummary] = useState<string | null>(null);
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function runValidation(): ParsedAirportTransfer | null {
    const res = validateAirportTransferForm(
      {
        departureDate,
        departureTime,
        passengers,
        luggageLarge,
        luggageMedium,
        luggageSmall,
        destination,
        otherDestination,
        note,
      },
      minDate
    );

    if (!res.valid || !res.parsed) {
      setErrors(res.errors);
      return null;
    }

    setErrors({});
    return res.parsed;
  }

  async function copySummary(text: string) {
    const ok = await copyTextSafely(text);
    if (!ok) return;
    setSummaryCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setSummaryCopied(false);
    }, 2500);
  }

  async function handleGenerateAndCopySummary() {
    const parsed = runValidation();
    if (!parsed) return;
    const summaryText = buildCounterSummaryText(parsed, {
      name: profile.name,
      room: profile.room,
    });
    setCounterSummary(summaryText);
    await copySummary(summaryText);
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = runValidation();
    if (!parsed) return;

    const { guestMessage, zhHeaderMessage } = buildAirportTransferMessages(
      parsed,
      s.messageLabels
    );
    const summaryText = buildCounterSummaryText(parsed, {
      name: profile.name,
      room: profile.room,
    });

    onSubmitTransfer({
      parsed,
      guestMessage,
      zhHeaderMessage,
      zhNoteSource: parsed.note || undefined,
    });

    setCounterSummary(summaryText);
    setSubmittedSummary(guestMessage);
  };

  const resetForm = () => {
    setSubmittedSummary(null);
    setCounterSummary(null);
    setSummaryCopied(false);
    setDepartureDate('');
    setDepartureTime('');
    setPassengers('');
    setLuggageLarge('');
    setLuggageMedium('');
    setLuggageSmall('');
    setDestination('');
    setOtherDestination('');
    setNote('');
    setErrors({});
  };

  return (
    <div data-testid="airport-transfer-section" className="space-y-6">
      {/* Section Header */}
      <div className="rounded-3xl border border-[#E4DBCB] bg-[#162A44] px-6 py-6 sm:px-8 text-[#FAF7F2]">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-[#E6CFA0] uppercase">
          <PlaneTakeoff className="h-4 w-4" aria-hidden="true" />
          {s.eyebrow}
        </p>
        <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold">
          {s.title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#D5DFEA]">
          {s.subtitle}
        </p>
      </div>

      {/* Upper Half: Taoyuan Airport MRT Reference */}
      <article
        data-testid="airport-mrt-card"
        className="rounded-2xl border border-[#E4DBCB] bg-white p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE8DC] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#162A44] text-[#E6CFA0]">
              <TrainFront className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#162A44]">
                {s.mrt.heading}
              </h3>
              <p className="text-xs sm:text-sm text-[#667180]">
                <span className="font-semibold text-[#9F7028]">{s.mrt.stationLabel}:</span>{' '}
                {s.mrt.stationValue}
              </p>
            </div>
          </div>

          <a
            href={buildGoogleMapsUrl(AIRPORT_A1_MAPS_QUERY)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#C59B4D] bg-[#FAF7F2] px-4 py-2 text-xs sm:text-sm font-semibold text-[#162A44] hover:bg-[#F2E9D8] transition-colors"
          >
            <span>{s.mrt.mapsCta}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#D8CEEC] bg-[#F7F4FC] p-4">
            <p className="text-sm font-bold text-[#4C1D95]">{s.mrt.expressTitle}</p>
            <p className="mt-1 text-base font-semibold text-[#162A44] tabular-nums">
              {s.mrt.expressTime}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4C5766]">
              {s.mrt.expressNote}
            </p>
          </div>
          <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
            <p className="text-sm font-bold text-[#1E3A8A]">{s.mrt.commuterTitle}</p>
            <p className="mt-1 text-base font-semibold text-[#162A44] tabular-nums">
              {s.mrt.commuterTime}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4C5766]">
              {s.mrt.commuterNote}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4DBCB] bg-[#FAF7F2] p-4 space-y-2">
          <p className="text-xs font-bold tracking-wide text-[#9F7028] uppercase">
            {s.mrt.lastTrainTitle}
          </p>
          <p className="text-sm leading-relaxed text-[#1B2430]">{s.mrt.lastTrainDesc}</p>
          <p className="text-sm leading-relaxed text-[#4C5766]">{s.mrt.transferTip}</p>
        </div>

        <p
          role="note"
          className="rounded-xl border border-[#E5C98E] bg-[#FFF8EB] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#7A5316]"
        >
          {s.mrt.disclaimer}
        </p>
      </article>

      {/* Lower Half: Airport Drop-off Guide & Booking Form */}
      <article
        data-testid="airport-booking-card"
        className="rounded-2xl border border-[#C59B4D] bg-white p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="border-b border-[#EFE8DC] pb-4">
          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#162A44]">
            {s.form.heading}
          </h3>
          <p className="mt-1 text-sm text-[#4C5766]">{s.form.subheading}</p>

          {/* Auto-filled guest stay chip */}
          <div className="mt-3 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E4DBCB] bg-[#FAF7F2] px-3.5 py-2 text-xs sm:text-sm text-[#162A44]">
            <span className="font-semibold text-[#9F7028]">{s.form.stayAutoFill}:</span>
            <span className="font-semibold">{profile.name || '—'}</span>
            <span>·</span>
            <span className="tabular-nums">Room {profile.room || '—'}</span>
            <span>·</span>
            <span className="tabular-nums">Out: {profile.checkOutDate || '—'}</span>
          </div>
        </div>

        {/* 3-Point Front Desk Drop-off Service Guide */}
        <div
          data-testid="airport-service-guide"
          className="rounded-2xl border border-[#E4DBCB] bg-[#FAF7F2] p-4 sm:p-5 space-y-2.5"
        >
          <p className="text-xs font-bold tracking-wide text-[#9F7028] uppercase">
            {s.form.guideTitle}
          </p>
          <ol className="space-y-2">
            {s.form.guideBullets.map((bullet, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-[#1B2430]"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#162A44] text-[11px] font-bold text-[#E6CFA0] tabular-nums">
                  {idx + 1}
                </span>
                <span>{bullet}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Prominent Reminders */}
        <div className="space-y-2.5">
          <div
            role="note"
            data-testid="airport-cash-reminder"
            className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm font-semibold text-[#166534] leading-relaxed"
          >
            {s.form.cashReminder}
          </div>

          <div
            role="alert"
            data-testid="airport-nocancel-reminder"
            className="rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] px-4 py-3 text-sm font-bold text-[#991B1B] leading-relaxed"
          >
            {s.form.noCancelReminder}
          </div>
        </div>

        {submittedSummary ? (
          <div
            data-testid="airport-submit-success"
            className="rounded-2xl border border-[#86EFAC] bg-[#F0FDF4] p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-[#15803D]" aria-hidden="true" />
              <div>
                <h4 className="font-serif text-xl font-semibold text-[#14532D]">
                  {s.form.submitSuccessTitle}
                </h4>
                <p className="mt-1 text-sm text-[#166534]">{s.form.submitSuccessBody}</p>
              </div>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl border border-[#BBF7D0] bg-white p-4 text-sm font-sans leading-relaxed text-[#1B2430]">
              {counterSummary ?? submittedSummary}
            </pre>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                data-testid="airport-open-chat"
                onClick={onOpenChat}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#162A44] px-5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                {s.form.openChatCta}
              </button>
              {counterSummary && (
                <button
                  type="button"
                  onClick={() => void copySummary(counterSummary)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#C59B4D] bg-white px-5 text-sm font-semibold text-[#162A44] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                >
                  {summaryCopied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>{s.form.copiedSummaryCta}</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="h-4 w-4 text-[#B8863B]" aria-hidden="true" />
                      <span>{s.form.copySummaryCta}</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#E4DBCB] bg-white px-5 text-sm font-semibold text-[#162A44] hover:border-[#C59B4D] transition-colors cursor-pointer"
              >
                {s.form.newRequestCta}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Departure Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="airport-date"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#162A44]"
                >
                  <Calendar className="h-4 w-4 text-[#B8863B]" aria-hidden="true" />
                  <span>{s.form.departureDateLabel}</span>
                  <span className="text-xs font-bold text-[#DC2626]">* {s.form.requiredBadge}</span>
                </label>
                <input
                  id="airport-date"
                  type="date"
                  min={minDate}
                  value={departureDate}
                  onChange={(e) => {
                    setDepartureDate(e.target.value);
                    if (errors.departureDate) setErrors((prev) => ({ ...prev, departureDate: undefined }));
                  }}
                  className={`mt-1.5 w-full min-h-[46px] rounded-xl border bg-white px-3.5 text-sm text-[#1B2430] focus:outline-none focus:ring-2 ${
                    errors.departureDate
                      ? 'border-[#DC2626] focus:ring-[#DC2626]/25'
                      : 'border-[#D9CFC0] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                  }`}
                />
                {errors.departureDate && (
                  <p data-testid="airport-err-date" className="mt-1 text-xs font-semibold text-[#DC2626]">
                    {errors.departureDate === 'required'
                      ? s.form.errors.departureDateRequired
                      : errors.departureDate === 'past'
                        ? s.form.errors.departureDatePast
                        : s.form.errors.departureDateInvalid}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="airport-time"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#162A44]"
                >
                  <Clock className="h-4 w-4 text-[#B8863B]" aria-hidden="true" />
                  <span>{s.form.departureTimeLabel}</span>
                  <span className="text-xs font-bold text-[#DC2626]">* {s.form.requiredBadge}</span>
                </label>
                <input
                  id="airport-time"
                  type="time"
                  value={departureTime}
                  onChange={(e) => {
                    setDepartureTime(e.target.value);
                    if (errors.departureTime) setErrors((prev) => ({ ...prev, departureTime: undefined }));
                  }}
                  className={`mt-1.5 w-full min-h-[46px] rounded-xl border bg-white px-3.5 text-sm text-[#1B2430] focus:outline-none focus:ring-2 ${
                    errors.departureTime
                      ? 'border-[#DC2626] focus:ring-[#DC2626]/25'
                      : 'border-[#D9CFC0] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                  }`}
                />
                {errors.departureTime && (
                  <p data-testid="airport-err-time" className="mt-1 text-xs font-semibold text-[#DC2626]">
                    {errors.departureTime === 'required'
                      ? s.form.errors.departureTimeRequired
                      : s.form.errors.departureTimeInvalid}
                  </p>
                )}
              </div>
            </div>

            {/* Passengers & Destination */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="airport-passengers"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#162A44]"
                >
                  <Users className="h-4 w-4 text-[#B8863B]" aria-hidden="true" />
                  <span>{s.form.passengersLabel}</span>
                  <span className="text-xs font-bold text-[#DC2626]">* {s.form.requiredBadge}</span>
                </label>
                <input
                  id="airport-passengers"
                  type="number"
                  min={1}
                  max={20}
                  inputMode="numeric"
                  placeholder={s.form.passengersPlaceholder}
                  value={passengers}
                  onChange={(e) => {
                    setPassengers(e.target.value);
                    if (errors.passengers) setErrors((prev) => ({ ...prev, passengers: undefined }));
                  }}
                  className={`mt-1.5 w-full min-h-[46px] rounded-xl border bg-white px-3.5 text-sm text-[#1B2430] tabular-nums focus:outline-none focus:ring-2 ${
                    errors.passengers
                      ? 'border-[#DC2626] focus:ring-[#DC2626]/25'
                      : 'border-[#D9CFC0] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                  }`}
                />
                {errors.passengers && (
                  <p data-testid="airport-err-passengers" className="mt-1 text-xs font-semibold text-[#DC2626]">
                    {errors.passengers === 'required'
                      ? s.form.errors.passengersRequired
                      : s.form.errors.passengersInvalid}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="airport-destination"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#162A44]"
                >
                  <PlaneTakeoff className="h-4 w-4 text-[#B8863B]" aria-hidden="true" />
                  <span>{s.form.destinationLabel}</span>
                  <span className="text-xs font-bold text-[#DC2626]">* {s.form.requiredBadge}</span>
                </label>
                <select
                  id="airport-destination"
                  value={destination}
                  onChange={(e) => {
                    const val = e.target.value as '' | AirportDestination;
                    setDestination(val);
                    if (errors.destination || errors.otherDestination) {
                      setErrors((prev) => ({
                        ...prev,
                        destination: undefined,
                        otherDestination: undefined,
                      }));
                    }
                  }}
                  className={`mt-1.5 w-full min-h-[46px] rounded-xl border bg-white px-3.5 text-sm text-[#1B2430] focus:outline-none focus:ring-2 ${
                    errors.destination
                      ? 'border-[#DC2626] focus:ring-[#DC2626]/25'
                      : 'border-[#D9CFC0] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                  }`}
                >
                  <option value="">{s.form.destPlaceholder}</option>
                  <option value="tpe-t1">{s.form.destT1}</option>
                  <option value="tpe-t2">{s.form.destT2}</option>
                  <option value="tsa-t1">{s.form.destTsaT1}</option>
                  <option value="tsa-t2">{s.form.destTsaT2}</option>
                  <option value="other">{s.form.destOther}</option>
                </select>
                {errors.destination && (
                  <p data-testid="airport-err-dest" className="mt-1 text-xs font-semibold text-[#DC2626]">
                    {s.form.errors.destinationRequired}
                  </p>
                )}
              </div>
            </div>

            {destination === 'other' && (
              <div>
                <label
                  htmlFor="airport-other-dest"
                  className="text-sm font-semibold text-[#162A44]"
                >
                  {s.form.otherDestLabel}{' '}
                  <span className="text-xs font-bold text-[#DC2626]">* {s.form.requiredBadge}</span>
                </label>
                <input
                  id="airport-other-dest"
                  type="text"
                  maxLength={80}
                  placeholder={s.form.otherDestPlaceholder}
                  value={otherDestination}
                  onChange={(e) => {
                    setOtherDestination(e.target.value);
                    if (errors.otherDestination) {
                      setErrors((prev) => ({ ...prev, otherDestination: undefined }));
                    }
                  }}
                  className={`mt-1.5 w-full min-h-[46px] rounded-xl border bg-white px-3.5 text-sm text-[#1B2430] focus:outline-none focus:ring-2 ${
                    errors.otherDestination
                      ? 'border-[#DC2626] focus:ring-[#DC2626]/25'
                      : 'border-[#D9CFC0] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                  }`}
                />
                {errors.otherDestination && (
                  <p data-testid="airport-err-other-dest" className="mt-1 text-xs font-semibold text-[#DC2626]">
                    {s.form.errors.otherDestinationRequired}
                  </p>
                )}
              </div>
            )}

            {/* Luggage Breakdown */}
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[#162A44]">
                <Luggage className="h-4 w-4 text-[#B8863B]" aria-hidden="true" />
                <span>{s.form.luggageLabel}</span>
                <span className="text-xs font-bold text-[#DC2626]">* {s.form.requiredBadge}</span>
              </p>
              <p className="mt-0.5 text-xs text-[#667180]">{s.form.luggageHint}</p>
              <div className="mt-2 grid grid-cols-3 gap-2.5 sm:gap-3.5">
                <div>
                  <label htmlFor="luggage-large" className="block text-xs font-medium text-[#4C5766]">
                    {s.form.luggageLargeLabel}
                  </label>
                  <input
                    id="luggage-large"
                    type="number"
                    min={0}
                    max={30}
                    inputMode="numeric"
                    placeholder="0"
                    value={luggageLarge}
                    onChange={(e) => {
                      setLuggageLarge(e.target.value);
                      if (errors.luggage) setErrors((prev) => ({ ...prev, luggage: undefined }));
                    }}
                    className={`mt-1 w-full min-h-[44px] rounded-xl border bg-white px-3 text-sm tabular-nums text-[#1B2430] focus:outline-none focus:ring-2 ${
                      errors.luggage
                        ? 'border-[#DC2626] focus:ring-[#DC2626]/25'
                        : 'border-[#D9CFC0] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                    }`}
                  />
                </div>
                <div>
                  <label htmlFor="luggage-medium" className="block text-xs font-medium text-[#4C5766]">
                    {s.form.luggageMediumLabel}
                  </label>
                  <input
                    id="luggage-medium"
                    type="number"
                    min={0}
                    max={30}
                    inputMode="numeric"
                    placeholder="0"
                    value={luggageMedium}
                    onChange={(e) => {
                      setLuggageMedium(e.target.value);
                      if (errors.luggage) setErrors((prev) => ({ ...prev, luggage: undefined }));
                    }}
                    className={`mt-1 w-full min-h-[44px] rounded-xl border bg-white px-3 text-sm tabular-nums text-[#1B2430] focus:outline-none focus:ring-2 ${
                      errors.luggage
                        ? 'border-[#DC2626] focus:ring-[#DC2626]/25'
                        : 'border-[#D9CFC0] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                    }`}
                  />
                </div>
                <div>
                  <label htmlFor="luggage-small" className="block text-xs font-medium text-[#4C5766]">
                    {s.form.luggageSmallLabel}
                  </label>
                  <input
                    id="luggage-small"
                    type="number"
                    min={0}
                    max={30}
                    inputMode="numeric"
                    placeholder="0"
                    value={luggageSmall}
                    onChange={(e) => {
                      setLuggageSmall(e.target.value);
                      if (errors.luggage) setErrors((prev) => ({ ...prev, luggage: undefined }));
                    }}
                    className={`mt-1 w-full min-h-[44px] rounded-xl border bg-white px-3 text-sm tabular-nums text-[#1B2430] focus:outline-none focus:ring-2 ${
                      errors.luggage
                        ? 'border-[#DC2626] focus:ring-[#DC2626]/25'
                        : 'border-[#D9CFC0] focus:border-[#162A44] focus:ring-[#C59B4D]/35'
                    }`}
                  />
                </div>
              </div>
              {errors.luggage && (
                <p data-testid="airport-err-luggage" className="mt-1 text-xs font-semibold text-[#DC2626]">
                  {errors.luggage === 'required'
                    ? s.form.errors.luggageRequired
                    : s.form.errors.luggageInvalid}
                </p>
              )}
            </div>

            {/* Optional Note */}
            <div>
              <label htmlFor="airport-note" className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#162A44]">
                <span>{s.form.noteLabel}</span>
                <span className="rounded-md bg-[#FAF7F2] border border-[#E4DBCB] px-2 py-0.5 text-[11px] font-medium text-[#667180]">
                  {s.form.noteOptional}
                </span>
              </label>
              <textarea
                id="airport-note"
                rows={3}
                maxLength={300}
                placeholder={s.form.notePlaceholder}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D9CFC0] bg-white px-3.5 py-2.5 text-sm text-[#1B2430] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:outline-none focus:ring-2 focus:ring-[#C59B4D]/35"
              />
            </div>

            {/* Dual Actions: Generate/Copy Counter Summary + Confirm & Submit */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                data-testid="airport-generate-summary-btn"
                onClick={() => void handleGenerateAndCopySummary()}
                className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#C59B4D] bg-[#FAF7F2] px-6 text-sm sm:text-base font-semibold text-[#162A44] hover:bg-[#F2E9D8] transition-colors cursor-pointer"
              >
                {summaryCopied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>{s.form.copiedSummaryCta}</span>
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="h-4 w-4 text-[#B8863B]" aria-hidden="true" />
                    <span>{s.form.generateSummaryCta}</span>
                  </>
                )}
              </button>

              {isVisitor && onSwitchToGuest ? (
                <button
                  type="button"
                  data-testid="airport-switch-to-guest"
                  onClick={onSwitchToGuest}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#162A44] px-7 text-sm sm:text-base font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer shadow-xs"
                >
                  <UserRound className="h-4 w-4 text-[#E6CFA0]" aria-hidden="true" />
                  <span>{r.visitorGate.switchToGuestButton}</span>
                </button>
              ) : (
                <button
                  type="submit"
                  data-testid="airport-submit-btn"
                  className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#162A44] px-7 text-sm sm:text-base font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer shadow-xs"
                >
                  <PlaneTakeoff className="h-4 w-4 text-[#E6CFA0]" aria-hidden="true" />
                  {s.form.submitCta}
                </button>
              )}
            </div>

            {isVisitor && (
              <p className="text-xs leading-relaxed text-[#667180]">
                {r.visitorGate.airportOnlineNote}
              </p>
            )}

            {/* Generated Counter Summary Card (for showing at 1F desk or pasting) */}
            {counterSummary && (
              <div
                data-testid="airport-counter-summary"
                className="rounded-2xl border border-[#C59B4D] bg-[#FFFDF8] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#162A44]">
                      {s.form.summaryCardTitle}
                    </p>
                    <p className="text-xs text-[#667180]">{s.form.summaryCardHint}</p>
                  </div>
                  <button
                    type="button"
                    data-testid="airport-copy-summary-btn"
                    onClick={() => void copySummary(counterSummary)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#C59B4D] bg-white px-3.5 text-xs font-semibold text-[#162A44] hover:bg-[#FAF7F2] cursor-pointer"
                  >
                    {summaryCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        <span>{s.form.copiedSummaryCta}</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="h-3.5 w-3.5 text-[#B8863B]" aria-hidden="true" />
                        <span>{s.form.copySummaryCta}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap rounded-xl border border-[#E4DBCB] bg-white p-3.5 text-sm font-sans leading-relaxed text-[#162A44]">
                  {counterSummary}
                </pre>
              </div>
            )}
          </form>
        )}
      </article>
    </div>
  );
}
