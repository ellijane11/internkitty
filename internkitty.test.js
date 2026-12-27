import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stipendFromText, termsAhead, categoryOf, placeOf, merge, deadlineOf } from './logic.js';
import { parseInternshalaPage, parseInternshalaDetail, postedFromText } from './sources.js';

const DAY = 864e5;

test('stipends become monthly rupees when they can be compared', () => {
  assert.deepEqual(stipendFromText('₹ 10,000 - 15,000 /month'), { text: '₹ 10,000 - 15,000 /month', monthly: 10000 });
  assert.equal(stipendFromText('₹ 1,00,000 /month').monthly, 100000);
  assert.equal(stipendFromText('₹ 2,000 /week').monthly, 8600);
  assert.equal(stipendFromText('Unpaid').monthly, 0);
  assert.equal(stipendFromText('Performance Based').monthly, null);
  assert.equal(stipendFromText('₹ 10,000 lump sum').monthly, null);
  assert.equal(stipendFromText('AED 3,000 /month').monthly, null);
  assert.equal(stipendFromText(''), null);
});

test('internships whose every term is over are left out', () => {
  const now = new Date('2026-12-22T12:00:00');
  assert.equal(termsAhead(['Summer 2026'], now), false);
  assert.equal(termsAhead(['Summer 2026', 'Summer 2027'], now), true);
  assert.equal(termsAhead(['Fall 2026'], now), true);
  assert.equal(termsAhead(['Winter 2026'], now), false);
  assert.equal(termsAhead([], now), true);
  assert.equal(termsAhead(['N/A'], now), true);
});

test('fields come from the title, with Simplify\'s own category first', () => {
  assert.equal(categoryOf('Data Entry'), 'HR & operations');
  assert.equal(categoryOf('Data Science'), 'Data & AI');
  assert.equal(categoryOf('JavaScript Development'), 'Software & web');
  assert.equal(categoryOf('Salesforce Developer'), 'Software & web');
  assert.equal(categoryOf('Business Development (Sales)'), 'Marketing & sales');
  assert.equal(categoryOf('Social Media Marketing'), 'Marketing & sales');
  assert.equal(categoryOf('Content Writing'), 'Content & media');
  assert.equal(categoryOf('UI/UX Design'), 'Design');
  assert.equal(categoryOf('Mechanical Design Engineer'), 'Hardware & core engineering');
  assert.equal(categoryOf('Company Secretary (CS)'), 'Finance & quant');
  assert.equal(categoryOf('IT Support'), 'Software & web');
  assert.equal(categoryOf('Research Intern', 'Hardware'), 'Hardware & core engineering');
  assert.equal(categoryOf('Intern', 'B2B Sales'), 'Marketing & sales');
  assert.equal(categoryOf('Campus Ambassador Internship'), 'Campus ambassador');
  assert.equal(categoryOf('Market Development'), 'Marketing & sales');
  assert.equal(categoryOf('Graduate Engineer Trainee'), 'Hardware & core engineering');
  assert.equal(categoryOf('General Management'), 'Business & strategy');
  assert.equal(categoryOf('Something unusual'), 'Other');
});

test('places: India sites count as India unless every place is abroad', () => {
  assert.deepEqual(placeOf({ india: true, locations: ['Mumbai'], mode: 'office' }), { region: 'india', mode: 'office' });
  assert.deepEqual(placeOf({ india: true, locations: ['Dubai (United Arab Emirates)'], mode: 'hybrid' }), { region: 'abroad', mode: 'hybrid' });
  assert.equal(placeOf({ india: true, locations: ['Delhi', 'Gujrat (Pakistan)'] }).region, 'india');
  assert.deepEqual(placeOf({ locations: ['Bengaluru, Karnataka, India'] }), { region: 'india', mode: 'office' });
  assert.deepEqual(placeOf({ locations: ['Remote in USA'] }), { region: 'abroad', mode: 'remote' });
  assert.deepEqual(placeOf({ locations: ['NYC', 'Remote in USA'] }), { region: 'abroad', mode: 'hybrid' });
});

