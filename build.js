// Checks every source and writes dist/: index.html with the internships inside, and data.json,
// which the next build reads to know which internships are new. SITE_URL, when set, is the
// live site whose data.json to read; otherwise the last local build is used.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { SOURCES, SOURCE_LINKS } from './sources.js';
import { merge } from './logic.js';

const ROOT = import.meta.dirname;
const DIST = path.join(ROOT, 'dist');
let db = { items: {}, sources: {}, gone: {} };

if (process.env.SITE_URL) {
  const res = await fetch(`${process.env.SITE_URL.replace(/\/$/, '')}/data.json?t=${Date.now()}`, { signal: AbortSignal.timeout(60_000) });
  if (res.ok) db = await res.json();
  else if (res.status !== 404) throw new Error(`Could not read the live data: HTTP ${res.status}`);
} else if (fs.existsSync(path.join(DIST, 'data.json'))) {
  db = JSON.parse(fs.readFileSync(path.join(DIST, 'data.json'), 'utf8'));
}

const now = Date.now();
const results = {};
await Promise.all(Object.entries(SOURCES).map(async ([name, read]) => {
  const prev = Object.fromEntries(Object.values(db.items ?? {}).filter(i => i.source === name).map(i => [i.id, i]));
  const started = Date.now();
  try {
    const items = await read(prev, new Date(now));
    results[name] = { ok: true, items, complete: items.complete ?? true };
    console.log(`  ${name}: ${items.length}${items.complete === false ? ' (partial)' : ''} in ${Math.round((Date.now() - started) / 1000)} s`);
  } catch (err) {
    results[name] = { ok: false, error: err.message };
    console.log(`  ${name}: failed (${err.message})`);
  }
}));
if (!Object.values(results).some(r => r.ok)) throw new Error('Every source failed, so nothing was changed');

const { items, gone, added } = merge(db, results, now);
const sources = {};
for (const [name, r] of Object.entries(results)) {
  const previous = db.sources?.[name] ?? {};
  const count = Object.values(items).filter(i => i.source === name).length;
  sources[name] = r.ok
    ? { ok: true, seenOk: true, count, url: SOURCE_LINKS[name] }
    : { ...previous, ok: false, error: r.error, count, url: SOURCE_LINKS[name] };
}
db = { updated: now, sources, items, gone };

fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'data.json'), JSON.stringify(db));
// The page doesn't need the bookkeeping, only the internships.
const forPage = { updated: now, sources, items: Object.values(items).map(({ detailTried, ...i }) => i) };
let page = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
// The page's scripts go alongside it, named with a hash of their contents so a browser
// never keeps an old copy after a change.
for (const file of fs.readdirSync(path.join(ROOT, 'public'))) {
  if (file === 'index.html') continue;
  const body = fs.readFileSync(path.join(ROOT, 'public', file));
  fs.writeFileSync(path.join(DIST, file), body);
  const hash = crypto.createHash('sha256').update(body).digest('hex').slice(0, 10);
  page = page.replaceAll(`src="${file}"`, `src="${file}?v=${hash}"`);
}
const inline = JSON.stringify(forPage).replace(/</g, '\\u003c');
fs.writeFileSync(path.join(DIST, 'index.html'), page.replace('"__DATA__"', () => inline));
console.log(`${Object.keys(items).length} internships, ${added.length} new`);
