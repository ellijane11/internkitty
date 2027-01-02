// The Legit check page: warning signs in an offer (legit.js), the company's website age and
// emails, its other listings here, Hacker News mentions, and searches for what people say.
// Loaded after the page script, whose $, esc, items and store it uses.
(function () {
  'use strict';
  const saved = store.get('-legit', {});  // { [company, lower case]: { [finding id]: true } }
  const key = c => String(c ?? '').trim().toLowerCase();
  let state = { company: '', site: '', text: '', item: null };
  let look = {};  // what the lookups found: { site, hn }
  let run = 0;    // so a slow lookup from an earlier check can't overwrite a newer one

  async function getJson(url) {
    const res = await fetch(url, { signal: AbortSignal.timeout(9000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  // "Acme Technologies Pvt. Ltd." and "Acme" are the same company for guessing its website.
  const bare = s => key(s).replace(/&/g, ' and ').replace(/\b(private|pvt|limited|ltd|llp|inc|corp(oration)?|co|company|technologies|technology|tech|solutions|services|software|labs?|india|global|group|the)\b/g, '').replace(/[^a-z0-9]+/g, '');

  function lookups() {
    const mine = ++run;
    const typed = Legit.domainOf(state.site);
    const fromMail = Legit.emailsIn(state.text).map(e => Legit.domainOf(e.split('@')[1]))
      .find(d => d && !/^(gmail|yahoo|outlook|hotmail|rediffmail|icloud|live|proton|protonmail)\./.test(d) && !/internshala|unstop|linkedin|naukri/.test(d));
    look = { site: { loading: true }, hn: { loading: true } };

    (async () => {
      let domain = typed || fromMail || null, guessed = false;
      if (!domain) {
        try {
          const hits = await getJson(`https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(state.company)}`);
          const hit = hits.find(h => bare(h.name) && bare(h.name) === bare(state.company));
          if (hit) { domain = Legit.domainOf(hit.domain); guessed = true; }
        } catch { /* no guess */ }
      }
      let registered = null, failed = false;
      if (domain) {
        try { registered = Legit.registeredOn(await getJson(`https://rdap.org/domain/${domain}`)); } catch { failed = true; }
      }
      if (mine !== run) return;
      look.site = { domain, guessed, typed: !!typed, fromMail: !typed && domain === fromMail, registered, failed };
      update();
    })();

    (async () => {
      let hn = { failed: true };
      try {
        const r = await getJson(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(`"${state.company}"`)}&tags=story&hitsPerPage=3`);
        hn = { count: r.nbHits ?? 0, hits: (r.hits ?? []).map(h => ({ title: h.title, id: h.objectID, year: new Date(h.created_at).getFullYear() })) };
      } catch { /* leave it out */ }
      if (mine !== run) return;
      look.hn = hn;
      update();
    })();
  }

  function flags() {
    const site = look.site ?? {};
    const mail = Legit.emailFlags(Legit.emailsIn(state.text), site.domain).map(f =>
      // A website we only guessed may be the wrong one, so a different email domain is worth a look, no more.
      f.id === 'mail-mismatch' && site.guessed ? { ...f, level: 'note', why: `${f.why} We guessed ${site.domain} as the website; if that's wrong, type the real one above.` } : f);
    const order = { scam: 0, warn: 1, good: 2, note: 3 };
    return [...Legit.scanText(state.text), ...Legit.scanListing(state.item), ...mail, ...Legit.ageFlags(site.domain, site.registered)]
      .sort((a, b) => order[a.level] - order[b.level]);
  }

  const LABEL = { scam: ['bad', 'Scam sign'], warn: ['warn', 'Be careful'], good: ['good', 'Good sign'], note: ['', 'Good to know'] };

  function siteLine() {
    const s = look.site;
    if (!s || s.loading) return '<li><b>Website</b><span class="muted">Checking…</span></li>';
    if (!s.domain) return '<li><b>Website</b><span>Couldn\'t find one. Type it above if the company has one; no website at all is a bad sign.</span></li>';
    const how = s.typed ? '' : s.fromMail ? ' (from the email)' : ' (our best guess, change it above if wrong)';
    const age = s.registered ? `registered ${new Date(s.registered).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`
      : s.failed ? 'couldn\'t read when it was registered' : 'no registration date published';
    return `<li><b>Website</b><span><a href="https://${esc(s.domain)}" target="_blank" rel="noopener noreferrer">${esc(s.domain)}</a>${esc(how)}, ${age}</span></li>`;
  }

  function listingsLine() {
    const here = items.filter(i => !i.closed && key(i.company) === key(state.company));
    if (!here.length) return '<li><b>Here</b><span>No other open internships from this company on Internkitty.</span></li>';
    const by = [...new Set(here.map(i => i.source))].join(', ');
    return `<li><b>Here</b><span>${here.length} open internship${here.length > 1 ? 's' : ''} on Internkitty, from ${esc(by)}</span></li>`;
  }

  function hnLine() {
    const h = look.hn;
    if (!h || h.loading) return '<li><b>Hacker News</b><span class="muted">Checking…</span></li>';
    if (h.failed) return '';
    if (!h.count) return '<li><b>Hacker News</b><span>No posts. That\'s normal for most companies outside tech.</span></li>';
    const top = h.hits.map(x => `<a href="https://news.ycombinator.com/item?id=${esc(x.id)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a> (${x.year})`).join('; ');
    return `<li><b>Hacker News</b><span>${h.count.toLocaleString('en-IN')} post${h.count > 1 ? 's' : ''} mention it, such as ${top}. Check they're about this company.</span></li>`;
  }

  function result() {
    const found = flags();
    const ticked = saved[key(state.company)] ?? {};
    const v = Legit.verdict(found, ticked);
    const waiting = look.site?.loading || look.hn?.loading;
    const signs = found.length
      ? `<ul class="lg-flags">${found.map(f => `<li><span class="chip ${LABEL[f.level][0]}">${LABEL[f.level][1]}</span><b>${esc(f.title)}</b><span>${esc(f.why)}</span></li>`).join('')}</ul>`
      : '';
    const hint = !state.text.trim()
      ? `<p class="muted">${state.item ? 'Got a message or email about it? ' : ''}Paste it above to check it for warning signs like fees, WhatsApp-only chats and offers without an interview.</p>`
      : !found.some(f => f.level === 'scam' || f.level === 'warn') ? '<p class="muted">No warning signs in the message you pasted.</p>' : '';
    const links = Legit.searchLinks(state.company).map(g => `<div class="lg-links"><b>${esc(g.group)}</b><div>${g.links
      .map(([name, url]) => `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`).join('')}</div></div>`).join('');
    const checks = Legit.FINDINGS.map(f => `<label class="lg-find"><input type="checkbox" data-find="${f.id}" ${ticked[f.id] ? 'checked' : ''}><span>${esc(f.title)}</span></label>`).join('');
    return `
      <div class="lg-verdict ${v.level}" role="status">
        <b>${esc(v.title)}</b>
        <p>${esc(v.text)}${waiting ? ' Still checking the website…' : ''}</p>
        <p class="lg-small">A guide, not a guarantee: no check can be sure an offer is real.</p>
      </div>
      <div class="lg-cols">
        <div class="box">
          <h2>What we found</h2>
          ${signs}${hint}
          <ul class="facts lg-facts">${siteLine()}${listingsLine()}${hnLine()}</ul>
        </div>
        <div class="box">
          <h2>What people say about ${esc(state.company)}</h2>
          <p class="muted">Reddit and review sites can't be read from here, so these open a search in a new tab. Look for interns saying they weren't paid, were asked for money, or never heard back.</p>
          ${links}
        </div>
      </div>
      <div class="box">
        <h2>What did you find?</h2>
        <p class="muted">Tick what you saw in those searches. It updates the answer at the top and stays in this browser.</p>
        <div class="lg-finds">${checks}</div>
      </div>
      <p class="muted lg-help">Paid money or shared your bank details? Call <b>1930</b>, India's cyber fraud helpline, or report it at <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a> straight away: the sooner, the better the chance of getting money back.</p>`;
  }

  function update() {
    const box = $('lg-result');
    if (box && state.company) box.innerHTML = result();
  }

  function render() {
    const from = state.item ? `<p class="lg-from">Checking <b>${esc(state.item.title)}</b> at ${esc(state.item.company)}, from ${esc(state.item.source)}. <button class="linkish" type="button" id="lg-clear">Check something else</button></p>` : '';
    $('v-check').innerHTML = `
      <div class="head"><h2>Is it legit?</h2><p>Check an internship or an offer you got for common scam signs, then see what people say about the company.</p></div>
      <form class="box lg-form" id="lg-form">
        ${from}
        <label>Company name<input id="lg-company" required autocomplete="off" value="${esc(state.company)}" placeholder="Acme Technologies"></label>
        <label>Company website <small>(optional)</small><input id="lg-site" autocomplete="off" value="${esc(state.site)}" placeholder="acme.com"></label>
        <label class="lg-wide">The offer, email or message you got <small>(optional, stays on this device)</small><textarea id="lg-text" rows="5" placeholder="Paste the email, WhatsApp message or offer letter text here">${esc(state.text)}</textarea></label>
        <button class="btn main" type="submit">Check</button>
      </form>
      <div id="lg-result">${state.company ? result() : ''}</div>`;
  }

  function check(next) {
    state = next;
    lookups();
  }

  // From an internship card: check that internship's company and listing.
  function open(id) {
    const i = items.find(x => x.id === id);
    if (!i) return;
    check({ company: i.company ?? '', site: '', text: '', item: i });
    if (location.hash === '#check') render(); else location.hash = 'check';
    scrollTo({ top: 0 });
  }

  $('v-check').addEventListener('submit', e => {
    e.preventDefault();
    const company = $('lg-company').value.trim();
    if (!company) return;
    const item = state.item && key(state.item.company) === key(company) ? state.item : null;
    check({ company, site: $('lg-site').value.trim(), text: $('lg-text').value, item });
    render();
    $('lg-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('v-check').addEventListener('click', e => {
    if (e.target.id !== 'lg-clear') return;
    run++;
    state = { company: '', site: '', text: '', item: null };
    render();
    $('lg-company').focus();
  });
  $('v-check').addEventListener('change', e => {
    const f = e.target.dataset?.find;
    if (!f) return;
    const k = key(state.company);
    saved[k] = { ...(saved[k] ?? {}), [f]: e.target.checked };
    if (!e.target.checked) delete saved[k][f];
    if (!Object.keys(saved[k]).length) delete saved[k];
    store.set('-legit', saved);
    update();
  });

  window.Checker = { render, open };
})();