const CARD = (id, title, where, stipend, posted, icon = 'ic-16-map-pin') => `<div class="container-fluid individual_internship logged_out_jd_summary" id="individual_internship_${id}" internshipId="${id}" employment_type="internship">
  <h2 class="job-internship-name"><a class="job-title-href" id="job_title" href="/internship/detail/${id}-x" target="_blank">${title}</a></h2>
  <div class="heading_6 company_name"><div class="company_and_premium"><p class="company-name">
    Acme &amp; Co    </p></div></div>
  <div class="row-1-item locations"><i class="${icon}"></i><span><a>${where}</a></span></div>
  <div class="row-1-item"><i class="ic-16-money"></i><span class='stipend'>${stipend}</span></div>
  <div class="row-1-item"><i class="ic-16-calendar"></i><span>3 Months</span></div>
  <div class="job_skills"><div class="skill_container"><div class='job_skill'>Python</div></div><div class="skill_container"><div class='job_skill'>SQL</div></div></div>
  <div class="color-labels"><div class="status-success"><i class="ic-16-reschedule"></i><span>${posted}</span></div></div>
</div>`;

test('Internshala listing cards and detail pages are read', () => {
  const html = CARD(1, 'Data Science', 'Bangalore (Hybrid)', '₹ 15,000 - 20,000 /month', 'Just now')
    + CARD(2, 'Content Writing', 'Work from home', 'Unpaid', '2 weeks ago', 'ic-16-home');
  const [a, b] = parseInternshalaPage(html);
  assert.equal(a.id, 'internshala:1');
  assert.equal(a.company, 'Acme & Co');
  assert.equal(a.url, 'https://internshala.com/internship/detail/1-x');
  assert.deepEqual(a.locations, ['Bangalore']);
  assert.equal(a.mode, 'hybrid');
  assert.equal(a.stipend.monthly, 15000);
  assert.equal(a.duration, '3 Months');
  assert.deepEqual(a.skills, ['Python', 'SQL']);
  assert.equal(a.postedText, 'Just now');
  assert.equal(b.mode, 'remote');
  assert.deepEqual(b.locations, ['Work from home']);
  assert.equal(b.stipend.monthly, 0);

  const detail = '<script type="application/ld+json">{"@context":"https://schema.org","@type":"JobPosting","datePosted":"2026-12-21","validThrough":"2027-01-20 23:59:59"}</script>';
  assert.deepEqual(parseInternshalaDetail(detail), { deadline: '2027-01-20T23:59:59+05:30', posted: Date.parse('2026-12-21T00:00:00+05:30') });
  assert.equal(parseInternshalaDetail('<p>nothing</p>'), null);

  const now = Date.parse('2026-12-22T12:00:00Z');
  assert.equal(postedFromText('Few hours ago', now), now);
  assert.equal(postedFromText('3 days ago', now), now - 3 * DAY);
  assert.equal(postedFromText('2 weeks ago', now), now - 14 * DAY);
});

const raw = (id, extra = {}) => ({ id: `s:${id}`, source: 'S', title: `Intern ${id}`, company: 'Co', url: `https://x.test/${id}`, locations: ['Pune'], india: true, ...extra });

test('the first check is the starting point; later additions are new', () => {
  const t0 = Date.parse('2026-12-01T00:00:00Z');
  let db = { items: {}, sources: {}, gone: {} };
  let r = merge(db, { S: { ok: true, complete: true, items: [raw(1), raw(2)] } }, t0);
  assert.deepEqual(r.added, []);
  assert.ok(Object.values(r.items).every(i => i.baseline && i.firstSeen === t0));

  db = { items: r.items, sources: { S: { seenOk: true } }, gone: r.gone };
  r = merge(db, { S: { ok: true, complete: true, items: [raw(1), raw(2), raw(3)] } }, t0 + DAY);
  assert.deepEqual(r.added, ['s:3']);
  assert.equal(r.items['s:3'].baseline, undefined);
  assert.equal(r.items['s:1'].firstSeen, t0);
});

