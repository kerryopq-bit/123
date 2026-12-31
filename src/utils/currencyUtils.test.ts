import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STATIC_TWD_RATES,
  convertFromTwd,
  formatConvertedAmount,
  parseTwdInput,
} from './currencyUtils';

test('parseTwdInput handles valid numbers, commas, blanks, and invalid values', () => {
  assert.equal(parseTwdInput('1,000'), 1000);
  assert.equal(parseTwdInput('  500 '), 500);
  assert.equal(parseTwdInput(''), 0);
  assert.equal(parseTwdInput('-100'), 0);
  assert.equal(parseTwdInput('abc'), 0);
  assert.equal(parseTwdInput('999999999'), 10_000_000);
});

test('convertFromTwd and formatConvertedAmount compute expected reference estimates', () => {
  const usd = STATIC_TWD_RATES.find((r) => r.code === 'USD')!;
  const jpy = STATIC_TWD_RATES.find((r) => r.code === 'JPY')!;
  const vnd = STATIC_TWD_RATES.find((r) => r.code === 'VND')!;

  assert.equal(convertFromTwd(1000, usd), 31);
  assert.equal(formatConvertedAmount(1000, usd), '$31.00');
  assert.equal(convertFromTwd(1000, jpy), 4650);
  assert.equal(formatConvertedAmount(1000, jpy), '¥4,650');
  assert.equal(convertFromTwd(100, vnd), 78500);
  assert.equal(formatConvertedAmount(0, usd), '$0.00');
});
