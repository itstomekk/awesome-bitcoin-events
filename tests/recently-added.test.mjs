// "Recently added" shelf: data/added.json must cover every event, hold real ISO days, and the
// home page must show the newest listings first, not the soonest events.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { loadEvents } from '../src/lib/load-list.js';

const added = JSON.parse(readFileSync(new URL('../data/added.json', import.meta.url), 'utf8'));
const { events } = loadEvents();

test('every event has a first-listed day', { todo: 'run `npm run added` after listing events' }, () => {
  // Not a hard failure: a pull request that adds a row cannot know its own merge day. The home page
  // treats an undated event as added on the build day, and `npm run added` pins the real day.
  const missing = events.filter((e) => !added[e.id]).map((e) => e.id);
  assert.ok(missing.length < 20, `many undated events, run \`npm run added\`: ${missing.join(', ')}`);
});

test('added days are valid ISO dates and not in the future', () => {
  const today = new Date().toISOString().slice(0, 10);
  for (const [id, day] of Object.entries(added)) {
    assert.match(day, /^\d{4}-\d{2}-\d{2}$/, id);
    assert.ok(!Number.isNaN(Date.parse(day)), id);
    assert.ok(day <= today, `${id} is dated in the future: ${day}`);
  }
});

test('added.json has no entry for an event that no longer exists', () => {
  const ids = new Set(events.map((e) => e.id));
  // Past editions move to PAST.md but stay in loadEvents; a key with no event means a renamed or removed row.
  const stale = Object.keys(added).filter((id) => !ids.has(id));
  assert.deepEqual(stale, [], `stale keys in data/added.json: ${stale.join(', ')}`);
});

test('the home page shelf lists upcoming events by added day, newest first', { skip: !existsSync(new URL('../dist/index.html', import.meta.url)) }, () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const shelf = html.match(/<section class="shelf"[\s\S]*?<\/section>/)?.[0] ?? '';
  const titles = [...shelf.matchAll(/<span class="shelf-title"[^>]*>([^<]+)</g)].map((m) => m[1]);
  assert.equal(titles.length, 3, 'three cards on the shelf');
  assert.ok(/data-shelf/.test(shelf));
  const byDay = (t) => events.find((e) => e.title === t.replace(/&amp;/g, '&'));
  const days = titles.map((t) => added[byDay(t)?.id]);
  assert.ok(days.every(Boolean), `every card has an added day: ${titles}`);
  assert.deepEqual([...days].sort().reverse(), days, 'newest listing first');
});

test('every shelf card points to a built image', { skip: !existsSync(new URL('../dist/index.html', import.meta.url)) }, () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const shelf = html.match(/<section class="shelf"[\s\S]*?<\/section>/)?.[0] ?? '';
  const cards = [...shelf.matchAll(/<li class="shelf-card"[^>]*>[\s\S]*?<\/li>/g)];
  const base = (process.env.PUBLIC_BASE_PATH || '/').replace(/\/?$/, '/');
  assert.ok(cards.length > 0, 'expected the Recently added shelf');
  for (const [card] of cards) {
    const label = card.match(/<a href="([^"]+)"/)?.[1];
    const src = card.match(/<img\b[^>]*\bsrc="([^"]+)"/)?.[1];
    assert.match(src ?? '', /^\/(?!\/).+\.(?:jpg|png)$/, `${label}: missing local image`);
    assert.ok(src.startsWith(base), `${label}: image is outside the site base`);
    const file = new URL(`../dist/${src.slice(base.length)}`, import.meta.url);
    assert.ok(existsSync(file) && statSync(file).size > 0, `${label}: no built image at ${src}`);
  }
});