test('closed, expired, failed and partial checks are handled', () => {
  const t0 = Date.parse('2026-12-01T00:00:00Z');
  const sources = { S: { seenOk: true } };
  let r = merge({ items: {}, sources, gone: {} }, { S: { ok: true, complete: true, items: [raw(1), raw(2), raw(3, { deadline: '2026-12-03T00:00:00+05:30' })] } }, t0);
  assert.equal(r.items['s:3'].deadline, '2026-12-02T18:29:59.000Z');
  assert.equal(deadlineOf('2027-01-20T23:59:59+05:30'), '2027-01-20T18:29:59.000Z');
  assert.equal(deadlineOf(null), null);

  // A failed check keeps everything; a partial one keeps what it didn't see.
  let next = merge({ items: r.items, sources, gone: r.gone }, { S: { ok: false } }, t0 + DAY);
  assert.equal(Object.keys(next.items).length, 3);
  next = merge({ items: r.items, sources, gone: r.gone }, { S: { ok: true, complete: false, items: [raw(1)] } }, t0 + DAY);
  assert.equal(Object.keys(next.items).length, 3);

  // A complete check drops what's gone, and past apply-by dates go too.
  next = merge({ items: r.items, sources, gone: r.gone }, { S: { ok: true, complete: true, items: [raw(1), raw(3, { deadline: '2026-12-03T00:00:00+05:30' })] } }, t0 + 5 * DAY);
  assert.deepEqual(Object.keys(next.items), ['s:1']);
  assert.ok(next.gone['s:2']);

  // Coming back within 30 days isn't news.
  const back = merge({ items: next.items, sources, gone: next.gone }, { S: { ok: true, complete: true, items: [raw(1), raw(2)] } }, t0 + 6 * DAY);
  assert.deepEqual(back.added, []);
  assert.equal(back.items['s:2'].firstSeen, r.items['s:2'].firstSeen);
});

// ---------- Resume matching, tailoring and the streak (public/match.js) ----------
await import('./public/match.js');
const M = globalThis.Match;
const RESUME = [
  'Asha K', 'asha@example.com | github.com/asha',
  'Experience',
  'Web Intern, Example Labs Jan – Mar 2026',
  'Bengaluru | GitHub',
  '• Built a dashboard in React and Node.js used by 40 staff',
  '• Wrote REST APIs with Express and MongoDB, with anti-',
  'fraud checks',
  'Projects',
  'Quiz App | Python, Flask, SQLite [GitHub]',
  '• Made a quiz site with Flask and SQLite',
  '• Helped add login with JWT',
  'Skills',
  'Languages: Python, JavaScript, Java',
  'Tools: Git, Figma',
];

test('a resume becomes skills, sections and project blocks', () => {
  const p = M.parseResume(RESUME);
  assert.deepEqual(p.sections, ['Top', 'Experience', 'Projects', 'Skills']);
  assert.deepEqual(p.blocks.map(b => b.name), ['Web Intern', 'Quiz App']);
  assert.deepEqual(p.blocks[0].sub, ['Bengaluru | GitHub']);
  assert.equal(p.blocks[0].bullets[1], 'Wrote REST APIs with Express and MongoDB, with anti-fraud checks');
  for (const k of ['react', 'node', 'express', 'mongodb', 'flask', 'python', 'java', 'git', 'auth']) assert.ok(p.written.has(k), k);
  assert.ok(!p.written.has('html') && p.have.has('html'), 'React implies HTML');
  assert.ok(p.have.has('fullstack'));
  assert.equal(p.fit['Software & web'], 1);
});

test('skill words are told apart', () => {
  assert.ok(!M.extract('JavaScript').has('java'));
  assert.ok(M.extract('Java, Python').has('java'));
  assert.ok(!M.extract('Node.js').has('javascript'));
  assert.ok(!M.extract('React Native').has('react'));
  assert.ok(!M.extract('an Android-friendly PWA').has('android'));
  assert.ok(!M.extract('a tamper-evident audit trail').has('finance'));
});

test('internships that fit the resume score higher', () => {
  const p = M.parseResume(RESUME);
  const web = { title: 'Full Stack Development', category: 'Software & web', skills: ['React', 'Node.js', 'MongoDB'] };
  const flutter = { title: 'Flutter Developer', category: 'Software & web', skills: ['Flutter', 'Dart'] };
  const sales = { title: 'Business Development (Sales)', category: 'Marketing & sales', skills: ['Sales'] };
  const senior = { ...web, title: 'Senior Full Stack Engineer' };
  assert.ok(M.score(web, p) >= 85);
  assert.ok(M.score(flutter, p) < M.score(web, p));
  assert.ok(M.score(sales, p) < 30);
  assert.ok(M.score(senior, p) <= M.score(web, p) - 20);
});

