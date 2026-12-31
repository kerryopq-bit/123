import assert from 'node:assert/strict';
import test from 'node:test';
import type { HotelAnnouncement } from '../types/guide';
import {
  countUnreadAnnouncements,
  createAnnouncementRecord,
  filterAnnouncementsForRoom,
  groupRoomsByFloor,
  mergeAnnouncementsById,
  sanitizeTargetRooms,
} from './announcementStore';

test('groupRoomsByFloor returns 9 floors (3F, 5F-12F) with 103 valid rooms and no 4F', () => {
  const groups = groupRoomsByFloor();
  assert.deepEqual(
    groups.map((g) => g.label),
    ['3F', '5F', '6F', '7F', '8F', '9F', '10F', '11F', '12F']
  );
  const total = groups.reduce((acc, g) => acc + g.rooms.length, 0);
  assert.equal(total, 103);
  assert.equal(groups.find((g) => g.floor === 12)?.rooms.length, 7);
});

test('sanitizeTargetRooms rejects invalid rooms (like 401 or 999) and deduplicates', () => {
  assert.deepEqual(
    sanitizeTargetRooms(['1001', '401', '301', '1001', '1208', '602']),
    ['301', '602', '1001']
  );
});

test('createAnnouncementRecord validates message and room targets', () => {
  const emptyMsg = createAnnouncementRecord({
    message: '   ',
    priority: 'info',
    targetScope: 'all',
  });
  assert.equal(emptyMsg.ok, false);
  if (!emptyMsg.ok) assert.equal(emptyMsg.error, 'empty_message');

  const noRooms = createAnnouncementRecord({
    message: '包裹已到櫃檯',
    priority: 'important',
    targetScope: 'rooms',
    targetRooms: ['401', '999'],
  });
  assert.equal(noRooms.ok, false);
  if (!noRooms.ok) assert.equal(noRooms.error, 'no_rooms_selected');

  const allRooms = createAnnouncementRecord({
    title: '停水維護通知',
    message: '今日 14:00-15:00 全館例行管線維護。',
    priority: 'urgent',
    targetScope: 'all',
    targetRooms: ['602'], // should be cleared when scope === 'all'
    expiresInHours: 24,
    nowMs: Date.parse('2026-08-01T00:00:00.000Z'),
  });
  assert.equal(allRooms.ok, true);
  if (allRooms.ok) {
    assert.equal(allRooms.announcement.targetScope, 'all');
    assert.deepEqual(allRooms.announcement.targetRooms, []);
    assert.equal(allRooms.announcement.expiresAt, '2026-08-02T00:00:00.000Z');
  }
});

test('filterAnnouncementsForRoom isolates room-specific notices, enforces expiry/active, and sorts urgent first', () => {
  const now = Date.parse('2026-08-01T06:00:00.000Z');
  const items: HotelAnnouncement[] = [
    {
      id: 'ann_all_info',
      title: '早餐提醒',
      message: '明日早餐供應時間為 07:00-10:00。',
      priority: 'info',
      targetScope: 'all',
      targetRooms: [],
      active: true,
      createdAt: '2026-08-01T05:00:00.000Z',
    },
    {
      id: 'ann_1001_urgent',
      title: '外送到達',
      message: '您的外送餐點已抵達 1F 櫃檯。',
      priority: 'urgent',
      targetScope: 'rooms',
      targetRooms: ['1001', '1002'],
      active: true,
      createdAt: '2026-08-01T04:00:00.000Z',
    },
    {
      id: 'ann_602_only',
      title: '包裹通知',
      message: '602 房包裹待領取。',
      priority: 'important',
      targetScope: 'rooms',
      targetRooms: ['602'],
      active: true,
      createdAt: '2026-08-01T05:30:00.000Z',
    },
    {
      id: 'ann_expired',
      title: '過期公告',
      message: '這則已經過期。',
      priority: 'urgent',
      targetScope: 'all',
      targetRooms: [],
      active: true,
      createdAt: '2026-07-31T00:00:00.000Z',
      expiresAt: '2026-08-01T05:00:00.000Z',
    },
    {
      id: 'ann_inactive',
      title: '已下架公告',
      message: '櫃檯已撤回此公告。',
      priority: 'urgent',
      targetScope: 'all',
      targetRooms: [],
      active: false,
      createdAt: '2026-08-01T05:50:00.000Z',
    },
  ];

  // Room 1001 sees urgent 1001 notice first, then all-rooms info notice; NEVER sees 602-only, expired, or inactive
  const for1001 = filterAnnouncementsForRoom(items, '1001', now);
  assert.deepEqual(
    for1001.map((x) => x.id),
    ['ann_1001_urgent', 'ann_all_info']
  );

  // Room 602 sees 602-only important notice first, then all-rooms info notice; NEVER sees 1001-only
  const for602 = filterAnnouncementsForRoom(items, '602', now);
  assert.deepEqual(
    for602.map((x) => x.id),
    ['ann_602_only', 'ann_all_info']
  );

  // Invalid room (e.g. visitor or 401) sees nothing
  assert.deepEqual(filterAnnouncementsForRoom(items, '', now), []);
  assert.deepEqual(filterAnnouncementsForRoom(items, '401', now), []);

  // Unread counter respects dismissed IDs
  assert.equal(countUnreadAnnouncements(for1001, []), 2);
  assert.equal(countUnreadAnnouncements(for1001, ['ann_1001_urgent']), 1);
  assert.equal(
    countUnreadAnnouncements(for1001, ['ann_1001_urgent', 'ann_all_info']),
    0
  );
});

test('mergeAnnouncementsById lets cloud records override local copies with same ID', () => {
  const local: HotelAnnouncement[] = [
    {
      id: 'ann_1',
      title: 'Old',
      message: 'Local version',
      priority: 'info',
      targetScope: 'all',
      targetRooms: [],
      active: true,
      createdAt: '2026-08-01T01:00:00.000Z',
    },
    {
      id: 'ann_local_only',
      title: 'Local',
      message: 'Only local',
      priority: 'info',
      targetScope: 'all',
      targetRooms: [],
      active: true,
      createdAt: '2026-08-01T02:00:00.000Z',
    },
  ];
  const cloud: HotelAnnouncement[] = [
    {
      id: 'ann_1',
      title: 'Updated',
      message: 'Cloud version',
      priority: 'urgent',
      targetScope: 'all',
      targetRooms: [],
      active: false,
      createdAt: '2026-08-01T01:00:00.000Z',
    },
  ];

  const merged = mergeAnnouncementsById(local, cloud);
  assert.equal(merged.length, 2);
  assert.equal(merged.find((x) => x.id === 'ann_1')?.active, false);
  assert.equal(merged.find((x) => x.id === 'ann_1')?.message, 'Cloud version');
});
