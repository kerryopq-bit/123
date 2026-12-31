import assert from 'node:assert/strict';
import test from 'node:test';
import {
  VALID_HOTEL_ROOMS,
  autoArchiveExpiredTickets,
  computeTaipeiCheckoutExpiresAt,
  formatCheckOutShort,
  formatExpiresTaipei,
  getTaipeiTodayDateString,
  groupTicketsByRoom,
  isExpiredAt,
  isValidRoomNumber,
  sortTicketsForInbox,
  validateGuestLogin,
} from './checkoutUtils';
import type { DeskTicket } from '../types/guide';

test('computeTaipeiCheckoutExpiresAt computes exact 12:00 UTC+8 (04:00 UTC)', () => {
  assert.equal(computeTaipeiCheckoutExpiresAt('2026-12-22'), '2026-12-22T04:00:00.000Z');
  assert.equal(computeTaipeiCheckoutExpiresAt('2026-02-31'), null);
  assert.equal(computeTaipeiCheckoutExpiresAt('not-a-date'), null);
  assert.equal(formatCheckOutShort('2026-12-22'), '12/22');
  assert.equal(formatExpiresTaipei('2026-12-22T04:00:00.000Z'), '12/22 12:00');
});

test('validateGuestLogin enforces required name, strict hotel room allowlist, and non-past date', () => {
  const nowMs = Date.parse('2026-12-20T02:00:00.000Z'); // 2026-12-20 10:00 UTC+8
  assert.equal(getTaipeiTodayDateString(nowMs), '2026-12-20');
  assert.equal(VALID_HOTEL_ROOMS.size, 103);

  const missingAll = validateGuestLogin({ name: '', room: '', checkOutDate: '' }, nowMs);
  assert.equal(missingAll.valid, false);
  assert.equal(missingAll.errors.name, 'nameRequired');
  assert.equal(missingAll.errors.room, 'roomRequired');
  assert.equal(missingAll.errors.checkOutDate, 'checkOutRequired');

  const badRoomAndPast = validateGuestLogin(
    { name: 'Alex', room: '401', checkOutDate: '2026-12-19' },
    nowMs
  );
  assert.equal(badRoomAndPast.valid, false);
  assert.equal(badRoomAndPast.errors.room, 'roomInvalid');
  assert.equal(badRoomAndPast.errors.checkOutDate, 'checkOutPast');

  // Strict allowlist checks
  assert.equal(isValidRoomNumber('301'), true);
  assert.equal(isValidRoomNumber('312'), true);
  assert.equal(isValidRoomNumber('501'), true);
  assert.equal(isValidRoomNumber('1001'), true);
  assert.equal(isValidRoomNumber('1207'), true);

  // Disallowed / non-existent rooms must all fail
  assert.equal(isValidRoomNumber('101'), false);
  assert.equal(isValidRoomNumber('201'), false);
  assert.equal(isValidRoomNumber('313'), false);
  assert.equal(isValidRoomNumber('401'), false);
  assert.equal(isValidRoomNumber('412'), false);
  assert.equal(isValidRoomNumber('1208'), false);
  assert.equal(isValidRoomNumber('12A'), false);
  assert.equal(isValidRoomNumber('0301'), false);
  assert.equal(isValidRoomNumber('602!'), false);

  const ok = validateGuestLogin(
    { name: 'Alex Chen', room: '602', checkOutDate: '2026-12-20' },
    nowMs
  );
  assert.equal(ok.valid, true);
  assert.equal(ok.expiresAt, '2026-12-20T04:00:00.000Z');
});

test('autoArchiveExpiredTickets archives tickets past noon UTC+8', () => {
  const tickets: DeskTicket[] = [
    {
      id: 't1',
      guestName: 'Old Guest',
      roomNumber: '501',
      checkOutDate: '2026-12-20',
      expiresAt: '2026-12-20T04:00:00.000Z',
      category: 'housekeeping',
      language: 'en',
      message: 'Towels',
      createdAt: '2026-12-19T10:00:00.000Z',
      status: 'pending',
    },
    {
      id: 't2',
      guestName: 'Current Guest',
      roomNumber: '602',
      checkOutDate: '2026-12-22',
      expiresAt: '2026-12-22T04:00:00.000Z',
      category: 'transport',
      language: 'ja',
      message: 'Taxi',
      createdAt: '2026-12-20T01:00:00.000Z',
      status: 'pending',
    },
  ];

  const afterNoon = Date.parse('2026-12-20T04:00:01.000Z');
  assert.equal(isExpiredAt('2026-12-20T04:00:00.000Z', afterNoon), true);
  assert.equal(isExpiredAt('2026-12-22T04:00:00.000Z', afterNoon), false);

  const { nextTickets, newlyExpiredIds } = autoArchiveExpiredTickets(tickets, afterNoon);
  assert.deepEqual(newlyExpiredIds, ['t1']);
  assert.equal(nextTickets[0].status, 'expired_cleared');
  assert.equal(nextTickets[1].status, 'pending');
});

test('sortTicketsForInbox and groupTicketsByRoom prioritize pending requests', () => {
  const tickets: DeskTicket[] = [
    {
      id: 't1',
      guestName: 'A',
      roomNumber: '602',
      category: 'housekeeping',
      language: 'en',
      message: 'Old towel',
      createdAt: '2026-12-20T01:00:00.000Z',
      status: 'resolved',
    },
    {
      id: 't2',
      guestName: 'A',
      roomNumber: '602',
      category: 'maintenance',
      language: 'en',
      message: 'AC issue',
      createdAt: '2026-12-20T02:00:00.000Z',
      status: 'pending',
    },
    {
      id: 't3',
      guestName: 'B',
      roomNumber: '801',
      category: 'local-info',
      language: 'ko',
      message: 'Food tip',
      createdAt: '2026-12-20T03:00:00.000Z',
      status: 'resolved',
    },
  ];

  const sorted = sortTicketsForInbox(tickets);
  assert.equal(sorted[0].id, 't2');

  const grouped = groupTicketsByRoom(tickets);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].roomNumber, '602');
  assert.equal(grouped[0].pendingCount, 1);
  assert.equal(grouped[0].tickets.length, 2);
});
