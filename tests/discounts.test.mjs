import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { validateDiscounts, loadDiscounts, activeDiscount, discountBadge } from '../src/lib/discounts.js';

const ids = new Set(['chaincamp-2027-2027-09-11', 'adopting-bitcoin-cape-town-2027-2027-02-26']);

test('accepts a code-only, a link-only and a percent offer', () => {
  const errors = validateDiscounts({
    'adopting-bitcoin-cape-town-2027-2027-02-26': { code: 'AWESOME', url: 'https://pretix.eu/abct/2027/redeem?voucher=AWESOME' },
    'chaincamp-2027-2027-09-11': { percent: 10, url: 'https://www.chaincamp.cz/?promo=AwesomeBitcoinEvents' },
  }, ids);
  assert.deepEqual(errors, []);
});

test('rejects unknown event ids (orphans after a title or date change)', () => {
  const errors = validateDiscounts({ 'nope-2027-2027-01-01': { code: 'X' } }, ids);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /unknown event/);
});

test('rejects an offer with neither code nor url', () => {
  const errors = validateDiscounts({ 'chaincamp-2027-2027-09-11': { percent: 10 } }, ids);
  assert.match(errors.join('\n'), /code or url/);
});

test('rejects non-https urls, bad percent, bad date, unknown fields', () => {
  const bad = {
    'chaincamp-2027-2027-09-11': { url: 'http://x.example/', percent: 150, valid_until: 'soon', email: 'a@b.c' },
  };
  const text = validateDiscounts(bad, ids).join('\n');
  assert.match(text, /https/);
  assert.match(text, /percent/);
  assert.match(text, /valid_until/);
  assert.match(text, /unknown field/);
});

test('activeDiscount respects valid_until at the exact instant', () => {
  const offers = { 'chaincamp-2027-2027-09-11': { code: 'A', valid_until: '2027-01-01T00:00:00Z' } };
  assert.ok(activeDiscount(offers, 'chaincamp-2027-2027-09-11', new Date('2026-12-31T23:59:59Z')));
  assert.equal(activeDiscount(offers, 'chaincamp-2027-2027-09-11', new Date('2027-01-01T00:00:00Z')), null);
  assert.equal(activeDiscount(offers, 'other', new Date()), null);
});

test('badge shows the percent when known, otherwise a plain label', () => {
  assert.equal(discountBadge({ percent: 10, code: 'A' }), '10% off');
  assert.equal(discountBadge({ code: 'AWESOME' }), 'Discount');
});

test('loadDiscounts returns {} when the file is missing', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'abe-disc-'));
  assert.deepEqual(loadDiscounts(root), {});
  mkdirSync(path.join(root, 'data'));
  writeFileSync(path.join(root, 'data', 'discounts.json'), '{"a":{"code":"X"}}');
  assert.deepEqual(loadDiscounts(root), { a: { code: 'X' } });
});
