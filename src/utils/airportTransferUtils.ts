export type AirportDestination =
  | 'tpe-t1'
  | 'tpe-t2'
  | 'tsa-t1'
  | 'tsa-t2'
  | 'other';

export interface AirportTransferFormInput {
  departureDate: string;
  departureTime: string;
  passengers: string;
  luggageLarge: string;
  luggageMedium: string;
  luggageSmall: string;
  destination: '' | AirportDestination;
  otherDestination: string;
  note: string;
}

export type AirportTransferFieldErrorKey =
  | 'departureDate'
  | 'departureTime'
  | 'passengers'
  | 'luggage'
  | 'destination'
  | 'otherDestination';

export type AirportTransferErrors = Partial<
  Record<AirportTransferFieldErrorKey, 'required' | 'invalid' | 'past'>
>;

export interface ParsedAirportTransfer {
  departureDate: string;
  departureTime: string;
  passengers: number;
  luggageLarge: number;
  luggageMedium: number;
  luggageSmall: number;
  luggageTotal: number;
  destination: AirportDestination;
  otherDestination: string;
  note: string;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const INT_RE = /^\d+$/;

export function getTaiwanTodayDateString(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

function parseNonNegativeInt(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  if (!INT_RE.test(cleaned)) return null;
  const num = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(num) || num < 0 || num > 30) return null;
  return num;
}

export function validateAirportTransferForm(
  input: AirportTransferFormInput,
  todayTaipei: string = getTaiwanTodayDateString()
): { valid: boolean; errors: AirportTransferErrors; parsed?: ParsedAirportTransfer } {
  const errors: AirportTransferErrors = {};

  const dateStr = input.departureDate.trim();
  if (!dateStr) {
    errors.departureDate = 'required';
  } else if (!DATE_RE.test(dateStr)) {
    errors.departureDate = 'invalid';
  } else if (dateStr < todayTaipei) {
    errors.departureDate = 'past';
  }

  const timeStr = input.departureTime.trim();
  if (!timeStr) {
    errors.departureTime = 'required';
  } else if (!TIME_RE.test(timeStr)) {
    errors.departureTime = 'invalid';
  }

  const passengersRaw = input.passengers.trim();
  let passengers = 0;
  if (!passengersRaw) {
    errors.passengers = 'required';
  } else if (!INT_RE.test(passengersRaw)) {
    errors.passengers = 'invalid';
  } else {
    const num = Number.parseInt(passengersRaw, 10);
    if (num < 1 || num > 20) {
      errors.passengers = 'invalid';
    } else {
      passengers = num;
    }
  }

  const anyLuggageEntered = Boolean(
    input.luggageLarge.trim() ||
      input.luggageMedium.trim() ||
      input.luggageSmall.trim()
  );
  const largeVal = input.luggageLarge.trim() ? parseNonNegativeInt(input.luggageLarge) : 0;
  const mediumVal = input.luggageMedium.trim() ? parseNonNegativeInt(input.luggageMedium) : 0;
  const smallVal = input.luggageSmall.trim() ? parseNonNegativeInt(input.luggageSmall) : 0;

  if (!anyLuggageEntered) {
    errors.luggage = 'required';
  } else if (largeVal === null || mediumVal === null || smallVal === null) {
    errors.luggage = 'invalid';
  }

  const dest = input.destination;
  const otherDest = input.otherDestination.trim().slice(0, 80);
  if (!dest) {
    errors.destination = 'required';
  } else if (dest === 'other' && !otherDest) {
    errors.otherDestination = 'required';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const safeLarge = largeVal ?? 0;
  const safeMedium = mediumVal ?? 0;
  const safeSmall = smallVal ?? 0;

  return {
    valid: true,
    errors: {},
    parsed: {
      departureDate: dateStr,
      departureTime: timeStr,
      passengers,
      luggageLarge: safeLarge,
      luggageMedium: safeMedium,
      luggageSmall: safeSmall,
      luggageTotal: safeLarge + safeMedium + safeSmall,
      destination: dest as AirportDestination,
      otherDestination: dest === 'other' ? otherDest : '',
      note: input.note.trim().slice(0, 300),
    },
  };
}

export interface AirportMessageLabels {
  header: string;
  departure: string;
  passengers: string;
  luggage: string;
  luggageLarge: string;
  luggageMedium: string;
  luggageSmall: string;
  destination: string;
  destT1: string;
  destT2: string;
  destTsaT1: string;
  destTsaT2: string;
  note: string;
}

export function formatDestinationZh(
  destination: AirportDestination,
  otherDestination: string
): string {
  switch (destination) {
    case 'tpe-t1':
      return '桃園國際機場 第一航廈 (TPE T1)';
    case 'tpe-t2':
      return '桃園國際機場 第二航廈 (TPE T2)';
    case 'tsa-t1':
      return '台北松山機場 第一航廈・國際線 (TSA T1)';
    case 'tsa-t2':
      return '台北松山機場 第二航廈・國內線 (TSA T2)';
    case 'other':
      return otherDestination;
  }
}

export function formatDestinationGuest(
  destination: AirportDestination,
  otherDestination: string,
  guestLabels: AirportMessageLabels
): string {
  switch (destination) {
    case 'tpe-t1':
      return guestLabels.destT1;
    case 'tpe-t2':
      return guestLabels.destT2;
    case 'tsa-t1':
      return guestLabels.destTsaT1;
    case 'tsa-t2':
      return guestLabels.destTsaT2;
    case 'other':
      return otherDestination;
  }
}

export function buildAirportTransferMessages(
  data: ParsedAirportTransfer,
  guestLabels: AirportMessageLabels,
  translatedNoteZh?: string
): { guestMessage: string; zhHeaderMessage: string; zhFullMessage: string } {
  const destGuest = formatDestinationGuest(
    data.destination,
    data.otherDestination,
    guestLabels
  );
  const destZh = formatDestinationZh(data.destination, data.otherDestination);

  const guestLines = [
    guestLabels.header,
    `• ${guestLabels.departure}: ${data.departureDate} ${data.departureTime}`,
    `• ${guestLabels.passengers}: ${data.passengers}`,
    `• ${guestLabels.luggage}: ${data.luggageTotal} (${guestLabels.luggageLarge} ${data.luggageLarge} / ${guestLabels.luggageMedium} ${data.luggageMedium} / ${guestLabels.luggageSmall} ${data.luggageSmall})`,
    `• ${guestLabels.destination}: ${destGuest}`,
  ];
  if (data.note) {
    guestLines.push(`• ${guestLabels.note}: ${data.note}`);
  }

  const zhLines = [
    '【送機服務預約】',
    `• 出發時間：${data.departureDate} ${data.departureTime}`,
    `• 人數：${data.passengers} 位`,
    `• 行李件數：共 ${data.luggageTotal} 件（大型 ${data.luggageLarge} / 中型 ${data.luggageMedium} / 小型 ${data.luggageSmall}）`,
    `• 目的地機場與航廈：${destZh}`,
    '• 付款提醒：建議現金付款（較易叫車）｜送單後無法取消',
  ];

  const zhHeaderMessage = zhLines.join('\n').slice(0, 1400);
  const zhFullMessage = data.note
    ? `${zhHeaderMessage}\n• 補充備註：${(translatedNoteZh ?? data.note).trim()}`.slice(0, 1490)
    : zhHeaderMessage;

  return {
    guestMessage: guestLines.join('\n').slice(0, 990),
    zhHeaderMessage,
    zhFullMessage,
  };
}

/**
 * Generates a clean Traditional Chinese summary for showing directly at 1F Front Desk
 * or copying into a message to staff.
 */
export function buildCounterSummaryText(
  data: ParsedAirportTransfer,
  guestInfo: { name?: string; room?: string }
): string {
  const destZh = formatDestinationZh(data.destination, data.otherDestination);
  const lines = [
    '【華麗大飯店｜機場送機預約摘要】',
    `房號：${guestInfo.room?.trim() || '—'}　住客大名：${guestInfo.name?.trim() || '—'}`,
    `出發時間：${data.departureDate} ${data.departureTime}`,
    `乘車人數：${data.passengers} 位`,
    `行李件數：大型 ${data.luggageLarge} 件 / 中型 ${data.luggageMedium} 件 / 小型 ${data.luggageSmall} 件（共 ${data.luggageTotal} 件）`,
    `目的地與航廈：${destZh}`,
    '付款方式備註：已了解建議準備現金付款（司機接單意願較高）',
  ];
  if (data.note) {
    lines.push(`補充備註：${data.note}`);
  }
  return lines.join('\n');
}
