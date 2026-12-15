import test from 'node:test';
import assert from 'node:assert/strict';
import { isNassauTonight } from '../src/lib/tonight.mjs';

test('Nassau Monday night excludes Tuesday afternoon, preserves overnight and uses local time', () => {
  const mon = Date.parse('2026-12-15T03:22:00Z');
  assert.equal(isNassauTonight(Date.parse('2026-12-15T04:00:00Z'), mon), true);
  assert.equal(isNassauTonight(Date.parse('2026-12-15T06:00:00Z'), mon), true);
  assert.equal(isNassauTonight(Date.parse('2026-12-15T10:59:00Z'), mon), true);
  assert.equal(isNassauTonight(Date.parse('2026-12-15T11:00:00Z'), mon), false);
  assert.equal(isNassauTonight(Date.parse('2026-12-15T21:00:00Z'), mon), false);
  assert.equal(isNassauTonight(Infinity, mon), false);
});

test('Nassau summer daylight time is used for the early morning cutoff', () => {
  const now = Date.parse('2026-07-07T03:30:00Z');
  assert.equal(isNassauTonight(Date.parse('2026-07-07T09:59:00Z'), now), true);
  assert.equal(isNassauTonight(Date.parse('2026-07-07T10:00:00Z'), now), false);
});
