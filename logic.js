// Tidies internships from every source into one shape and works out which ones are new.
const DAY = 864e5;

// Simplify names terms like "Summer 2027". Leave out internships whose every term is over.
const TERM_END = { spring: [4, 31], summer: [7, 31], fall: [11, 31], autumn: [11, 31], winter: [3, 30] };
export function termsAhead(terms, now = new Date()) {
  const known = (terms ?? []).map(t => String(t).toLowerCase().match(/^(spring|summer|fall|autumn|winter)\s+(\d{4})$/));
  if (!known.length || known.some(m => !m)) return true;
  return known.some(([, season, year]) => {
    const [month, day] = TERM_END[season];
    return new Date(Number(year), month, day, 23, 59).getTime() >= now.getTime();
  });
}

// "₹ 10,000 - 15,000 /month" -> { text, monthly: 10000 }. monthly is the lowest monthly pay in rupees,
// 0 for unpaid, and null when it can't be compared (performance based, lump sum, other currencies).
export function stipendFromText(text) {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  if (/unpaid/i.test(t)) return { text: 'Unpaid', monthly: 0 };
  const rupees = /₹|\bINR\b|\bRs\.?/i.test(t);
  const first = t.match(/\d[\d,]*/);
  if (!rupees || !first) return { text: t, monthly: null };
  const n = Number(first[0].replace(/,/g, ''));
  const monthly = /\/\s*month/i.test(t) ? n : /\/\s*week/i.test(t) ? n * 4.3 : /\/\s*year/i.test(t) ? n / 12 : null;
  return { text: t, monthly: monthly == null ? null : Math.round(monthly) };
}

// Categories, checked in order: the first that matches the title wins.
const CATEGORIES = [
  ['Campus ambassador', /ambassador|campus (lead|promoter|representative|engagement)|student representative|campus promoter|delegate/i],
  ['HR & operations', /data entry|back office/i],
  ['Hardware & core engineering', /engineer(ing)? trainee/i],
  ['Hardware & core engineering', /design engineer|mechanical design|circuit design|chip design|pcb design|vlsi/i],
  ['Data & AI', /\bdata\b|machine learning|\bml\b|\bai\b|artificial intelligence|deep learning|\bnlp\b|computer vision|\bllm|prompt engineer|generative|analytics|data scien|statistic/i],
  ['Design', /design|\bui\b|\bux\b|graphic|figma|illustrat|animat|video edit|motion|photograph|creative|3d model|architect|fashion|stylist|merchandis/i],
  ['Product', /product manage|product intern|associate product|\bapm\b|product owner|product analyst/i],
  ['Marketing & sales', /marketing|\bseo\b|\bsem\b|social media|\bsales\b|business development|\bbd\b|\bbrand|growth|lead gen|influencer|public relations|\bpr\b|e-?commerce|advertis|campaign|telecall|tele-?sales|partnership|client acquisition|market research|market development|fundrais|outreach|pre-?sales|lead qualif|client servic|client onboard|community manag|\bcrm\b|\bppc\b|promoter/i],
  ['Content & media', /content|writ|copy|editor\b|editing|journalis|report(er|ing)\b|blog|video|podcast|\bmedia\b|anchor|voice|translat|film|youtube|cinematograph|producer|\bhost\b|\bscript/i],
  ['Software & web', /software|develop|\bweb\b|front[- ]?end|back[- ]?end|full[- ]?stack|android|\bios\b|mobile app|flutter|react|node|java|python|php|\.net|devops|cloud|\bsde\b|\bswe\b|programm|coding|\bqa\b|tester|testing|automation|cyber|security|blockchain|wordpress|game dev|salesforce|website|\bsap\b|technical support|network/i],
  ['Software & web', /\bIT\b/],
  ['Hardware & core engineering', /hardware|mechanical|electrical|electronic|\bcivil\b|embedded|chemical engineer|automobile|automotive|robot|manufactur|production|firmware|fpga|asic|semiconductor|circuit|\bcad\b|autocad|solidworks|aerospace|quality engineer|process engineer|site engineer|\biot\b|internet of things|\bengineering\b/i],
  ['Finance & quant', /financ|accounting|accountant|accounts|audit|\btax|investment|equity|banking|\bquant|trading|trader|chartered|\bca\b|articleship|company secretary|valuation|credit|treasury|actuar|wealth|stock/i],
  ['Business & strategy', /business analy|strateg|general management|business op|revenue op|category manage|consult|management trainee|founder|chief of staff|\bmba\b|business operations|project manage|program manage|project coord/i],
  ['HR & operations', /human resource|\bhr\b|recruit|talent|operations|\badmin|office|executive assistant|personal assistant|customer|client success|support|tour guide|travel|shipping|customs|\bstore\b|sourcing|supply chain|logistic|procurement|purchase|inventory|event|hospitality|front desk|coordinator/i],
  ['Law', /\blaw\b|legal|litigation|compliance|advocate|paralegal|patent/i],
  ['Research & science', /research|biolog|chemist|physics|biotech|\blab\b|pharma|clinical|medical|health|psycholog|environment|scien/i],
  ['Teaching', /teach|tutor|education|trainer|faculty|counsel|mentor|subject matter expert/i],
];
// Simplify's own categories, used before the title.
const HINTS = { software: 'Software & web', 'ai/ml/data': 'Data & AI', 'data science, ai & machine learning': 'Data & AI', hardware: 'Hardware & core engineering', quant: 'Finance & quant', product: 'Product', 'product management': 'Product', 'software engineering': 'Software & web' };

