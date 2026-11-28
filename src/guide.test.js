import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PROFILE,
  getFallbackAnswer,
  getSuggestions,
  normalizeProfile,
  validateAssistantPayload
} from './guide.js';

test('default family and car profile gets four useful recommendations', () => {
  const result = getSuggestions(DEFAULT_PROFILE);
  assert.equal(result.length, 4);
  assert.ok(result.some(item => item.id === 'outdoor'));
  assert.ok(result.some(item => item.id === 'shared-ride'));
});

test('sensitive household recommendations include a cleaner-air room and flexible outdoor plan', () => {
  const result = getSuggestions({ commute: 'transit', household: 'sensitive' });
  assert.ok(result.some(item => item.id === 'purifier'));
  assert.ok(result.some(item => item.id === 'sensitive'));
  assert.ok(result.some(item => item.id === 'transit'));
});

test('walking household gets an outdoor-safe walking suggestion', () => {
  const result = getSuggestions({ commute: 'walk', household: 'general' });
  assert.ok(result.some(item => item.id === 'walk'));
  assert.ok(result.every(item => item.title && item.text && item.impact));
});

test('invalid and null profile values fall back to supported options', () => {
  assert.deepEqual(normalizeProfile(null), DEFAULT_PROFILE);
  assert.deepEqual(normalizeProfile({ commute: 'spaceship', household: 'unknown' }), DEFAULT_PROFILE);
});

test('location is length-limited and control characters are removed', () => {
  const normalized = normalizeProfile({ location: '  Delhi\n, India  ' });
  assert.equal(normalized.location, 'Delhi, India');
  assert.equal(normalizeProfile({ location: 'a'.repeat(100) }).location.length, 80);
});

test('Q&A fallback provides topic-specific indoor guidance', () => {
  const result = getFallbackAnswer('How do I make my bedroom air fresher?');
  assert.match(result.title, /indoor-air/);
  assert.match(result.body, /HEPA/);
});

test('Q&A fallback uses household location when topic is unfamiliar', () => {
  const result = getFallbackAnswer('What should I plan today?', { location: 'Pune, India' });
  assert.match(result.body, /Pune, India/);
  assert.equal(result.source, 'Clearweather quick guide');
});

test('assistant request requires a nonempty question', () => {
  assert.equal(validateAssistantPayload({ question: '   ' }).error, 'Add a question to continue.');
});

test('assistant request enforces a 500 character limit', () => {
  assert.equal(validateAssistantPayload({ question: 'q'.repeat(501) }).error, 'Keep your question under 500 characters.');
});

test('assistant request accepts only bounded numeric PM2.5 context', () => {
  const valid = validateAssistantPayload({
    question: 'How should we plan?',
    profile: { location: 'Delhi', commute: 'car', household: 'family' },
    airQuality: { pm2_5: 42.14, time: '2026-11-28T10:00' }
  });
  assert.equal(valid.airQuality.pm2_5, 42.1);
  assert.equal(validateAssistantPayload({ question: 'Question?', airQuality: { pm2_5: 99999 } }).airQuality, null);
});
