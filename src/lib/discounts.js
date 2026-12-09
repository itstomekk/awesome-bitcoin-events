// Organizer discounts shown on event pages and as a marker in the list.
// data/discounts.json is public and reviewed by hand, keyed by the exact event id
// (title slug + start date). Private emails and correspondence never go in it.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const FIELDS = new Set(['code', 'url', 'percent', 'note', 'valid_until']);

export function loadDiscounts(root = process.cwd()) {
  const fullPath = path.join(root, 'data', 'discounts.json');
  return existsSync(fullPath) ? JSON.parse(readFileSync(fullPath, 'utf8')) : {};
}

// Returns a list of error strings. `eventIds` is a Set of every known event id.
export function validateDiscounts(discounts, eventIds) {
  const errors = [];
  for (const [id, offer] of Object.entries(discounts)) {
    const at = `data/discounts.json "${id}"`;
    if (!eventIds.has(id)) { errors.push(`${at}: unknown event id (did the title or date change?)`); continue; }
    if (!offer || typeof offer !== 'object') { errors.push(`${at}: must be an object`); continue; }
    for (const key of Object.keys(offer)) if (!FIELDS.has(key)) errors.push(`${at}: unknown field "${key}"`);
    if (!offer.code && !offer.url) errors.push(`${at}: needs a code or url`);
    if (offer.code !== undefined && (typeof offer.code !== 'string' || !offer.code.trim())) errors.push(`${at}: code must be a non-empty string`);
    if (offer.url !== undefined && !/^https:\/\/[^\s]+$/.test(offer.url)) errors.push(`${at}: url must be https://`);
    if (offer.percent !== undefined && !(Number.isFinite(offer.percent) && offer.percent > 0 && offer.percent <= 100)) errors.push(`${at}: percent must be a number from 1 to 100`);
    if (offer.valid_until !== undefined && !(typeof offer.valid_until === 'string' && /(Z|[+-]\d\d:\d\d)$/.test(offer.valid_until) && !Number.isNaN(Date.parse(offer.valid_until)))) {
      errors.push(`${at}: valid_until must be an ISO date-time with a timezone, like 2027-01-31T23:59:59Z`);
    }
  }
  return errors;
}

// The offer for this event, or null when there is none or it has expired at `now`.
export function activeDiscount(discounts, id, now = new Date()) {
  const offer = discounts[id];
  if (!offer) return null;
  if (offer.valid_until && now.getTime() >= Date.parse(offer.valid_until)) return null;
  return offer;
}

// Plain-text summary for event pages and Markdown copies, like "10% off, code AWESOME".
export function discountSummary(offer) {
  const parts = [];
  if (offer.percent) parts.push(`${offer.percent}% off`);
  if (offer.code) parts.push(`code ${offer.code}`);
  if (offer.note) parts.push(offer.note);
  return parts.length ? parts.join(', ') : 'Discount for our audience';
}

// Short text for the list marker: the amount when we know it, else a plain label.
export function discountBadge(offer) {
  return offer.percent ? `${offer.percent}% off` : 'Discount';
}
