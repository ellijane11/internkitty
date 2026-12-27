// Reads internships from Simplify's community list on GitHub, Unstop's public search,
// and Internshala's listing pages. Each source returns plain objects that logic.js tidies.
import { stipendFromText, termsAhead } from './logic.js';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(url, opts = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { ...opts, headers: { 'User-Agent': UA, ...opts.headers }, signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
      return res;
    } catch (err) {
      if (attempt >= 3) throw err;
      await sleep(2000 * attempt);
    }
  }
}

const clean = s => String(s ?? '').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const strip = s => clean(String(s ?? '').replace(/<[^>]+>/g, ' '));
const link = u => (/^https?:\/\//i.test(u ?? '') ? u : null);

// Simplify: thousands of internships at companies around the world, mostly in the US.
// The repo is renamed each year (Summer2027-Internships, then Summer2028-...), so try the next ones too.
async function simplify(_prev, now = new Date()) {
  const year = now.getFullYear();
  let list;
  for (const y of [year + 2, year + 1, year]) {
    const res = await fetch(`https://raw.githubusercontent.com/SimplifyJobs/Summer${y}-Internships/dev/.github/scripts/listings.json`,
      { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(120_000) }).catch(() => null);
    if (res?.ok) { list = await res.json(); break; }
  }
  if (!list) throw new Error('could not find the list');
  return list.filter(x => x.active && x.is_visible !== false && termsAhead(x.terms, now)).map(x => ({
    id: `simplify:${x.id}`, source: 'Simplify', title: clean(x.title), company: clean(x.company_name), url: link(x.url),
    locations: (x.locations ?? []).map(clean).filter(Boolean),
    hint: x.category, terms: (x.terms ?? []).filter(t => t && t !== 'N/A'), degrees: x.degrees ?? [],
    sponsorship: /citizen/i.test(x.sponsorship) ? 'US citizens only' : /does not/i.test(x.sponsorship) ? 'No visa sponsorship' : null,
    posted: x.date_posted ? x.date_posted * 1000 : null, deadline: null, stipend: null, duration: null, skills: [],
  }));
}

// Unstop: internships from companies in India, with stipends and apply-by dates.
async function unstop() {
  const seen = new Map();
  for (let page = 1, last = 1; page <= last && page <= 30; page++) {
    const { data } = await (await get(`https://unstop.com/api/public/opportunity/search-result?opportunity=internships&oppstatus=open&per_page=100&page=${page}`)).json();
    last = data.last_page;
    for (const h of data.data) {
      const j = h.jobDetail ?? {};
      const mode = j.type === 'wfh' ? 'remote' : j.type === 'hybrid' ? 'hybrid' : 'office';
      const eligible = (h.filters ?? []).filter(f => f.type === 'eligible').map(f => f.name);
      seen.set(h.id, {
        id: `unstop:${h.id}`, source: 'Unstop', title: clean(h.title), company: clean(h.organisation?.name), url: link(h.seo_url),
        locations: mode === 'remote' ? ['Work from home'] : (j.locations ?? []).map(clean).filter(Boolean), mode, india: true,
        hint: (h.workfunction ?? []).map(w => w.name).join(' '), terms: [],
        degrees: eligible.filter(n => /graduate/i.test(n)).map(n => (/post/i.test(n) ? 'Postgraduate' : 'Undergraduate')),
        stipend: unstopPay(j), duration: null, partTime: j.timing === 'part_time',
        posted: Date.parse(h.approved_date) || null, deadline: h.regnRequirements?.end_regn_dt ?? h.end_date ?? null,
        skills: (h.required_skills ?? []).slice(0, 4).map(s => clean(s.skill_name ?? s.skill)).filter(Boolean),
      });
    }
    await sleep(300);
  }
  return [...seen.values()];
}

function unstopPay(j) {
  if (j.paid_unpaid === 'unpaid') return { text: 'Unpaid', monthly: 0 };
  if (j.not_disclosed || !j.show_salary || !(j.min_salary || j.max_salary)) return j.paid_unpaid === 'paid' ? { text: 'Paid', monthly: null } : null;
  const sym = j.currency === 'fa-rupee' ? '₹' : '';
  const fmt = n => sym + Number(n).toLocaleString('en-IN');
  const range = j.min_salary && j.max_salary && j.min_salary !== j.max_salary ? `${fmt(j.min_salary)} - ${fmt(j.max_salary).replace(sym, '')}` : fmt(j.min_salary || j.max_salary);
  const per = { monthly: '/month', weekly: '/week', yearly: '/year', lumpsum: ' lump sum', lump_sum: ' lump sum' }[j.pay_in] ?? '';
  return stipendFromText(`${range} ${per}`.trim());
}

// Internshala: India's biggest internship site. Its listing pages are read newest first;
// apply-by dates are only on each internship's own page, so those are read for new ones.
export function parseInternshalaPage(html) {
  const cards = html.split(/<div class="container-fluid individual_internship /).slice(1);
  return cards.map(c => {
    const id = c.match(/internshipId="(\d+)"/)?.[1];
    const a = c.match(/<a class="job-title-href"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (!id || !a) return null;
    const where = strip(c.match(/<div class="row-1-item locations">([\s\S]*?)<\/div>/)?.[1]);
    const hybrid = /\(Hybrid\)/i.test(where);
    const locations = where.replace(/\s*\(Hybrid\)/gi, '').split(/,\s*/).filter(Boolean);
    const remote = /work from home/i.test(where);
    return {
      id: `internshala:${id}`, source: 'Internshala', title: strip(a[2]), company: strip(c.match(/<p class="company-name">([\s\S]*?)<\/p>/)?.[1]),
      url: `https://internshala.com${a[1]}`, locations: remote ? ['Work from home'] : locations,
      mode: remote ? 'remote' : hybrid ? 'hybrid' : 'office', india: true, hint: '', terms: [], degrees: [],
      stipend: stipendFromText(strip(c.match(/<span class=['"]stipend['"]>([\s\S]*?)<\/span>/)?.[1])),
      duration: clean(c.match(/ic-16-calendar"><\/i>\s*<span>([^<]*)/)?.[1]) || null,
      partTime: /part[- ]time/i.test(strip(c.match(/<div class="color-labels">([\s\S]*?)<\/div>\s*<\/div>/)?.[1])),
      postedText: strip(c.match(/<div class="status-[a-z-]+"><i[^>]*><\/i><span>([^<]*)<\/span>/)?.[1]),
      skills: [...c.matchAll(/<div class='job_skill'>([^<]*)<\/div>/g)].slice(0, 4).map(m => clean(m[1])),
      deadline: null, posted: null,
    };
  }).filter(Boolean);
}

// The details page carries a JobPosting record with the posting date and the last day to apply (India time).
export function parseInternshalaDetail(html) {
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(m[1]); } catch { continue; }
    for (const d of [data].flat()) {
      if (d?.['@type'] !== 'JobPosting') continue;
      const until = String(d.validThrough ?? '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})/);
      return {
        deadline: until ? `${until[1]}T${until[2]}+05:30` : null,
        posted: /^\d{4}-\d{2}-\d{2}$/.test(d.datePosted) ? Date.parse(`${d.datePosted}T00:00:00+05:30`) : null,
      };
    }
  }
  return null;
}

export function postedFromText(text, now) {
  const t = String(text).toLowerCase();
  if (/just now|few hours|today|hour/.test(t)) return now;
  const n = Number(t.match(/(\d+)/)?.[1] ?? 1);
  if (/day/.test(t)) return now - n * 864e5;
  if (/week/.test(t)) return now - n * 7 * 864e5;
  if (/month/.test(t)) return now - n * 30 * 864e5;
  return null;
}

async function internshala(prev, now = new Date(), { detailLimit = Number(process.env.DETAIL_LIMIT ?? 250) } = {}) {
  const seen = new Map();
  let complete = false;
  for (let page = 1; page <= 250; page++) {
    const html = await (await get(`https://internshala.com/internships/${page > 1 ? `page-${page}/` : ''}`)).text();
    const items = parseInternshalaPage(html);
    const fresh = items.filter(i => !seen.has(i.id));
    if (!fresh.length) { complete = true; break; }  // past the last page, the site repeats it
    for (const i of fresh) seen.set(i.id, i);
    await sleep(700);
  }
  if (seen.size < 50) throw new Error(`only ${seen.size} internships found, so the page layout may have changed`);

  const items = [...seen.values()];
  let looked = 0;
  for (const i of items) {
    const old = prev[i.id];
    if (old?.deadline || old?.detailTried) {
      i.deadline = old.deadline; i.posted = old.posted; i.detailTried = true;
      continue;
    }
    i.posted = old?.posted ?? postedFromText(i.postedText, now.getTime());
    if (looked >= detailLimit) continue;
    looked++;
    try {
      const d = parseInternshalaDetail(await (await get(`${i.url}`)).text());
      if (d) { i.deadline = d.deadline; i.posted = d.posted ?? i.posted; }
      i.detailTried = true;
    } catch { /* try again next time */ }
    await sleep(600);
  }
  for (const i of items) delete i.postedText;
  items.complete = complete;
  return items;
}

export const SOURCES = { Simplify: simplify, Unstop: unstop, Internshala: internshala };
export const SOURCE_LINKS = {
  Simplify: 'https://github.com/SimplifyJobs/Summer2027-Internships',
  Unstop: 'https://unstop.com/internships',
  Internshala: 'https://internshala.com/internships/',
};
