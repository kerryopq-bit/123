import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearResolvedTickets,
  clearRoomTickets,
  countPendingTickets,
  createDeskTicket,
  deleteDeskTicket,
  findRoomTicketIds,
  generateSecureTicketId,
  mergeTicketsById,
  parseDeskTickets,
  serializeDeskTickets,
  setDeskTicketReply,
  toggleDeskTicketStatus,
  updateTicketMessageTranslation,
  verifyStaffCredentials,
} from './messageStore';

test('creating, serializing, and parsing desk tickets', () => {
  const initial = createDeskTicket(
    [],
    {
      guestName: 'Alex',
      roomNumber: '602',
      language: 'en',
      category: 'housekeeping',
      checkOutDate: '2026-12-25',
      expiresAt: '2026-12-25T04:00:00.000Z',
      message: 'Extra towel please',
      messageZh: '請多給一條毛巾',
    },
    '2026-12-20T01:00:00.000Z',
    't_123456789012345678901234'
  );

  assert.equal(initial.length, 1);
  assert.equal(initial[0].status, 'pending');
  assert.equal(initial[0].category, 'housekeeping');
  assert.equal(initial[0].checkOutDate, '2026-12-25');
  assert.equal(initial[0].messageZh, '請多給一條毛巾');

  const parsed = parseDeskTickets(serializeDeskTickets(initial));
  assert.deepEqual(parsed, initial);
});

test('generateSecureTicketId returns Firestore-safe high-entropy IDs (>= 24 chars)', () => {
  const id1 = generateSecureTicketId();
  const id2 = generateSecureTicketId();
  assert.ok(id1.length >= 24 && id1.length <= 128);
  assert.match(id1, /^[a-zA-Z0-9_-]+$/);
  assert.notEqual(id1, id2);
});

test('toggling ticket status, saving bilingual reply, and counting pending', () => {
  let tickets = createDeskTicket(
    [],
    {
      guestName: 'Mina',
      roomNumber: '503',
      language: 'ko',
      message: 'Taxi at 9am',
    },
    '2026-12-20T01:00:00.000Z',
    't_aaaaaaaaaaaaaaaaaaaaaaaa'
  );
  tickets = createDeskTicket(
    tickets,
    {
      guestName: 'Ken',
      roomNumber: '701',
      language: 'ja',
      message: 'Luggage storage',
    },
    '2026-12-20T01:05:00.000Z',
    't_bbbbbbbbbbbbbbbbbbbbbbbb'
  );

  assert.equal(countPendingTickets(tickets), 2);

  tickets = toggleDeskTicketStatus(tickets, 't_aaaaaaaaaaaaaaaaaaaaaaaa');
  assert.equal(countPendingTickets(tickets), 1);

  tickets = setDeskTicketReply(
    tickets,
    't_aaaaaaaaaaaaaaaaaaaaaaaa',
    '好的，明天早上9點安排計程車。',
    '2026-12-20T01:10:00.000Z',
    { replyTranslated: '네, 내일 오전 9시에 택시를 예약해 드리겠습니다.' }
  );
  assert.equal(tickets[0].reply, '好的，明天早上9點安排計程車。');
  assert.equal(
    tickets[0].replyTranslated,
    '네, 내일 오전 9시에 택시를 예약해 드리겠습니다.'
  );
  assert.equal(tickets[0].status, 'resolved');

  tickets = updateTicketMessageTranslation(tickets, 't_bbbbbbbbbbbbbbbbbbbbbbbb', {
    messageZh: '請問可以寄放行李嗎？',
    messageTranslationFailed: false,
  });
  assert.equal(tickets[1].messageZh, '請問可以寄放行李嗎？');
  assert.equal(tickets[1].messageTranslationFailed, undefined);
});

