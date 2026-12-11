import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { buildModel } from '../src/lib/pages-model.js';
import { heroImage, posterImage } from '../src/lib/event-image.js';

const events = buildModel({ origin: 'https://awesomebitcoinevents.com/', buildDay: '2026-12-11' }).pages.filter((p) => p.kind === 'event').map((p) => p.event);

test('every event has an event-specific poster, including past events', () => {
  for (const event of events) {
    const poster = posterImage(event);
    assert.ok(poster, `${event.slug} missing poster`);
    assert.ok(poster.path.startsWith('event-images/') || poster.path.startsWith(`og/${event.path}.`), `${event.slug}: ${poster.path}`);
    if (poster.path.startsWith('event-images/')) assert.ok(existsSync(path.join(process.cwd(), 'public', poster.path)));
  }
});

test('Renaissance Rodeo 2027 keeps its action photo and uses the organizer homepage as poster', () => {
  const event = events.find((e) => e.slug === 'renaissance-rodeo-2027');
  assert.ok(event);
  assert.match(heroImage(event).path, /renaissance-rodeo-2027-action/);
  assert.match(posterImage(event).path, /renaissance-rodeo-2027-homepage/);
  assert.notEqual(posterImage(event).path, heroImage(event).path);
});

test('event page renders a poster in addition to a distinct hero', () => {
  const template = readFileSync('src/pages/[...slug].astro', 'utf8');
  assert.match(template, /posterImage\(e\)/);
  assert.match(template, /class="event-poster/);
});
