import test from 'node:test';
import assert from 'node:assert/strict';
import { buildModel } from '../src/lib/pages-model.js';

test('discounts attach only to the corresponding upcoming event edition', () => {
  const model = buildModel({origin:'https://example.com/', buildDay:'2026-12-03'});
  const chain = model.events.find(e => e.id === 'chaincamp-2027-2027-09-11');
  const cape = model.events.find(e => e.id === 'adopting-bitcoin-cape-town-2027-2027-02-26');
  const summit = model.events.find(e => e.id === 'african-bitcoin-circular-economy-summit-2027-2027-02-25');
  assert.equal(chain.discount.percent, 10);
  assert.equal(cape.discount.code, 'AWESOME');
  assert.equal(summit.discount, null);
});

test('past events do not show discounts', () => {
  const model = buildModel({origin:'https://example.com/', buildDay:'2028-01-01'});
  assert.equal(model.events.find(e => e.id === 'chaincamp-2027-2027-09-11').discount, null);
});

test('Bitcoin Bay edition carries the moved date and its 15% code', () => {
  const model = buildModel({origin:'https://example.com/', buildDay:'2026-12-09'});
  const bay = model.events.find(e => e.slug === 'sound-money-soiree-2027');
  assert.equal(bay.start, '2027-04-09');
  assert.equal(bay.end, '2027-04-10');
  assert.equal(bay.discount.code, 'AWESOME');
  assert.equal(bay.discount.percent, 15);
});
