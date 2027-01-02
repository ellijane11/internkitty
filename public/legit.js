// Checks whether an internship offer looks real: warning signs in the offer text and the listing,
// what the company's website and emails say, and searches for what people say about it.
// Plain functions with no page code, so the tests can load it.
(function (root) {
  'use strict';

  // level: 'scam' (real internships never do this), 'warn' (a common trick, check carefully),
  // 'note' (not a scam sign, but worth knowing) or 'good' (a sign it's real).
  // [id, level, pattern, title, why]
  const RULES = [
    ['fee', 'scam',
      /(registration|joining|training|processing|enrol?ment|onboarding|security|certificate|certification|kit|application|verification|interview|lor|offer letter)\s*(fee|fees|charges?|deposit|amount)|refundable (fee|amount|deposit)|(deposit|fee|fees|charges?) of\s*(₹|rs\.?|inr)|(you (need|have) to|kindly|please) pay\s*(₹|rs\.?|inr)\s*[\d,]+|pay (a |the )?(small |nominal |one[- ]time )?(fee|amount|charge)|(buy|purchase) (the |your )?(certificate|course|kit)/i,
      'Asks you to pay',
      'Real internships never charge you to apply, join, train, or get a certificate or offer letter. This is the most common internship scam in India.'],
    ['bank', 'scam',
      /\b(otp|cvv|upi pin|atm pin|m-?pin)\b|net ?banking (password|details|login)|card (number|details)|share (your )?(bank|card|upi) (details|pin)/i,
      'Asks for bank details, an OTP or a PIN',
      'No employer needs your OTP, PIN, CVV or banking password. Anyone who asks can empty your account.'],
    ['tasks', 'scam',
      /refer (your )?(friends|\d+ (people|friends|members))|per referral|join(ing)? (my|our) team|network marketing|\bmlm\b|commission (only|basis)|invest(ment)? (first|of|₹|rs)|earn\s*(₹|rs\.?|inr)?\s*[\d,]+\s*(per|a|\/|every)\s*(day|task|hour|like|review)|per task|task[- ]based (earning|income|job)|daily (payout|earning|income)|(like|subscribe|rate|review) (and|&) (earn|get paid)|prepaid task/i,
      'Pay per task, per referral, or "join my team"',
      'Paying per like, review or task, or for bringing in friends, is how task scams and pyramid schemes start. They pay small amounts first, then ask you to "invest".'],
    ['ids', 'warn',
      /(send|share|upload|submit) (a )?(photo|copy|scan)? ?(of )?(your )?(aadhaar|aadhar|pan|passport)|(aadhaar|aadhar|pan card)[^.\n]{0,50}(before|to confirm|to book|to reserve|immediately|urgently)/i,
      'Wants your Aadhaar or PAN early',
      'Companies ask for ID documents after you accept a written offer, through HR. Sending them to a stranger early lets them open loans or accounts in your name.'],
    ['chat', 'warn',
      /whats ?app|telegram|\bsignal\b (app|group|me)|(text|message|ping) me on/i,
      'Moves the talk to WhatsApp or Telegram',
      'Real companies hire over email, the job site, or a video call with their own account. Scammers move to chat apps, where they are harder to trace.'],
    ['no-interview', 'warn',
      /(without|no) (any )?interview|directly (selected|hired|shortlisted)|you (have been|are|were) (selected|shortlisted)(?! for (the|an|a) (interview|next round|assessment))|guaranteed (job|placement|selection|internship)|100% (job|placement)/i,
      'An offer without an interview',
      'Being "selected" before anyone has spoken to you is a classic sign. Real internships have at least a call, test or assignment.'],
    ['urgent', 'warn',
      /(within|in) (the next )?\d+\s*(hours|hrs|minutes|mins)|today only|limited (seats|slots|offer)|last (chance|few seats|date today)|act (now|fast)|hurry|offer expires (today|tonight)/i,
      'Rushes you',
      'A short deadline stops you from checking. A real offer can wait a day while you look into the company.'],
    ['too-good', 'warn',
      /earn (up ?to|as much as|upto)|(₹|rs\.?|inr)\s?[\d,]{4,}\s*(per|a|\/|every)\s*(day|week)|work (only )?\d+ ?(hours?|hrs?) (a|per) day[^.\n]{0,40}(₹|rs|earn)/i,
      'Pay sounds too good',
      '"Earn up to" and big daily pay for a few hours of easy work are bait. Ask for the stipend in writing, per month.'],
    ['easy-work', 'note',
      /data entry|typing (job|work)|form filling|copy[- ]paste (job|work)|captcha (entry|typing|solving)/i,
      'Data entry, typing or form filling',
      'Real jobs like this exist, but scams often use them, especially with high pay or a fee.'],
  ];

  // Job sites whose emails are notifications, not the company writing to you.
  const PLATFORMS = /(^|\.)(internshala\.com|unstop\.com|linkedin\.com|naukri\.com|indeed\.com|glassdoor\.(com|co\.in)|wellfound\.com|simplify\.jobs|greenhouse\.io|lever\.co|workday\.com|myworkdayjobs\.com|ashbyhq\.com|smartrecruiters\.com)$/i;
  const FREE_MAIL = /^(gmail|googlemail|yahoo|ymail|rocketmail|outlook|hotmail|live|msn|rediffmail|icloud|me|aol|protonmail|proton|zohomail|gmx|mail|yandex)\.(com|in|co\.in|me|net)$/i;

  function flag(id, level, title, why) { return { id, level, title, why }; }

  // Warning signs in pasted offer text, emails or messages.
  function scanText(text) {
    const t = String(text ?? '');
    return RULES.filter(([, , re]) => re.test(t)).map(([id, level, , title, why]) => flag(id, level, title, why));
  }

  // What the listing itself says. item: an internship as the page has it.
  function scanListing(item) {
    if (!item) return [];
    const out = [];
    if (item.source === 'Simplify') out.push(flag('simplify', 'good', 'On Simplify\'s community list', 'Simplify\'s list is kept by people who check the companies, and links to the company\'s own careers page.'));
    else if (item.source) out.push(flag('platform', 'note', `Listed on ${item.source}`, `${item.source} reviews companies, but fake listings still get through. Keep checking, and never pay to apply.`));
    if (item.pay === 0) out.push(flag('unpaid', 'note', 'Unpaid', 'Not a scam sign by itself. You should still get real work and a mentor, and never pay for the certificate.'));
    if (/performance/i.test(item.stipend ?? '')) out.push(flag('performance', 'note', 'Pay depends on performance', 'Often means sales targets. Ask what you will actually be paid each month, in writing.'));
    if (item.category === 'Campus ambassador') out.push(flag('ambassador', 'note', 'Campus ambassador role', 'Usually unpaid promotion with targets. Fine if you want it, but it is sales, not an internship in your field.'));
    if (item.pay >= 25000 && /data entry|typing|form filling|copy paste/i.test(item.title ?? '')) {
      out.push(flag('pay-vs-work', 'warn', 'Pay looks too good for the work', `${item.stipend} a month for ${item.title.toLowerCase()} is far above what this work pays. Check carefully.`));
    }
    return out;
  }

  // "https://www.careers.example.co.in/jobs" or "hr@mail.example.com" -> "example.co.in" / "example.com"
  function domainOf(s) {
    let h = String(s ?? '').trim().toLowerCase();
    if (!h) return null;
    h = h.replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/^[^@/]*@/, '').split(/[/?#:\s]/)[0].replace(/^www\./, '').replace(/\.$/, '');
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h)) return null;
    const parts = h.split('.');
    const second = /^(co|ac|org|net|gov|edu|com|nic|res|gen|firm|ind|ltd|plc)\.[a-z]{2}$/.test(parts.slice(-2).join('.'));
    return parts.slice(second ? -3 : -2).join('.');
  }

  function emailsIn(text) {
    return [...new Set((String(text ?? '').match(/[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+/gi) ?? []).map(e => e.toLowerCase()))];
  }

  // Who the offer's emails come from, compared with the company's website.
  function emailFlags(emails, site) {
    const domains = [...new Set(emails.map(e => e.split('@')[1]))].filter(d => !PLATFORMS.test(d));
    if (!domains.length) return [];
    const out = [];
    const free = domains.filter(d => FREE_MAIL.test(d));
    const work = domains.filter(d => !FREE_MAIL.test(d));
    if (free.length) {
      out.push(flag('free-mail', 'warn', `Writes from a personal email (${free.join(', ')})`,
        'People at real companies write from the company\'s own domain, like name@company.com. Some tiny startups use Gmail, so check the rest before deciding.'));
    }
    if (site && work.length) {
      const match = work.some(d => domainOf(d) === site);
      if (match) out.push(flag('mail-match', 'good', `Email comes from ${site}`, 'The email is from the same domain as the company\'s website.'));
      else out.push(flag('mail-mismatch', 'warn', `Email is from ${work.join(', ')}, not ${site}`,
        'Scammers use names and domains that look like a real company\'s. Check the careers page on the real website for this internship.'));
    }
    return out;
  }

  // The date a domain was first registered, from an RDAP answer.
  function registeredOn(rdap) {
    const e = (rdap?.events ?? []).find(x => /registration/i.test(x.eventAction ?? ''));
    const t = Date.parse(e?.eventDate ?? '');
    return Number.isFinite(t) ? t : null;
  }

  function ageFlags(site, registered, now = Date.now()) {
    if (!site || !registered) return [];
    const years = (now - registered) / (365.25 * 864e5);
    const when = new Date(registered).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    if (years < 1) {
      const months = Math.max(1, Math.round(years * 12));
      return [flag('new-site', 'warn', `${site} is only ${months} month${months > 1 ? 's' : ''} old`,
        `The website was registered in ${when}. Scam companies often make a new website for every batch. A real startup can be new too, so look for people who work there.`)];
    }
    if (years >= 3) return [flag('old-site', 'good', `${site} has been around since ${new Date(registered).getFullYear()}`, `The website was registered in ${when}, so the company isn't a pop-up.`)];
    return [flag('site-age', 'note', `${site} was registered in ${when}`, 'A fairly young website. Not a problem by itself.')];
  }

  // What the person found after looking at reviews, Reddit and LinkedIn.
  const FINDINGS = [
    { id: 'complaints', level: 'scam', title: 'People say it\'s a scam, or they weren\'t paid' },
    { id: 'no-site', level: 'warn', title: 'No real website, or it looks empty or copied' },
    { id: 'no-people', level: 'warn', title: 'I can\'t find anyone who works there on LinkedIn' },
    { id: 'linkedin', level: 'good', title: 'A LinkedIn page with real employees' },
    { id: 'reviews', level: 'good', title: 'Reviews on Glassdoor or AmbitionBox that sound real' },
    { id: 'registered', level: 'good', title: 'A registered company (found on Zauba Corp or the MCA site)' },
    { id: 'careers', level: 'good', title: 'This internship is on the company\'s own careers page' },
  ];

  // The overall answer from every sign. findings: { [id]: true } for what the person ticked.
  function verdict(flags, findings = {}) {
    const all = [...flags, ...FINDINGS.filter(f => findings[f.id])];
    const n = level => all.filter(f => f.level === level).length;
    const scam = n('scam'), warn = n('warn'), good = n('good');
    if (scam) return { level: 'bad', title: 'This looks like a scam', text: 'At least one sign here is something real internships never do. Don\'t pay, and don\'t share bank details or documents.' };
    if (warn >= 2 || (warn && !good)) return { level: 'warn', title: 'Be careful', text: 'A few things here are common in scams. Look at what people say below before you share anything or accept.' };
    if (warn) return { level: 'warn', title: 'Probably fine, but check one thing', text: 'Most signs look normal, with one thing worth a closer look.' };
    if (good >= 2) return { level: 'good', title: 'No warning signs found', text: 'Nothing here looks like a scam, and there are signs the company is real.' };
    return { level: 'info', title: 'No warning signs so far', text: 'That isn\'t proof it\'s real. Look at what people say below and tick what you find.' };
  }

  // Searches that open in a new tab. Reddit and review sites can't be read from this page.
  function searchLinks(company) {
    const c = String(company ?? '').trim();
    const q = encodeURIComponent(`"${c}"`);
    const g = s => `https://www.google.com/search?q=${encodeURIComponent(s)}`;
    const sub = name => `https://www.reddit.com/r/${name}/search/?q=${q}&restrict_sr=1`;
    return [
      { group: 'Reddit', links: [
        ['Internship posts', `https://www.reddit.com/search/?q=${encodeURIComponent(`"${c}" internship`)}`],
        ['Scam reports', `https://www.reddit.com/search/?q=${encodeURIComponent(`"${c}" scam`)}`],
        ['r/developersIndia', sub('developersIndia')],
        ['r/Indian_Academia', sub('Indian_Academia')],
        ['r/internships', sub('internships')],
      ] },
      { group: 'Reviews', links: [
        ['Glassdoor', `https://www.glassdoor.co.in/Search/results.htm?keyword=${encodeURIComponent(c)}`],
        ['AmbitionBox', g(`site:ambitionbox.com "${c}" reviews`)],
        ['Intern reviews on Google', g(`"${c}" internship review`)],
        ['Scam or fraud on Google', g(`"${c}" scam OR fraud OR fake`)],
        ['Quora', g(`site:quora.com "${c}" internship`)],
      ] },
      { group: 'Is it a real company?', links: [
        ['LinkedIn', `https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(c)}`],
        ['Zauba Corp (Indian company records)', g(`site:zaubacorp.com "${c}"`)],
        ['Google Maps', `https://www.google.com/maps/search/${encodeURIComponent(c)}`],
      ] },
    ];
  }

  root.Legit = { RULES, FINDINGS, scanText, scanListing, domainOf, emailsIn, emailFlags, registeredOn, ageFlags, verdict, searchLinks };
})(typeof window !== 'undefined' ? window : globalThis);
