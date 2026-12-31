import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAirportTransferMessages,
  buildCounterSummaryText,
  validateAirportTransferForm,
} from './airportTransferUtils';

const EMPTY_FORM = {
  departureDate: '',
  departureTime: '',
  passengers: '',
  luggageLarge: '',
  luggageMedium: '',
  luggageSmall: '',
  destination: '' as const,
  otherDestination: '',
  note: '',
};

const LABELS = {
  header: '[Airport Drop-off Request]',
  departure: 'Departure',
  passengers: 'Passengers',
  luggage: 'Luggage',
  luggageLarge: 'L',
  luggageMedium: 'M',
  luggageSmall: 'S',
  destination: 'Airport',
  destT1: 'TPE Terminal 1',
  destT2: 'TPE Terminal 2',
  destTsaT1: 'Taipei Songshan Airport Terminal 1 (TSA T1)',
  destTsaT2: 'Taipei Songshan Airport Terminal 2 (TSA T2)',
  note: 'Notes',
};

test('rejects completely empty form with all required field errors', () => {
  const res = validateAirportTransferForm(EMPTY_FORM, '2026-12-21');
  assert.equal(res.valid, false);
  assert.equal(res.errors.departureDate, 'required');
  assert.equal(res.errors.departureTime, 'required');
  assert.equal(res.errors.passengers, 'required');
  assert.equal(res.errors.luggage, 'required');
  assert.equal(res.errors.destination, 'required');
});

test('rejects past date and missing custom airport name', () => {
  const res = validateAirportTransferForm(
    {
      ...EMPTY_FORM,
      departureDate: '2026-12-20',
      departureTime: '08:30',
      passengers: '2',
      luggageLarge: '2',
      destination: 'other',
      otherDestination: '   ',
    },
    '2026-12-21'
  );
  assert.equal(res.valid, false);
  assert.equal(res.errors.departureDate, 'past');
  assert.equal(res.errors.otherDestination, 'required');
});

test('rejects invalid passenger and luggage counts', () => {
  const res = validateAirportTransferForm(
    {
      ...EMPTY_FORM,
      departureDate: '2026-12-22',
      departureTime: '14:00',
      passengers: '0',
      luggageLarge: '-1',
      destination: 'tpe-t1',
    },
    '2026-12-21'
  );
  assert.equal(res.valid, false);
  assert.equal(res.errors.passengers, 'invalid');
  assert.equal(res.errors.luggage, 'invalid');
});

test('accepts valid TPE T2 booking and builds compact dual-language messages', () => {
  const res = validateAirportTransferForm(
    {
      departureDate: '2026-12-23',
      departureTime: '06:45',
      passengers: '3',
      luggageLarge: '2',
      luggageMedium: '1',
      luggageSmall: '0',
      destination: 'tpe-t2',
      otherDestination: '',
      note: 'We have a stroller.',
    },
    '2026-12-21'
  );
  assert.equal(res.valid, true);
  assert.ok(res.parsed);
  assert.equal(res.parsed.luggageTotal, 3);

  const msgs = buildAirportTransferMessages(
    res.parsed,
    LABELS,
    '我們有一台嬰兒推車。'
  );

  assert.match(msgs.guestMessage, /2026-12-23 06:45/);
  assert.match(msgs.guestMessage, /We have a stroller\./);
  assert.match(msgs.zhFullMessage, /桃園國際機場 第二航廈 \(TPE T2\)/);
  assert.match(msgs.zhFullMessage, /共 3 件（大型 2 \/ 中型 1 \/ 小型 0）/);
  assert.match(msgs.zhFullMessage, /我們有一台嬰兒推車。/);
  assert.ok(msgs.guestMessage.length <= 1000);
  assert.ok(msgs.zhFullMessage.length <= 1500);
});

test('supports Songshan Airport T1/T2 and builds Front Desk counter summary text', () => {
  const res = validateAirportTransferForm(
    {
      departureDate: '2026-12-24',
      departureTime: '09:15',
      passengers: '2',
      luggageLarge: '2',
      luggageMedium: '0',
      luggageSmall: '1',
      destination: 'tsa-t1',
      otherDestination: '',
      note: '',
    },
    '2026-12-21'
  );
  assert.equal(res.valid, true);
  assert.ok(res.parsed);

  const summary = buildCounterSummaryText(res.parsed, { name: '陳小美', room: '1001' });
  assert.match(summary, /華麗大飯店｜機場送機預約摘要/);
  assert.match(summary, /房號：1001/);
  assert.match(summary, /陳小美/);
  assert.match(summary, /大型 2 件/);
  assert.match(summary, /台北松山機場 第一航廈・國際線 \(TSA T1\)/);
  assert.match(summary, /現金/);
});
