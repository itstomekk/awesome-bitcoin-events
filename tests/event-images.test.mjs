// Event pages always show a picture, and a site's own image never lands on an older edition.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { buildModel } from '../src/lib/pages-model.js';
import { heroImage } from '../src/lib/event-image.js';

const model = buildModel({ origin: 'https://awesomebitcoinevents.com/', buildDay: '2026-12-10' });
const events = model.pages.filter((p) => p.kind === 'event').map((p) => p.event);

test('every organizer image in details.json is a local file that exists', () => {
  for (const e of events) {
    const img = e.detail?.image;
    if (!img) continue;
    assert.ok(!/^https?:/i.test(img), `${e.slug}: hotlinked image ${img}`);
    assert.ok(existsSync(path.join(process.cwd(), 'public', img.replace(/^\/+/, ''))), `${e.slug}: missing file ${img}`);
  }
});

test('events that share one link: only the newest edition keeps the site image', () => {
  const byUrl = new Map();
  for (const e of events) byUrl.set(e.url, [...(byUrl.get(e.url) || []), e]);
  for (const [url, group] of byUrl) {
    const withImage = group.filter((e) => e.detail?.image);
    assert.ok(withImage.length <= 1, `${url}: image on ${withImage.map((e) => e.slug).join(', ')}`);
    if (withImage.length) assert.equal(withImage[0], group.reduce((a, b) => (b.start > a.start ? b : a)), `${url}: image is not on the newest edition`);
  }
});

test('hero picks the organizer image first, then the share card', () => {
  const withImage = events.find((e) => e.detail?.image);
  assert.equal(heroImage(withImage).card, false);
  assert.equal(heroImage(withImage).path, withImage.detail.image.replace(/^\/+/, ''));
  const cardOnly = events.find((e) => !e.detail?.image && heroImage(e)?.card);
  assert.ok(cardOnly, 'some event shows its share card');
  assert.match(heroImage(cardOnly).path, /^og\/events\/.+\.(jpg|png)$/);
});
