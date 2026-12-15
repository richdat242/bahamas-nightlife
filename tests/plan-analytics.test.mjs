import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { trackPlanTap } from '../src/lib/planAnalytics.ts';

// Vite resolves the extensionless TypeScript import; supply it for Node tests.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(specifier === './planAnalytics' ? './planAnalytics.ts' : specifier, context);
  },
});
const { shareLink } = await import('../src/lib/share.ts');
hooks.deregister();

function testBrowser(t, { native = false, share, writeText, gtag } = {}) {
  const calls = [];
  for (const [key, value] of Object.entries({
    window: { matchMedia: () => ({ matches: native }), gtag: gtag ?? ((...args) => calls.push(args)) },
    navigator: { share, clipboard: { writeText } },
  })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  return calls;
}

test('ticket and directions events use fixed names and surface only', (t) => {
  const calls = testBrowser(t);
  trackPlanTap('ticket_click', 'event_page');
  trackPlanTap('directions_click', 'venue_map');
  assert.deepEqual(calls, [
    ['event', 'ticket_click', { surface: 'event_page' }],
    ['event', 'directions_click', { surface: 'venue_map' }],
  ]);
});

test('native share is counted only when the browser resolves it', async (t) => {
  const calls = testBrowser(t, { native: true, share: async ({ url }) => {
    if (url.includes('cancel')) throw new Error('cancelled');
  } });
  assert.equal(await shareLink('https://example.test/cancel', 'title', 'event_page'), 'failed');
  assert.deepEqual(calls, []);
  assert.equal(await shareLink('https://example.test/shared', 'title', 'event_page'), 'shared');
  assert.deepEqual(calls, [['event', 'share_success', { surface: 'event_page', share_method: 'native' }]]);
});

test('clipboard success is counted separately and never includes the copied URL', async (t) => {
  const calls = testBrowser(t, { writeText: async (url) => {
    if (url.includes('rejected')) throw new Error('clipboard rejected');
  } });
  assert.equal(await shareLink('https://example.test/rejected', 'title', 'crawl'), 'failed');
  assert.deepEqual(calls, []);
  assert.equal(await shareLink('https://example.test/copied?private=test', 'title', 'crawl'), 'copied');
  assert.deepEqual(calls, [['event', 'share_success', { surface: 'crawl', share_method: 'clipboard' }]]);
});

test('blocked analytics does not prevent share or taps', async (t) => {
  testBrowser(t, { writeText: async () => {}, gtag: () => { throw new Error('blocked'); } });
  assert.doesNotThrow(() => trackPlanTap('directions_click', 'venue_page'));
  assert.equal(await shareLink('https://example.test/copied', 'title', 'crawl'), 'copied');
});
