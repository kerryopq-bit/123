import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleMapsUrl,
  countFoodBySubcategory,
  countPlacesByCategory,
  filterPlaces,
  formatDisplayName,
  formatGreeting,
  isValidLocale,
  parseGuestProfile,
  parseRememberedGuest,
  resolveLocale,
  serializeGuestProfile,
  serializeRememberedGuest,
} from './guideUtils';
import type { HotelPlace, LocalizedText } from '../types/guide';

function lt(val: string): LocalizedText {
  return {
    'zh-TW': val,
    en: val,
    ja: val,
    ko: val,
    vi: val,
    th: val,
    tl: val,
  };
}

const SAMPLE_PLACES: HotelPlace[] = [
  {
    id: 'p1',
    category: 'food',
    foodSubcategory: 'local-snacks',
    plateIcon: 'noodles',
    mapsQuery: 'Ay-Chung Flour-Rice Noodle Taipei',
    distanceLabel: '550m',
    hours: lt('08:30 - 22:30'),
    name: { ...lt('Ay-Chung'), 'zh-TW': '阿宗麵線' },
    travelTime: lt('Walk 7 min'),
    tip: lt('Cash only. Standing tables outside.'),
    highlights: [lt('Cash only')],
  },
  {
    id: 'p1b',
    category: 'food',
    foodSubcategory: 'cafe-dessert',
    plateIcon: 'bag',
    mapsQuery: 'Fong Da Coffee Taipei',
    distanceLabel: '520m',
    hours: lt('08:00 - 22:00'),
    name: { ...lt('Fong Da Coffee'), 'zh-TW': '蜂大咖啡' },
    travelTime: lt('Walk 7 min'),
    tip: lt('Classic 1956 cold-drip coffee.'),
    highlights: [lt('Coffee')],
  },
  {
    id: 'p2',
    category: 'essentials',
    plateIcon: 'pharmacy',
    mapsQuery: 'Watsons Ximen Taipei',
    distanceLabel: '400m',
    hours: lt('10:00 - 23:00'),
    name: { ...lt('Watsons Pharmacy'), 'zh-TW': '屈臣氏藥妝' },
    travelTime: lt('Walk 5 min'),
    tip: lt('Tax refund available over TWD 2,000.'),
    highlights: [lt('English friendly')],
  },
  {
    id: 'p3',
    category: 'must-visit',
    plateIcon: 'landmark',
    mapsQuery: 'Taipei 101',
    distanceLabel: '6.8km',
    hours: lt('11:00 - 21:30'),
    name: lt('Taipei 101'),
    travelTime: lt('MRT 25 min'),
    tip: lt('Take Blue Line then Red Line.'),
    highlights: [lt('MRT access')],
  },
];

test('locale validation and fallback', () => {
  assert.equal(isValidLocale('zh-TW'), true);
  assert.equal(isValidLocale('tl'), true);
  assert.equal(isValidLocale('fr'), false);
  assert.equal(resolveLocale('ja'), 'ja');
  assert.equal(resolveLocale('unknown'), 'en');
});

test('filtering places by category, food subcategory, and multilingual search query', () => {
  assert.equal(filterPlaces(SAMPLE_PLACES, 'all', '', 'en').length, 4);
  assert.equal(filterPlaces(SAMPLE_PLACES, 'food', '', 'en').length, 2);
  assert.equal(filterPlaces(SAMPLE_PLACES, 'food', '', 'en', 'local-snacks').length, 1);
  assert.equal(filterPlaces(SAMPLE_PLACES, 'food', '', 'en', 'cafe-dessert').length, 1);
  assert.equal(filterPlaces(SAMPLE_PLACES, 'food', '', 'en', 'hotpot-dining').length, 0);
  assert.equal(filterPlaces(SAMPLE_PLACES, 'all', '阿宗', 'en').length, 1);
  assert.equal(filterPlaces(SAMPLE_PLACES, 'all', 'cash', 'en').length, 1);
  assert.equal(filterPlaces(SAMPLE_PLACES, 'essentials', 'taipei 101', 'en').length, 0);
});

