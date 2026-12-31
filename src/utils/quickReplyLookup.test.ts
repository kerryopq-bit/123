import test from 'node:test';
import assert from 'node:assert/strict';
import { TRANSLATIONS } from '../data/translations';
import { SUPPORTED_LOCALES } from './guideUtils';
import {
  SessionTranslationCache,
  lookupQuickPromptTranslation,
} from './quickReplyLookup';

test('quick-prompt lookup maps every built-in prompt in all 7 languages to zh-TW with zero AI', () => {
  const expectedZh = TRANSLATIONS['zh-TW'].chat.quickPrompts;

  for (const locale of SUPPORTED_LOCALES) {
    const prompts = TRANSLATIONS[locale].chat.quickPrompts;
    assert.equal(prompts.length, expectedZh.length);
    prompts.forEach((prompt, idx) => {
      const hit = lookupQuickPromptTranslation(prompt, locale, 'zh-TW');
      assert.equal(hit, expectedZh[idx], `mismatch for ${locale}[${idx}]`);
    });
  }
});

test('quick-prompt lookup normalizes trailing punctuation and casing', () => {
  const enTowels = lookupQuickPromptTranslation(
    '  extra 2 bath towels, please!  ',
    'en',
    'zh-TW'
  );
  assert.equal(enTowels, TRANSLATIONS['zh-TW'].chat.quickPrompts[0]);

  const jaTaxi = lookupQuickPromptTranslation(
    'タクシーを呼んでいただけますか',
    'ja',
    'en'
  );
  assert.equal(jaTaxi, TRANSLATIONS.en.chat.quickPrompts[2]);
});

test('quick-prompt lookup returns null for custom free-text messages', () => {
  assert.equal(
    lookupQuickPromptTranslation(
      'My room AC is dripping water near the window.',
      'en',
      'zh-TW'
    ),
    null
  );
});

test('SessionTranslationCache stores, retrieves, and evicts oldest entries cleanly', () => {
  const cache = new SessionTranslationCache(2);
  cache.set('Hello', 'en', 'zh-TW', '您好');
  cache.set('Thanks', 'en', 'zh-TW', '謝謝');
  assert.equal(cache.get('Hello', 'en', 'zh-TW'), '您好');
  assert.equal(cache.size, 2);

  // Adding a 3rd entry evicts 'Hello'
  cache.set('Water', 'en', 'zh-TW', '礦泉水');
  assert.equal(cache.get('Hello', 'en', 'zh-TW'), null);
  assert.equal(cache.get('Thanks', 'en', 'zh-TW'), '謝謝');
  assert.equal(cache.get('Water', 'en', 'zh-TW'), '礦泉水');
});