test('today\'s picks leave out applied, closed, visa-limited and repeat companies', () => {
  const p = M.parseResume(RESUME);
  const now = Date.parse('2026-12-27T10:00:00Z');
  const base = { category: 'Software & web', skills: ['React', 'Node.js'], region: 'india', pay: 15000, stipend: '₹15,000 /month' };
  const items = [
    { ...base, id: 'a', title: 'Web Development', company: 'One' },
    { ...base, id: 'b', title: 'Web Development', company: 'One' },
    { ...base, id: 'c', title: 'React Developer', company: 'Two', mark: 'applied' },
    { ...base, id: 'd', title: 'React Developer', company: 'Three', deadline: '2026-12-01T00:00:00Z' },
    { ...base, id: 'e', title: 'Software Engineer Intern', company: 'Four', region: 'abroad', sponsorship: 'US citizens only' },
    { ...base, id: 'f', title: 'Frontend Intern', company: 'Five', deadline: '2026-12-28T18:00:00Z' },
  ];
  const picks = M.rankForToday(items, p, { now });
  assert.deepEqual(picks.map(x => x.item.id).sort(), ['a', 'f']);
  assert.ok(picks.find(x => x.item.id === 'f').why.includes('Closes soon'));
});

test('tailoring says what to add, what is missing and which project to lead with', () => {
  const p = M.parseResume(RESUME);
  const t = M.tailor({ title: 'Frontend Developer', category: 'Software & web', skills: ['React', 'HTML', 'TypeScript'] }, p);
  assert.ok(t.written.includes('react'));
  assert.ok(t.implied.includes('html'));
  assert.ok(t.missing.includes('typescript'));
  assert.equal(t.blocks[0].name, 'Web Intern');
  assert.match(t.headline, /^Front-end developer · React/);
  assert.ok(t.tips.some(x => /weakly|strong verb/i.test(x)), 'flags "Helped" as a weak start');
  const jd = 'We use Storybook daily. Storybook experience is a plus. React and Redux.';
  assert.ok(M.tailor({ title: 'Frontend Developer', category: 'Software & web' }, p, jd).repeated.includes('storybook'));
  assert.match(M.aiPrompt({ title: 'X', company: 'Y', url: 'https://e.com' }, p), /do not invent/);
});

test('the streak counts days in a row, from today or yesterday', () => {
  const at = s => ({ at: new Date(s).getTime() });
  const now = new Date('2026-12-27T20:00:00').getTime();
  assert.equal(M.streak([], now).current, 0);
  const s = M.streak([at('2026-12-25T10:00'), at('2026-12-26T09:00'), at('2026-12-26T22:00'), at('2026-12-20T10:00'), at('2026-12-21T10:00'), at('2026-12-22T10:00')], now);
  assert.equal(s.current, 2);  // today not done yet, so it counts back from yesterday
  assert.equal(s.best, 3);
  assert.equal(s.doneToday, false);
  const t = M.streak([at('2026-12-26T09:00'), at('2026-12-27T08:00')], now);
  assert.equal(t.current, 2);
  assert.equal(t.today, 1);
  assert.equal(M.streak([at('2026-12-24T10:00')], now).current, 0);
});

test('every certificate and prep link is a web link, and tags are known skills', async () => {
  await import('./public/guide.js');
  const G = globalThis.Guide;
  for (const c of G.CERTS) {
    assert.match(c.url, /^https:\/\//, c.id);
    for (const t of c.tags) assert.ok(M.SKILLS.has(t), `${c.id}: ${t}`);
  }
  for (const s of G.PREP) for (const [url] of [...s.videos, ...s.links]) assert.match(url, /^https:\/\//);
  for (const k of Object.keys(G.SKILL_QUESTIONS)) assert.ok(M.SKILLS.has(k), k);
});
