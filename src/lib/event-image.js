// The picture an event page shows. Every event gets one, so no page is left bare:
//   1. the organizer's own image or a screenshot of its page (data/details.json, files in public/event-images/)
//   2. otherwise our own share card (src/og/art + theme.json), the same image a shared link previews.
// `path` is relative to the site base, like the og/ and public/ files it points at.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { hasEventCard } from './event-card.js';

const PUBLIC = path.join(process.cwd(), 'public');

/** @returns {{ path: string, file?: string, card: boolean } | { remote: string, card: false } | null} */
export function heroImage(e) {
  const img = e.detail?.image;
  if (img && /^https?:/i.test(img)) return { remote: img, card: false };
  if (img) {
    const rel = img.replace(/^\/+/, '');
    const file = path.join(PUBLIC, rel);
    if (existsSync(file)) return { path: rel, file, card: false };
  }
  if (hasEventCard(e.slug)) return { path: `og/${e.path}.jpg`, card: true };
  // A brand-new event has no art yet: its typographic card (upcoming events only) still fills the slot.
  if (e.indexable) return { path: `og/${e.path}.png`, card: true };
  return null;
}

// Prefer an edition-specific organizer poster; otherwise show our event share card.
export function posterImage(e) {
  const poster = e.detail?.poster?.replace(/^\/+/, '');
  if (poster && existsSync(path.join(PUBLIC, poster))) return { path: poster, card: false };
  if (hasEventCard(e.slug)) return { path: `og/${e.path}.jpg`, card: true };
  if (e.indexable) return { path: `og/${e.path}.png`, card: true };
  return null;
}