test('counting places by category and food subcategory', () => {
  const counts = countPlacesByCategory(SAMPLE_PLACES, 5, 4);
  assert.deepEqual(counts, {
    all: 4,
    food: 2,
    attractions: 0,
    essentials: 1,
    'must-visit': 1,
    tours: 4,
    tips: 5,
  });

  const foodCounts = countFoodBySubcategory(SAMPLE_PLACES);
  assert.deepEqual(foodCounts, {
    'all-food': 2,
    'local-snacks': 1,
    'hotpot-dining': 0,
    'cafe-dessert': 1,
    'fast-late': 0,
  });
});

test('building encoded Google Maps search URLs', () => {
  assert.equal(
    buildGoogleMapsUrl('龍山寺 Taipei 108'),
    'https://www.google.com/maps/search/?api=1&query=%E9%BE%8D%E5%B1%B1%E5%AF%BA%20Taipei%20108'
  );
  assert.equal(
    buildGoogleMapsUrl('   '),
    'https://www.google.com/maps/search/?api=1&query=Ferrary+Hotel+Taipei'
  );
});

test('guest & visitor profile serialization, parsing, and formatting', () => {
  const serialized = serializeGuestProfile({
    role: 'guest',
    name: '  Mia  ',
    room: ' 705 ',
    checkOutDate: '2026-12-25',
    expiresAt: '2026-12-25T04:00:00.000Z',
    language: 'ko',
    onboarded: true,
  });
  const parsed = parseGuestProfile(serialized);
  assert.deepEqual(parsed, {
    role: 'guest',
    name: 'Mia',
    room: '705',
    checkOutDate: '2026-12-25',
    expiresAt: '2026-12-25T04:00:00.000Z',
    language: 'ko',
    onboarded: true,
  });

  const visitorSerialized = serializeGuestProfile({
    role: 'visitor',
    name: '',
    room: '',
    checkOutDate: '',
    expiresAt: '',
    language: 'zh-TW',
    onboarded: true,
  });
  assert.deepEqual(parseGuestProfile(visitorSerialized), {
    role: 'visitor',
    name: '',
    room: '',
    checkOutDate: '',
    expiresAt: '',
    language: 'zh-TW',
    onboarded: true,
  });

  assert.equal(parseGuestProfile('{invalid json'), null);
  assert.equal(formatDisplayName({ name: 'Mia', room: '705' }, 'Guest'), 'Mia (#705)');
  assert.equal(formatDisplayName({ name: '', room: '302' }, 'Guest'), 'Guest #302');
  assert.equal(formatDisplayName({ name: '', room: '' }, 'Guest'), 'Guest');
  assert.equal(
    formatGreeting('Hi, {name}! Welcome to Ferrary Hotel Taipei', 'Mia'),
    'Hi, Mia! Welcome to Ferrary Hotel Taipei'
  );
});

test('remembered guest draft survives manual sign-out but auto-discards past check-out expiry', () => {
  const raw = serializeRememberedGuest({
    name: '  陳小美 ',
    room: ' 1001 ',
    checkOutDate: '2026-12-26',
    expiresAt: '2026-12-26T04:00:00.000Z',
  });

  // Before 12:00 UTC+8 on 2026-12-26 -> remembered!
  const beforeExpiryMs = Date.parse('2026-12-26T03:59:00.000Z');
  assert.deepEqual(parseRememberedGuest(raw, beforeExpiryMs), {
    name: '陳小美',
    room: '1001',
    checkOutDate: '2026-12-26',
    expiresAt: '2026-12-26T04:00:00.000Z',
  });

  // At or after 12:00 UTC+8 on 2026-12-26 -> auto-discarded!
  const afterExpiryMs = Date.parse('2026-12-26T04:01:00.000Z');
  assert.equal(parseRememberedGuest(raw, afterExpiryMs), null);
});
