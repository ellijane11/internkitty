// Today's picks and the apply streak, tailoring a resume to an internship, interview prep,
// certificates, and the resume itself. Runs after the page's main script and uses its
// helpers ($, esc, store, items, card, render). Everything stays in this browser.
(() => {
  const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
  const PICKS = 5;
  const MILESTONES = [[1, 'First paw'], [3, 'Kitten'], [7, 'Curious cat'], [14, 'Alley cat'], [30, 'Top cat'], [60, 'Lion'], [100, 'Legend']];
  const plural = (n, word) => `${n.toLocaleString('en-IN')} ${word}${n === 1 ? '' : 's'}`;

  // ---------- Resume ----------
  let resume = store.get('-resume', null);  // { name, at, pages, lines, links }
  let profile = null;
  function loadProfile() {
    profile = resume?.lines?.length ? Match.parseResume(resume.lines) : null;
    for (const i of items) delete i._m;
  }
  const matchOf = i => (profile ? (i._m ??= Match.score(i, profile)) : null);

  async function readPdf(file) {
    const pdfjs = await import(`${PDFJS}pdf.min.mjs`);
    pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS}pdf.worker.min.mjs`;
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const lines = [];
    const links = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const { items: parts } = await page.getTextContent();
      // Put text pieces into rows by height on the page, then left to right.
      const rows = [];
      for (const it of parts) {
        if (!it.str || !it.str.trim()) continue;
        const [x, y] = [it.transform[4], it.transform[5]];
        let row = rows.find(r => Math.abs(r.y - y) < Math.max(2, (it.height || 10) * 0.5));
        if (!row) rows.push(row = { y, parts: [] });
        row.parts.push({ x, s: it.str, w: it.width });
      }
      rows.sort((a, b) => b.y - a.y);
      for (const r of rows) {
        r.parts.sort((a, b) => a.x - b.x);
        let line = '';
        let end = null;
        for (const part of r.parts) {
          if (end != null && part.x - end > 1.5 && !/\s$/.test(line) && !/^\s/.test(part.s)) line += ' ';
          line += part.s;
          end = part.x + part.w;
        }
        Object.assign(r, { text: line.replace(/\s+/g, ' ').trim(), left: r.parts[0].x, right: end });
      }
      // Many resumes draw bullets as shapes, so they aren't in the text. An indented line starts a
      // bullet, unless it carries on the line above: same indent, and its first word wouldn't
      // have fitted in the space left at the end of that line.
      const minX = Math.min(...rows.map(r => r.left));
      const maxX = Math.max(...rows.map(r => r.right));
      const nearFull = r => r.right > maxX - (maxX - minX) * 0.15;
      const firstWord = r => ((r.text.split(' ')[0].length + 1) * (r.right - r.left)) / Math.max(1, r.text.length);
      let prev = null;
      for (const r of rows) {
        const indented = r.left > minX + 4;
        if (indented && prev && prev.left > minX + 4 && Math.abs(r.left - prev.left) < 2 && nearFull(prev) && firstWord(r) > maxX - prev.right) {
          lines[lines.length - 1] += /-$/.test(lines[lines.length - 1]) ? r.text : ` ${r.text}`;
        } else {
          lines.push(indented && !/^[•·▪●◦\-–*]/.test(r.text) ? `• ${r.text}` : r.text);
        }
        prev = r;
      }
      for (const a of await page.getAnnotations()) if (a.url) links.push(a.url);
    }
    return { pages: doc.numPages, lines: lines.filter(Boolean), links };
  }

  function saveResume(r) {
    resume = r;
    store.set('-resume', r);
    store.set('-picks', null);
    loadProfile();
  }

  // ---------- Apply log and streak ----------
  let log = store.get('-log', null);  // [{ at, id, title, company, url }]
  if (!log) {
    // Start from internships already marked Applied before the streak existed.
    log = items.filter(i => i.mark === 'applied' && i.markedAt).map(i => ({ at: i.markedAt, id: i.id, title: i.title, company: i.company, url: i.url }));
    store.set('-log', log);
  }
  const saveLog = () => store.set('-log', log);
  const goal = () => store.get('-goal', 1);

  function onMark(i, mark, before) {
    if (mark === 'applied' && before !== 'applied') log.push({ at: Date.now(), id: i.id, title: i.title, company: i.company, url: i.url });
    if (before === 'applied' && mark !== 'applied') log = log.filter(e => e.id !== i.id);
    saveLog();
    nav();
  }

  // ---------- Views ----------
  const VIEWS = { today: renderToday, jobs: () => render(), prep: renderPrep, certs: renderCerts, check: () => Checker.render(), profile: renderResume };
  let view = 'today';
  function go(v, push = true) {
    if (v === 'resume') v = 'profile';  // the old name for the profile view, in saved links
    if (!VIEWS[v]) v = 'today';
    view = v;
    for (const k of Object.keys(VIEWS)) $(`v-${k}`).hidden = k !== v;
    nav();
    VIEWS[v]();
    if (push && location.hash !== `#${v}`) history.replaceState(null, '', `#${v}`);
  }
  function nav() {
    const s = Match.streak(log);
    const badge = { today: s.current ? `<span class="badge${s.doneToday ? '' : ' due'}">${s.current}</span>` : '',
      profile: !resume ? '<span class="badge due" title="Add your resume">!</span>' : log.length ? `<span class="badge" title="Applications">${log.length}</span>` : '' };
    $('views').innerHTML = [['today', 'Today'], ['jobs', 'Internships'], ['prep', 'Interview prep'], ['certs', 'Certificates'], ['check', 'Legit check'], ['profile', 'Profile']]
      .map(([k, name]) => `<button data-view="${k}" aria-current="${k === view ? 'page' : 'false'}">${name}${badge[k] ?? ''}</button>`).join('');
  }
  $('views').onclick = e => { const b = e.target.closest('[data-view]'); if (b) { go(b.dataset.view); scrollTo({ top: 0 }); } };
  addEventListener('hashchange', () => go(location.hash.slice(1), false));

  // ---------- Today ----------
  function picksFor() {
    const day = Match.dayKey(Date.now());
    const prefs = store.get('-pickprefs', { where: 'india', paid: false });
    const key = JSON.stringify(prefs);
    let saved = store.get('-picks', null);
    if (!saved || saved.day !== day || saved.prefs !== key || saved.resumeAt !== resume.at) saved = { day, prefs: key, resumeAt: resume.at, ids: [], skipped: [] };
    const ranked = Match.rankForToday(items, profile, { prefs, exclude: new Set(saved.skipped), scoreOf: matchOf });
    const byId = new Map(ranked.map(p => [p.item.id, p]));
    const appliedToday = new Set(log.filter(e => Match.dayKey(e.at) === day).map(e => e.id));
    const out = [];
    for (const id of saved.ids) {
      const i = items.find(x => x.id === id);
      if (byId.has(id)) out.push(byId.get(id));
      else if (i && appliedToday.has(id)) out.push({ item: i, match: matchOf(i), why: [] });
    }
    for (const p of ranked) {
      if (out.length >= PICKS) break;
      if (!out.some(o => o.item.id === p.item.id)) out.push(p);
    }
    saved.ids = out.map(p => p.item.id);
    store.set('-picks', saved);
    return { picks: out, total: ranked.length, prefs };
  }

  function heatmap(days) {
    const counts = {};
    for (const e of log) { const k = Match.dayKey(e.at); counts[k] = (counts[k] ?? 0) + 1; }
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7 * 17 - today.getDay(), 12);
    const cells = [];
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const k = Match.dayKey(d);
      const n = counts[k] ?? 0;
      cells.push(`<i class="l${Math.min(n, 3)}" title="${esc(d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }))}: ${n ? plural(n, 'application') : 'none'}"></i>`);
    }
    return `<div class="heat" aria-label="Applications over the last 18 weeks">${cells.join('')}</div>
      <div class="heat-key"><span>18 weeks ago</span><span>Less <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i> More</span></div>`;
  }

  function streakCard() {
    const s = Match.streak(log);
    const g = goal();
    const msg = s.doneToday
      ? (s.today >= g ? `Done for today. ${s.current > 1 ? `That's ${s.current} days in a row.` : 'Day one of your streak.'} Come back tomorrow.` : `${s.today} of ${g} today. One more keeps the goal.`)
      : s.current ? `Apply to one internship today to make it ${s.current + 1} days.`
      : s.best ? `Your streak reset. Start a new one today. Your best is ${plural(s.best, 'day')}.`
      : 'Apply to one internship today to start your streak.';
    const next = MILESTONES.find(([n]) => n > s.current);
    const earned = MILESTONES.filter(([n]) => n <= s.best);
    const week = log.filter(e => Date.now() - e.at < 7 * DAY).length;
    const remind = new URLSearchParams({
      action: 'TEMPLATE', text: 'Apply to one internship (Internkitty)', recur: 'RRULE:FREQ=DAILY',
      dates: (() => { const d = new Date(); const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; return `${ymd}T190000/${ymd}T191500`; })(),
      details: `Keep your streak going.\n${/^https?:/.test(location.href) ? location.href.split('#')[0] + '#today' : ''}`,
    });
    return `<div class="streak">
      <div class="streak-main">
        <div class="streak-num${s.doneToday ? ' lit' : ''}"><b>${s.current}</b><span>day streak</span></div>
        <div>
          <p class="streak-msg">${msg}</p>
          <div class="goal"><div style="width:${Math.min(100, (s.today / g) * 100)}%"></div></div>
          <p class="stats"><span>Today <b>${s.today}</b> (goal ${g})</span><span>This week <b>${week}</b></span><span>Best streak <b>${plural(s.best, 'day')}</b></span><span>All time <b>${log.length}</b></span></p>
          ${next ? `<p class="muted">${plural(next[0] - s.current, 'more day')} to <b>${next[1]}</b> (${next[0]}-day streak).</p>` : ''}
          ${earned.length ? `<div class="chips">${earned.map(([n, name]) => `<span class="chip sun" title="${n}-day streak">${name}</span>`).join('')}</div>` : ''}
        </div>
      </div>
      ${heatmap()}
      <div class="streak-tools">
        <label>Daily goal <select id="goal">${[1, 2, 3, 5].map(n => `<option value="${n}"${n === g ? ' selected' : ''}>${plural(n, 'application')}</option>`).join('')}</select></label>
        <a class="btn" href="https://calendar.google.com/calendar/render?${remind}" target="_blank" rel="noopener noreferrer">Add a daily reminder</a>
      </div>
    </div>`;
  }

  // One application: when, what and where, newest first. Today shows the latest few, Profile all.
  function appRow(e) {
    const i = e.id ? items.find(x => x.id === e.id) : null;
    const url = e.url || i?.url;
    const title = url ? `<a href="${esc(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${esc(e.title)}</a>` : `<b>${esc(e.title)}</b>`;
    const where = i?.source ? `${esc(e.company)}, on ${esc(i.source)}` : e.id ? esc(e.company) : `${esc(e.company)}, logged by you`;
    const closed = i && (i.closed || (i.deadline && Date.parse(i.deadline) < Date.now()));
    return `<li><span class="when" title="${esc(new Date(e.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }))}">${esc(date(e.at))}</span>
      <span class="what">${title}<span>${where}</span></span>
      ${closed ? '<span class="chip">Listing closed</span>' : ''}
      <button class="btn" data-unlog="${e.at}" title="Remove from your applications">Undo</button></li>`;
  }

  // Takes an application off the log. One marked here also loses its Applied mark.
  function unlog(at) {
    const entry = log.find(x => x.at === at);
    log = log.filter(x => x.at !== at);
    saveLog();
    const i = entry?.id && items.find(x => x.id === entry.id);
    if (i?.mark === 'applied') setMark(i, null);
    nav();
  }

  function renderToday() {
    const parts = [streakCard()];
    if (!profile) {
      parts.push(`<div class="empty"><b>Upload your resume to get daily picks</b>Internkitty reads it in this browser, picks internships that fit, and shows how to tailor your resume for each one.<br><button class="btn main" data-view="profile">Upload my resume</button></div>`);
    } else {
      const { picks, total, prefs } = picksFor();
      parts.push(`<div class="head"><h2>Today's picks for you</h2><p>${picks.length ? `The best of ${total.toLocaleString('en-IN')} open internships that fit your resume. New picks every day.` : ''}</p></div>
        <div class="filters picks-prefs">
          <select id="pp-where" aria-label="Where"><option value="india">In India, including work from home</option><option value="any"${prefs.where === 'any' ? ' selected' : ''}>Anywhere I can apply (no visa limits)</option></select>
          <label class="check"><input type="checkbox" id="pp-paid"${prefs.paid ? ' checked' : ''}> Paid only</label>
          <button class="btn" id="reroll">Show different picks</button>
        </div>`);
      parts.push(picks.length
        ? `<div class="grid">${picks.map(p => card(p.item, `${p.why.length ? `<p class="why">${p.why.map(w => `<span>${esc(w)}</span>`).join('')}</p>` : ''}`)).join('')}</div>`
        : '<div class="empty"><b>No picks with these settings</b>Try "Anywhere" or turn off Paid only. If you\'ve skipped a lot today, picks start fresh tomorrow.</div>');
    }
    parts.push(`<details class="box"><summary>Applied somewhere else? Log it for your streak</summary>
      <form id="extlog" class="filters"><input name="title" placeholder="Role, such as Backend intern" required aria-label="Role"><input name="company" placeholder="Company" required aria-label="Company"><button class="btn main">Log application</button></form></details>`);
    if (log.length) {
      const recent = [...log].sort((x, y) => y.at - x.at).slice(0, 5);
      parts.push(`<div class="head"><h2>Recent applications</h2></div><ul class="applist">${recent.map(appRow).join('')}</ul>
        ${log.length > recent.length ? `<p class="seeall"><button class="btn" data-view="profile">See all ${log.length} in your profile</button></p>` : ''}`);
    }
    $('v-today').innerHTML = parts.join('');
  }

  $('v-today').addEventListener('change', e => {
    if (e.target.id === 'goal') { store.set('-goal', +e.target.value); renderToday(); }
    if (e.target.id === 'pp-where' || e.target.id === 'pp-paid') {
      store.set('-pickprefs', { where: $('pp-where').value, paid: $('pp-paid').checked });
      renderToday();
    }
  });
  $('v-today').addEventListener('submit', e => {
    if (e.target.id !== 'extlog') return;
    e.preventDefault();
    const f = new FormData(e.target);
    log.push({ at: Date.now(), id: null, title: String(f.get('title')).trim(), company: String(f.get('company')).trim() });
    saveLog(); nav(); renderToday();
  });
  $('v-today').addEventListener('click', e => {
    if (e.target.id === 'reroll') {
      const saved = store.get('-picks', null);
      if (saved) {
        const applied = new Set(log.map(x => x.id));
        saved.skipped = [...new Set([...saved.skipped, ...saved.ids.filter(id => !applied.has(id))])];
        saved.ids = saved.ids.filter(id => applied.has(id));
        store.set('-picks', saved);
      }
      return renderToday();
    }
    const un = e.target.closest('[data-unlog]');
    if (un) { unlog(+un.dataset.unlog); return renderToday(); }
    if (e.target.closest('[data-view]')) { go(e.target.closest('[data-view]').dataset.view); return scrollTo({ top: 0 }); }
    cardClick(e, renderToday);
  });

  // Save / Applied / Hide and "Tailor my resume" on cards outside the main list.
  function cardClick(e, rerender) {
    const t = e.target.closest('[data-tailor]');
    if (t) return openTailor(t.closest('.card').dataset.id);
    const l = e.target.closest('[data-legit]');
    if (l) return Checker.open(l.closest('.card').dataset.id);
    const b = e.target.closest('[data-mark]');
    if (!b) return;
    const i = items.find(x => x.id === b.closest('.card').dataset.id);
    setMark(i, i.mark === b.dataset.mark ? null : b.dataset.mark);
    rerender();
  }

  // ---------- Tailoring ----------
  const jds = store.get('-jd', {});
  let tailorId = null;

  function highlight(text, keys) {
    let html = esc(text);
    for (const k of keys) {
      for (const p of Match.SKILLS.get(k)?.patterns ?? []) {
        html = html.replace(new RegExp(p.source, p.flags.includes('g') ? p.flags : `${p.flags}g`), m => (m ? `<mark>${m}</mark>` : m));
      }
    }
    return html.replace(/<mark>(<mark>)+/g, '<mark>').replace(/(<\/mark>)+/g, '</mark>');
  }

  function openTailor(id) {
    tailorId = id;
    renderTailor();
    const d = $('tailor');
    if (!d.open) d.showModal();
  }

  function renderTailor() {
    const i = items.find(x => x.id === tailorId);
    if (!i) return;
    const head = `<div class="dlg-head"><div><p class="muted">Tailor your resume for</p><h2>${esc(i.title)}</h2><p class="company">${esc(i.company)}</p></div><button class="btn" data-close aria-label="Close">Close</button></div>`;
    if (!profile) {
      $('tailor-body').innerHTML = `${head}<div class="empty"><b>Upload your resume first</b>Then this shows what to change for this internship.<br><button class="btn main" data-view="profile">Upload my resume</button></div>`;
      return;
    }
    const jd = jds[i.id] ?? '';
    const t = Match.tailor(i, profile, jd);
    const chips = (keys, cls) => keys.map(k => `<span class="chip ${cls}">${esc(Match.label(k))}</span>`).join('');
    const level = t.match >= 75 ? 'Strong match' : t.match >= 55 ? 'Good match' : t.match >= 40 ? 'Partial match' : 'Weak match';
    $('tailor-body').innerHTML = `${head}
      <div class="meter"><div class="meter-bar"><div style="width:${t.match}%"></div></div><b>${t.match}% · ${level}</b></div>
      <p>${esc(t.summary)}</p>
      ${t.written.length ? `<h3>Already on your resume</h3><div class="chips">${chips(t.written, 'good')}</div>` : ''}
      ${t.implied.length ? `<h3>You likely know these: write them in</h3><div class="chips">${chips(t.implied, 'info')}</div>` : ''}
      ${t.missing.length ? `<h3>Missing from your resume</h3><div class="chips">${chips(t.missing, 'warn')}</div>` : ''}
      <h3>Headline to put under your name</h3>
      <div class="copyline"><code id="headline">${esc(t.headline)}</code><button class="btn" data-copy="headline">Copy</button></div>
      <h3>What to change</h3>
      <ol class="tips">${t.tips.map(x => `<li>${x}</li>`).join('')}</ol>
      ${t.blocks.length ? `<h3>Lead with</h3><ol class="tips">${t.blocks.map(b => `<li><b>${esc(b.name)}</b> <span class="muted">(${esc(b.section)})</span>: shows ${esc(b.hits.map(Match.label).slice(0, 5).join(', ') || 'related work')}</li>`).join('')}</ol>` : ''}
      ${t.bullets.length ? `<h3>Your bullets that fit best</h3><p class="muted">Keep these near the top of their project, and use the posting's wording where it's true for you.</p><ul class="bullets">${t.bullets.map(b => `<li>${highlight(b.text, b.hits)}<span class="muted"> · ${esc(b.from)}</span></li>`).join('')}</ul>` : ''}
      <h3>Paste the job description for a closer check</h3>
      <p class="muted">Open the posting, copy the "About the internship" and skills text, and paste it here.</p>
      <textarea id="jd" rows="5" placeholder="Paste the job description…">${esc(jd)}</textarea>
      <div class="do"><button class="btn" id="jd-check">Check against my resume</button>${jd ? '<button class="btn" id="jd-clear">Clear</button>' : ''}</div>
      ${t.repeated.length ? `<p><b>Words the description repeats that your resume doesn't use:</b> ${t.repeated.map(w => `<span class="chip">${esc(w)}</span>`).join(' ')}. Use the ones that are true for you.</p>` : ''}
      <h3>Get the bullets rewritten</h3>
      <p class="muted">Copies a message with your resume text and this internship. Paste it into Claude or ChatGPT to get rewritten bullets that stay true to what you did.</p>
      <div class="do"><button class="btn main" id="ai-copy">Copy message for an AI chat</button><a class="btn" href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener noreferrer">Open the posting</a></div>
      <p id="copied" class="muted" role="status"></p>`;
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      document.body.append(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }

  $('tailor').addEventListener('click', async e => {
    if (e.target === $('tailor') || e.target.closest('[data-close]')) return $('tailor').close();
    const i = items.find(x => x.id === tailorId);
    if (e.target.closest('[data-view]')) { $('tailor').close(); return go('profile'); }
    if (e.target.id === 'jd-check') { jds[i.id] = $('jd').value.trim(); store.set('-jd', jds); return renderTailor(); }
    if (e.target.id === 'jd-clear') { delete jds[i.id]; store.set('-jd', jds); return renderTailor(); }
    if (e.target.dataset.copy) { if (await copy($(e.target.dataset.copy).textContent)) e.target.textContent = 'Copied'; return; }
    if (e.target.id === 'ai-copy') {
      const ok = await copy(Match.aiPrompt(i, profile, jds[i.id] ?? ''));
      $('copied').textContent = ok ? 'Copied. Paste it into an AI chat.' : 'Couldn\'t copy. Your browser blocked it.';
    }
  });

  // ---------- Interview prep ----------
  const ticks = store.get('-prep', {});
  const notes = store.get('-notes', {});

  function prepSections() {
    const projects = profile?.blocks.filter(b => b.title).map(b => `Two-minute story: ${b.name}`) ?? [];
    return Guide.PREP.map(s => (s.id === 'projects' ? { ...s, checklist: projects.length ? projects : ['Two-minute story: my best project', 'Two-minute story: my second project', 'Two-minute story: my internship or team work'] } : s));
  }

  function resumeQuestions() {
    if (!profile) return '';
    const qs = [];
    const used = new Set();
    for (const b of profile.blocks.filter(x => x.title).slice(0, 5)) {
      qs.push([`Walk me through ${b.name}. What was the hardest part?`, 'Problem, what you built, your part, tech and why, hardest bug, result in numbers, what you\'d change.']);
      const k = [...b.skills].find(s => Guide.SKILL_QUESTIONS[s] && !used.has(s));
      if (k) { used.add(k); qs.push([`${Guide.SKILL_QUESTIONS[k][0][0]} (about ${b.name})`, Guide.SKILL_QUESTIONS[k][0][1]]); }
    }
    for (const k of profile.written) {
      if (qs.length >= 18) break;
      const list = Guide.SKILL_QUESTIONS[k];
      if (!list) continue;
      for (const [q, a] of list.slice(used.has(k) ? 1 : 0, 2)) qs.push([q, a]);
      used.add(k);
    }
    return `<section class="box"><h2>Questions they'll likely ask about your resume</h2>
      <p class="muted">From the projects and skills on your resume. Say each answer out loud, then open the hint.</p>
      ${qs.map(([q, a]) => `<details class="q"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
  }

  function renderPrep() {
    const sections = prepSections();
    const total = sections.reduce((n, s) => n + s.checklist.length, 0);
    const done = sections.reduce((n, s) => n + s.checklist.filter(c => ticks[`${s.id}:${c}`]).length, 0);
    const open = store.get('-prep-open', ['plan']);
    $('v-prep').innerHTML = `<div class="head"><h2>Interview prep</h2><p>${done} of ${total} ticked off. Notes, videos and links for every round, from coding to HR.</p></div>
      <div class="goal wide"><div style="width:${total ? (done / total) * 100 : 0}%"></div></div>
      ${resumeQuestions()}
      ${sections.map(s => {
        const n = s.checklist.filter(c => ticks[`${s.id}:${c}`]).length;
        return `<details class="prep" data-sec="${s.id}"${open.includes(s.id) ? ' open' : ''}>
          <summary><span><b>${esc(s.title)}</b><span class="muted">${esc(s.blurb)}</span></span><span class="count">${n}/${s.checklist.length}</span></summary>
          <div class="prep-body">
            <h3>Notes</h3><ul class="notes">${s.notes.map(x => `<li>${x}</li>`).join('')}</ul>
            ${s.videos.length ? `<h3>Videos</h3><div class="videos">${s.videos.map(([url, title, by]) => {
              const vid = url.split('v=')[1];
              return `<a class="video" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(vid)}/mqdefault.jpg" alt=""><span><b>${esc(title)}</b><span class="muted">${esc(by)}</span></span></a>`;
            }).join('')}</div>` : ''}
            ${s.links.length ? `<h3>Links</h3><ul class="links">${s.links.map(([url, title, about]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a> <span class="muted">${esc(about)}</span></li>`).join('')}</ul>` : ''}
            ${s.checklist.length ? `<h3>Checklist</h3><ul class="checks">${s.checklist.map(c => `<li><label><input type="checkbox" data-tick="${esc(`${s.id}:${c}`)}"${ticks[`${s.id}:${c}`] ? ' checked' : ''}> ${esc(c)}</label></li>`).join('')}</ul>` : ''}
            <h3>My notes</h3>
            <textarea data-note="${s.id}" rows="3" placeholder="Your own notes: questions you were asked, things to revise…">${esc(notes[s.id] ?? '')}</textarea>
          </div></details>`;
      }).join('')}`;
  }

  $('v-prep').addEventListener('change', e => {
    const k = e.target.dataset.tick;
    if (!k) return;
    if (e.target.checked) ticks[k] = true; else delete ticks[k];
    store.set('-prep', ticks);
    const sec = e.target.closest('.prep');
    const s = prepSections().find(x => x.id === sec.dataset.sec);
    sec.querySelector('.count').textContent = `${s.checklist.filter(c => ticks[`${s.id}:${c}`]).length}/${s.checklist.length}`;
    const all = prepSections();
    const total = all.reduce((n, x) => n + x.checklist.length, 0);
    const done = all.reduce((n, x) => n + x.checklist.filter(c => ticks[`${x.id}:${c}`]).length, 0);
    $('v-prep').querySelector('.head p').textContent = `${done} of ${total} ticked off. Notes, videos and links for every round, from coding to HR.`;
    $('v-prep').querySelector('.goal div').style.width = `${(done / total) * 100}%`;
  });
  let noteTimer;
  $('v-prep').addEventListener('input', e => {
    const k = e.target.dataset.note;
    if (!k) return;
    notes[k] = e.target.value;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => store.set('-notes', notes), 300);
  });
  $('v-prep').addEventListener('toggle', e => {
    if (!e.target.matches?.('.prep')) return;
    store.set('-prep-open', [...$('v-prep').querySelectorAll('.prep[open]')].map(d => d.dataset.sec));
  }, true);

  // ---------- Certificates ----------
  const certMarks = store.get('-certs', {});
  let certFilter = 'all';
  const CERT_FILTERS = [['all', 'All'], ['free', 'Free'], ['fit', 'Fits my resume'], ['cloud', 'Cloud'], ['ai', 'AI'], ['web', 'Web & dev'], ['data', 'Data'], ['design', 'Design'], ['security', 'Security'], ['mine', 'My list']];

  function certFit(c) { return profile ? c.tags.filter(t => profile.have.has(t)) : []; }
  // How many of its skills you have (up to 3) and what share of them, so a certificate that
  // lists many skills doesn't win on length alone; free and big-tech ones first.
  function certRank(c) {
    const fit = certFit(c).length;
    return Math.min(fit, 3) * 2 + (fit / c.tags.length) * 3 + (c.free ? 4 : 0) + (/foundational|beginner/i.test(c.level) ? 1 : 0) - (c.bigTech === false ? 4 : 0);
  }

  function certCard(c) {
    const fit = certFit(c);
    const mark = certMarks[c.id];
    const btn = (m, text) => `<button class="btn" data-cert="${c.id}" data-m="${m}" aria-pressed="${mark === m}">${text}</button>`;
    return `<article class="card cert${mark === 'done' ? ' done' : ''}">
      <div class="chips">${c.free ? '<span class="chip good">Free</span>' : ''}<span class="chip">${esc(c.level)}</span><span class="chip">${esc(c.time)}</span>${mark === 'done' ? '<span class="chip new">Earned</span>' : ''}</div>
      <p class="company">${esc(c.by)}</p>
      <h3><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.name)}</a></h3>
      <p class="cost">${esc(c.cost)}</p>
      <p>${esc(c.why)}</p>
      ${fit.length ? `<p class="why">Fits your resume: ${esc(fit.map(Match.label).join(', '))}</p>` : ''}
      ${mark === 'done' ? '<p class="muted">Add it to a Certifications section on your resume, with the month you earned it.</p>' : ''}
      <div class="do"><a class="btn main" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Open</a>${btn('want', 'Want')}${btn('doing', 'Doing')}${btn('done', 'Done')}</div>
    </article>`;
  }

  function renderCerts() {
    const all = [...Guide.CERTS].sort((a, b) => certRank(b) - certRank(a));
    const shown = all.filter(c => certFilter === 'all' || (certFilter === 'free' && c.free) || (certFilter === 'fit' && certFit(c).length) || (certFilter === 'mine' && certMarks[c.id]) || c.topic === certFilter);
    const top = all.slice(0, 3);
    $('v-certs').innerHTML = `<div class="head"><h2>Certificates from big tech</h2><p>Free ones and the ones that fit your resume come first. Prices and free offers change, so check the page before you pay. Last checked 27 Dec 2026.</p></div>
      ${certFilter === 'all' ? `<section class="box"><h2>Start with these</h2><p class="muted">${profile ? 'Free or cheap, and closest to what\'s already on your resume.' : 'Upload your resume to see which fit you best.'}</p><ol class="tips">${top.map(c => `<li><b>${esc(c.name)}</b> (${esc(c.by)}): ${esc(c.cost)}.</li>`).join('')}</ol></section>` : ''}
      <div class="tabs cert-tabs">${CERT_FILTERS.map(([k, name]) => `<button data-cf="${k}" aria-pressed="${k === certFilter}">${name}</button>`).join('')}</div>
      ${shown.length ? `<div class="grid">${shown.map(certCard).join('')}</div>` : '<div class="empty"><b>Nothing here yet</b>Mark certificates Want, Doing or Done to build your list.</div>'}`;
  }

  $('v-certs').addEventListener('click', e => {
    const f = e.target.closest('[data-cf]');
    if (f) { certFilter = f.dataset.cf; return renderCerts(); }
    const b = e.target.closest('[data-cert]');
    if (!b) return;
    if (certMarks[b.dataset.cert] === b.dataset.m) delete certMarks[b.dataset.cert]; else certMarks[b.dataset.cert] = b.dataset.m;
    store.set('-certs', certMarks);
    renderCerts();
  });

  // ---------- My resume ----------
  // Every application you've made, by month, with a few totals.
  function applications() {
    const head = '<div class="head"><h2>Your applications</h2></div>';
    if (!log.length) {
      return `${head}<div class="empty"><b>No applications yet</b>Internships you mark Applied show up here with the date, and so do ones you log from Today.<br><button class="btn main" data-view="today">See today's picks</button></div>`;
    }
    const nowT = Date.now();
    const week = log.filter(e => nowT - e.at < 7 * DAY).length;
    const month = log.filter(e => nowT - e.at < 30 * DAY).length;
    const companies = new Set(log.map(e => String(e.company ?? '').toLowerCase())).size;
    const groups = new Map();
    for (const e of [...log].sort((a, b) => b.at - a.at)) {
      const k = new Date(e.at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(e);
    }
    return `${head}<section class="box">
      <div class="apps-sum"><span><b>${log.length}</b>in total</span><span><b>${week}</b>this week</span><span><b>${month}</b>in the last 30 days</span><span><b>${companies}</b>${companies === 1 ? 'company' : 'companies'}</span></div>
      ${[...groups].map(([m, es]) => `<h3 class="month">${esc(m)}</h3><ul class="applist">${es.map(appRow).join('')}</ul>`).join('')}
    </section>`;
  }

  function renderResume(error = '') {
    const upload = `<div class="drop" id="drop">
        <b>${resume ? 'Replace your resume' : 'Upload your resume'}</b>
        <p class="muted">A PDF works best. It's read in this browser and kept only here: it's never uploaded anywhere.</p>
        <label class="btn main">Choose PDF<input type="file" id="file" accept=".pdf,.txt,application/pdf,text/plain" hidden></label>
        <p class="muted">or drop the file here</p>
        ${error ? `<p class="bad">${esc(error)}</p>` : ''}
      </div>
      <details class="box"${resume ? '' : ''}><summary>Or paste your resume as text</summary>
        <textarea id="paste" rows="8" placeholder="Paste the text of your resume…"></textarea>
        <div class="do"><button class="btn" id="paste-save">Use this text</button></div>
      </details>`;
    if (!profile) { $('v-profile').innerHTML = `${applications()}<div class="head"><h2>Your resume</h2></div>${upload}`; return; }
    const p = profile;
    const implied = [...p.have].filter(k => !p.written.has(k) && k !== 'software');
    const fields = Object.entries(p.fit).filter(([, v]) => v > 0.15).sort((a, b) => b[1] - a[1]);
    const health = Match.health(p, resume.links ?? []);
    $('v-profile').innerHTML = `${applications()}<div class="head"><h2>Your resume</h2><p>${esc(resume.name)}, added ${ago(resume.at)}. ${plural(resume.pages ?? 1, 'page')}, about ${p.words} words.</p><button class="btn" id="remove">Remove</button></div>
      <section class="box"><h2>Resume check</h2><ul class="health">${health.map(([kind, text]) => `<li class="${kind}">${esc(text)}</li>`).join('') || '<li class="good">Looks solid.</li>'}</ul></section>
      <section class="box"><h2>Skills found</h2>
        <div class="chips">${[...p.written].filter(k => k !== 'software').map(k => `<span class="chip good">${esc(Match.label(k))}</span>`).join('')}</div>
        ${implied.length ? `<p class="muted">Your other skills show you likely know these too. Add any you'd be happy to be asked about:</p><div class="chips">${implied.map(k => `<span class="chip info">${esc(Match.label(k))}</span>`).join('')}</div>` : ''}
        ${fields.length ? `<p class="muted">Fields it fits best: ${esc(fields.map(([f]) => f).join(', '))}.</p>` : ''}
      </section>
      <section class="box"><h2>Projects and experience found</h2>
        ${p.blocks.length ? `<ul class="links">${p.blocks.filter(b => b.title).map(b => `<li><b>${esc(b.name)}</b> <span class="muted">${esc(b.section)}, ${plural(b.bullets.length, 'bullet')}</span></li>`).join('')}</ul>` : '<p class="muted">None found. Headings named Projects and Experience help.</p>'}
        <details><summary>See your resume as Internkitty read it</summary><pre class="raw">${esc(p.lines.join('\n'))}</pre></details>
      </section>
      ${upload}`;
  }

  async function takeFile(file) {
    if (!file) return;
    try {
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
        $('drop').querySelector('b').textContent = 'Reading your resume…';
        const r = await readPdf(file);
        if (r.lines.join(' ').length < 200) throw new Error('This PDF has almost no text in it (it may be a scanned image). Paste the text instead.');
        saveResume({ name: file.name, at: Date.now(), ...r });
      } else {
        const text = await file.text();
        saveResume({ name: file.name, at: Date.now(), pages: 1, lines: text.split(/\r?\n/), links: [] });
      }
      nav(); renderResume();
    } catch (err) {
      renderResume(/text in it/.test(err.message) ? err.message : `Couldn't read that file (${err.message}). Check you're online, or paste the text instead.`);
    }
  }

  $('v-profile').addEventListener('change', e => { if (e.target.id === 'file') takeFile(e.target.files[0]); });
  $('v-profile').addEventListener('click', e => {
    const un = e.target.closest('[data-unlog]');
    if (un) { unlog(+un.dataset.unlog); return renderResume(); }
    if (e.target.closest('[data-view]')) { go(e.target.closest('[data-view]').dataset.view); return scrollTo({ top: 0 }); }
    if (e.target.id === 'remove') {
      if (!confirm('Remove your resume from this browser?')) return;
      resume = null; store.set('-resume', null); store.set('-picks', null); loadProfile(); nav(); renderResume();
    }
    if (e.target.id === 'paste-save') {
      const text = $('paste').value.trim();
      if (text.length < 200) return renderResume('That\'s too short to be a resume. Paste all of it.');
      saveResume({ name: 'Pasted text', at: Date.now(), pages: 1, lines: text.split(/\r?\n/), links: [] });
      nav(); renderResume();
    }
  });
  $('v-profile').addEventListener('dragover', e => { if (e.target.closest('#drop')) { e.preventDefault(); $('drop').classList.add('over'); } });
  $('v-profile').addEventListener('dragleave', e => { if (e.target.closest('#drop')) $('drop').classList.remove('over'); });
  $('v-profile').addEventListener('drop', e => { if (e.target.closest('#drop')) { e.preventDefault(); takeFile(e.dataTransfer.files[0]); } });

  // ---------- Start ----------
  loadProfile();
  window.Coach = { matchOf, onMark, openTailor, hasResume: () => !!profile };
  if (!profile && $('sort').value === 'match') $('sort').value = 'new';
  go(location.hash.slice(1) || 'today', false);
})();
