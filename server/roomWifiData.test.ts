import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSlidingWindowRateLimiter,
  getRoomWifiTableCount,
  lookupRoomWifi,
} from './roomWifiData';
import { VALID_HOTEL_ROOMS } from '../src/utils/checkoutUtils';

test('room Wi-Fi table has exact expected coverage, no 4th floor, and matches guest login allowlist 1-to-1', () => {
  // 301-312, 501-512, 601-612, 701-712, 801-812, 901-912, 1001-1012, 1101-1112 (8*12=96) + 1201-1207 (7) = 103
  assert.equal(getRoomWifiTableCount(), 103);
  assert.equal(VALID_HOTEL_ROOMS.size, getRoomWifiTableCount());

  for (const room of VALID_HOTEL_ROOMS) {
    const res = lookupRoomWifi(room, 'Alex Chen');
    assert.equal(res.ok, true, `Expected room ${room} to exist in ROOM_WIFI_TABLE`);
  }

  for (let r = 401; r <= 412; r += 1) {
    const res = lookupRoomWifi(String(r), 'Alex Chen');
    assert.deepEqual(res, { ok: false, error: 'NOT_FOUND' });
    assert.equal(VALID_HOTEL_ROOMS.has(String(r)), false);
  }
});

test('returns exact SSID and password for special and standard rooms', () => {
  assert.deepEqual(lookupRoomWifi('301', '陳小美'), {
    ok: true,
    roomNumber: '301',
    ssid: 'TP-Link_7D60',
    password: '65108192',
  });
  assert.deepEqual(lookupRoomWifi('1001', 'Alex Chen'), {
    ok: true,
    roomNumber: '1001',
    ssid: '711',
    password: '123456789',
  });
  assert.deepEqual(lookupRoomWifi('505', 'Mina'), {
    ok: true,
    roomNumber: '505',
    ssid: 'R04-ABEC',
    password: 'fxvjh66638',
  });
  assert.deepEqual(lookupRoomWifi('1006', 'Ken'), {
    ok: true,
    roomNumber: '1006',
    ssid: 'Tplink E865-5G',
    password: '71978000',
  });
  assert.deepEqual(lookupRoomWifi('1202', 'Yuki'), {
    ok: true,
    roomNumber: '1202',
    ssid: 'TP-Link_ED1E_5G',
    password: '15543929',
  });
  assert.deepEqual(lookupRoomWifi('1207', 'Yuki'), {
    ok: true,
    roomNumber: '1207',
    ssid: '1207',
    password: '123456789',
  });
});

test('blocks missing guest name, malformed rooms, and prototype keys', () => {
  assert.deepEqual(lookupRoomWifi('301', '   '), { ok: false, error: 'MISSING_NAME' });
  assert.deepEqual(lookupRoomWifi('__proto__', 'Alex'), { ok: false, error: 'INVALID_ROOM' });
  assert.deepEqual(lookupRoomWifi('constructor', 'Alex'), { ok: false, error: 'INVALID_ROOM' });
  assert.deepEqual(lookupRoomWifi('1208', 'Alex'), { ok: false, error: 'NOT_FOUND' });
  assert.deepEqual(lookupRoomWifi('301A', 'Alex'), { ok: false, error: 'INVALID_ROOM' });
});

test('sliding window rate limiter throttles excessive lookups and resets after window', () => {
  const limiter = createSlidingWindowRateLimiter(3, 60_000);
  assert.equal(limiter.check('1.2.3.4', 1000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 2000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 3000).allowed, true);
  const blocked = limiter.check('1.2.3.4', 4000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 56);
  // After window expires, requests are allowed again
  assert.equal(limiter.check('1.2.3.4', 62_000).allowed, true);
});