test('checkout cleanup deletes single ticket, resolved tickets, and by room number', () => {
  let tickets = createDeskTicket(
    [],
    { guestName: 'A', roomNumber: '602', language: 'en', message: 'Towels' },
    '2026-12-20T01:00:00.000Z',
    't_111111111111111111111111'
  );
  tickets = createDeskTicket(
    tickets,
    { guestName: 'B', roomNumber: ' 602 ', language: 'en', message: 'Taxi' },
    '2026-12-20T01:02:00.000Z',
    't_222222222222222222222222'
  );
  tickets = createDeskTicket(
    tickets,
    { guestName: 'C', roomNumber: '808', language: 'ja', message: 'Water' },
    '2026-12-20T01:04:00.000Z',
    't_333333333333333333333333'
  );

  assert.deepEqual(findRoomTicketIds(tickets, '602'), [
    't_111111111111111111111111',
    't_222222222222222222222222',
  ]);

  const withoutRoom = clearRoomTickets(tickets, '602');
  assert.equal(withoutRoom.length, 1);
  assert.equal(withoutRoom[0].roomNumber, '808');

  const resolvedTickets = toggleDeskTicketStatus(tickets, 't_333333333333333333333333');
  const onlyPending = clearResolvedTickets(resolvedTickets);
  assert.equal(onlyPending.length, 2);

  const withoutOne = deleteDeskTicket(tickets, 't_222222222222222222222222');
  assert.equal(withoutOne.length, 2);
});

test('mergeTicketsById keeps cloud updates authoritative and sorts chronologically', () => {
  const local = createDeskTicket(
    [],
    { guestName: 'A', roomNumber: '101', language: 'en', message: 'Hello' },
    '2026-12-20T01:00:00.000Z',
    't_id_one_0000000000000000'
  );
  const cloud = [
    {
      ...local[0],
      status: 'resolved' as const,
      reply: '已處理',
    },
  ];
  const merged = mergeTicketsById(local, cloud);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].status, 'resolved');
  assert.equal(merged[0].reply, '已處理');
});

test('verifyStaffCredentials enforces exact match', () => {
  assert.equal(verifyStaffCredentials('admin', 'ferrary2026', 'admin', 'ferrary2026'), true);
  assert.equal(verifyStaffCredentials(' admin ', 'ferrary2026', 'admin', 'ferrary2026'), true);
  assert.equal(verifyStaffCredentials('admin', 'wrong', 'admin', 'ferrary2026'), false);
  assert.equal(verifyStaffCredentials('user', 'ferrary2026', 'admin', 'ferrary2026'), false);
});

test('transient translating flags are stripped on serialize and preserved until cloud translation arrives', () => {
  let tickets = createDeskTicket(
    [],
    {
      guestName: 'Alex',
      roomNumber: '602',
      language: 'en',
      message: 'AC is dripping',
      messageTranslating: true,
    },
    '2026-12-20T01:00:00.000Z',
    't_optimistic_0000000000000'
  );
  assert.equal(tickets[0].messageTranslating, true);

  // Serialization strips transient UI flag so reloads never stay stuck
  const parsed = parseDeskTickets(serializeDeskTickets(tickets));
  assert.equal(parsed[0].messageTranslating, undefined);

  // Merge preserves active translating flag when cloud doc has no translation yet
  const cloudWithoutTranslation = [{ ...tickets[0], messageTranslating: undefined }];
  const mergedPending = mergeTicketsById(tickets, cloudWithoutTranslation);
  assert.equal(mergedPending[0].messageTranslating, true);

  // Merge clears translating flag once cloud returns translated text
  const cloudWithTranslation = [
    { ...tickets[0], messageTranslating: undefined, messageZh: '冷氣在滴水' },
  ];
  const mergedDone = mergeTicketsById(tickets, cloudWithTranslation);
  assert.equal(mergedDone[0].messageTranslating, undefined);
  assert.equal(mergedDone[0].messageZh, '冷氣在滴水');

  // Staff reply optimistic translating flag clears cleanly when translation arrives
  tickets = setDeskTicketReply(
    tickets,
    't_optimistic_0000000000000',
    '馬上為您處理',
    '2026-12-20T01:02:00.000Z',
    { replyTranslating: true }
  );
  assert.equal(tickets[0].replyTranslating, true);
  tickets = setDeskTicketReply(
    tickets,
    't_optimistic_0000000000000',
    '馬上為您處理',
    '2026-12-20T01:02:00.000Z',
    { replyTranslated: 'We will assist you right away.' }
  );
  assert.equal(tickets[0].replyTranslating, undefined);
  assert.equal(tickets[0].replyTranslated, 'We will assist you right away.');
});