export function categoryOf(title, hint = '') {
  const known = HINTS[String(hint).toLowerCase()];
  if (known) return known;
  for (const text of [title, hint]) {
    for (const [name, re] of CATEGORIES) if (re.test(text)) return name;
  }
  return 'Other';
}

const INDIA = /\bindia\b|bengaluru|bangalore|hyderabad|\bpune\b|mumbai|chennai|gurugram|gurgaon|noida|\bdelhi\b|kolkata|ahmedabad|kochi|jaipur|chandigarh|indore|coimbatore/i;
const FOREIGN = /\(([^)]+)\)/;  // Internshala writes places outside India as "Dubai (United Arab Emirates)"

// region: 'india' or 'abroad'. mode: 'office', 'hybrid' or 'remote'.
export function placeOf(raw) {
  const locs = raw.locations ?? [];
  let region;
  if (raw.india) {
    const foreign = l => { const m = l.match(FOREIGN); return m && !/india|hybrid/i.test(m[1]); };
    region = locs.length && locs.every(foreign) ? 'abroad' : 'india';
  } else {
    region = locs.some(l => INDIA.test(l)) ? 'india' : 'abroad';
  }
  const mode = raw.mode ?? (locs.length && locs.every(l => /remote/i.test(l)) ? 'remote' : locs.some(l => /remote/i.test(l)) ? 'hybrid' : 'office');
  return { region, mode };
}

// Unstop gives "2027-01-05T00:00:00+05:30" for a form that closes as 5 January begins,
// so a deadline at midnight in India becomes 23:59:59 the day before.
export function deadlineOf(value) {
  const t = Date.parse(value ?? '');
  if (!t) return null;
  const ist = new Date(t + 5.5 * 36e5);
  const midnight = !ist.getUTCHours() && !ist.getUTCMinutes() && !ist.getUTCSeconds();
  return new Date(midnight ? t - 1000 : t).toISOString();
}

// One tidy internship. Empty fields are left out to keep the page small.
export function normalize(raw) {
  const { region, mode } = placeOf(raw);
  const item = {
    id: raw.id, source: raw.source, title: raw.title, company: raw.company, url: raw.url,
    locations: raw.locations, region, mode, category: categoryOf(raw.title, raw.hint),
    stipend: raw.stipend?.text, pay: raw.stipend?.monthly, duration: raw.duration, partTime: raw.partTime,
    terms: raw.terms, degrees: raw.degrees, sponsorship: raw.sponsorship,
    posted: raw.posted, deadline: deadlineOf(raw.deadline),
    skills: raw.skills, detailTried: raw.detailTried,
  };
  for (const [k, v] of Object.entries(item)) {
    if (v == null || v === false || v === '' || (Array.isArray(v) && !v.length)) delete item[k];
  }
  return item;
}

const expired = (item, now) => item.deadline && Date.parse(item.deadline) < now;

// Merges this check's results into the saved state.
// results: { [source]: { ok: true, items, complete } | { ok: false } }
// Internships from a source's first successful check are the starting point, not news.
// Ones that vanish are remembered for 30 days, so if they come back they aren't news either.
export function merge(db, results, now = Date.now()) {
  const before = db.items ?? {};
  const gone = { ...(db.gone ?? {}) };
  const items = {};
  const added = [];
  for (const [source, r] of Object.entries(results)) {
    const fresh = !db.sources?.[source]?.seenOk;
    const old = Object.values(before).filter(i => i.source === source);
    if (r.ok) {
      for (const raw of r.items) {
        if (!raw.id || !raw.title || !raw.url) continue;
        const item = normalize(raw);
        if (expired(item, now)) continue;
        const prior = before[item.id] ?? gone[item.id];
        item.firstSeen = prior?.firstSeen ?? now;
        if (prior ? prior.baseline : fresh) item.baseline = true;
        if (!prior && !fresh) added.push(item.id);
        delete gone[item.id];
        items[item.id] = item;
      }
    }
    for (const item of old) {
      if (items[item.id] || expired(item, now)) continue;
      // Keep what a failed or partial check couldn't see; otherwise it has closed.
      if (!r.ok || !r.complete) items[item.id] = item;
      else gone[item.id] = { firstSeen: item.firstSeen, baseline: item.baseline, at: now };
    }
  }
  for (const [id, g] of Object.entries(gone)) if (now - g.at > 30 * DAY) delete gone[id];
  return { items, gone, added };
}
