// Date each event was first listed, from git history: `npm run added`.
//
// The list files carry no "added" field, and the Pages build uses a shallow checkout, so the
// dates are computed here and committed in data/added.json. Existing entries are never changed
// (an edit to a row must not bump an event back to the top), so a rerun only adds new events.
// Keyed by the event's own link, the same key data/details.json uses.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { loadEvents } from '../src/lib/load-list.js';

const root = process.cwd();
const file = path.join(root, 'data', 'added.json');
const added = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const { events } = loadEvents();

function firstAdded(url) {
  // -S finds commits where the number of occurrences of the link changes; the oldest is its first listing.
  const out = execFileSync('git', ['log', '--reverse', '--format=%cs', `-S${url}`, '--', 'README.md', 'PAST.md'], { cwd: root, encoding: 'utf8' });
  return out.split(/\r?\n/).find(Boolean) || null;
}

let fresh = 0;
for (const e of events) {
  if (added[e.id]) continue;
  const day = firstAdded(e.url);
  if (!day) continue;
  added[e.id] = day;
  fresh += 1;
}
const sorted = Object.fromEntries(Object.entries(added).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(file, JSON.stringify(sorted, null, 1) + '\n');
console.log(`added.json: ${Object.keys(sorted).length} events, ${fresh} new`);
