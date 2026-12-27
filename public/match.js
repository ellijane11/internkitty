// Reads a resume and internships into skills, scores how well they fit, and works out how to
// tailor the resume to one internship. Plain functions with no page code, so the tests can load it.
(function (root) {
  'use strict';

  // [key, label, group, patterns, implies]. Patterns are tested against resume and posting text.
  // A group says which field a skill belongs to; implies lists what knowing it shows you know too.
  const SKILLS = [
    // Languages
    ['python', 'Python', 'lang', [/\bpython\b/i]],
    ['java', 'Java', 'lang', [/\bjava\b(?!\s*script)/i, /\bcore java\b/i]],
    ['cpp', 'C++', 'lang', [/c\+\+|\bcpp\b/i]],
    ['c', 'C', 'lang', [/\bC\/C\+\+/, /\bC (programming|language)\b/i, /\bembedded C\b/i, /(?:^|[:,]\s?)C(?=\s?(,|$))/m]],
    ['csharp', 'C#', 'lang', [/c#|\bc sharp\b/i], ['dotnet']],
    ['javascript', 'JavaScript', 'lang', [/javascript|ecmascript|(?<![.\w])js\b/i]],
    ['typescript', 'TypeScript', 'lang', [/typescript|(?<![.\w])ts\b(?=,|\s|$)/i], ['javascript']],
    ['go', 'Go', 'lang', [/\bgolang\b/i, /\bGo (lang|developer|programming)\b/]],
    ['rust', 'Rust', 'lang', [/\brust\b/i]],
    ['kotlin', 'Kotlin', 'lang', [/\bkotlin\b/i], ['android']],
    ['swift', 'Swift', 'lang', [/\bswift(ui)?\b/i], ['ios']],
    ['php', 'PHP', 'lang', [/\bphp\b/i], ['backend']],
    ['ruby', 'Ruby', 'lang', [/\bruby\b/i]],
    ['r', 'R', 'lang', [/\bR (programming|language|studio)\b/i, /\bRStudio\b/i, /(?:^|[:,]\s?)R(?=\s?(,|$))/m], ['data-analysis']],
    ['dart', 'Dart', 'lang', [/\bdart\b/i]],
    ['solidity', 'Solidity', 'lang', [/\bsolidity\b/i], ['blockchain']],
    ['bash', 'Shell scripting', 'lang', [/\bbash\b|shell script|\bpowershell\b/i], ['linux']],
    ['matlab', 'MATLAB', 'hardware', [/\bmatlab\b|simulink/i]],
    ['sql', 'SQL', 'db', [/\bsql\b|\bpl\/sql\b|\bt-sql\b/i], ['database']],

    // Front end
    ['html', 'HTML', 'front', [/\bhtml5?\b/i]],
    ['css', 'CSS', 'front', [/\bcss3?\b|\bsass\b|\bscss\b/i]],
    ['react', 'React', 'front', [/\breact(\.?js)?\b(?!\s*native)/i], ['javascript', 'html', 'css', 'frontend']],
    ['nextjs', 'Next.js', 'front', [/\bnext\.?js\b/i], ['react', 'javascript', 'frontend']],
    ['angular', 'Angular', 'front', [/\bangular(js)?\b/i], ['typescript', 'frontend']],
    ['vue', 'Vue', 'front', [/\bvue(\.?js)?\b|\bnuxt/i], ['javascript', 'frontend']],
    ['tailwind', 'Tailwind CSS', 'front', [/\btailwind/i], ['css']],
    ['bootstrap', 'Bootstrap', 'front', [/\bbootstrap\b/i], ['css']],
    ['redux', 'Redux', 'front', [/\bredux\b|\bzustand\b/i], ['react']],
    ['jquery', 'jQuery', 'front', [/\bjquery\b/i], ['javascript']],
    ['pwa', 'Progressive web apps', 'front', [/\bpwa\b|progressive web app|service worker/i], ['frontend', 'javascript']],
    ['frontend', 'Front-end development', 'front', [/front[- ]?end/i]],

    // Back end
    ['node', 'Node.js', 'back', [/\bnode(\.?js)?\b/i], ['javascript', 'backend']],
    ['express', 'Express', 'back', [/\bexpress\.?js\b/i, /\bExpress\b/], ['node', 'backend', 'rest-api']],
    ['django', 'Django', 'back', [/\bdjango\b/i], ['python', 'backend', 'rest-api']],
    ['flask', 'Flask', 'back', [/\bflask\b/i], ['python', 'backend', 'rest-api']],
    ['fastapi', 'FastAPI', 'back', [/\bfast ?api\b/i], ['python', 'backend', 'rest-api']],
    ['spring', 'Spring Boot', 'back', [/\bspring( ?boot)?\b/i], ['java', 'backend', 'rest-api']],
    ['dotnet', '.NET', 'back', [/\.net\b|\basp\.net\b/i], ['backend']],
    ['laravel', 'Laravel', 'back', [/\blaravel\b/i], ['php', 'backend']],
    ['rails', 'Ruby on Rails', 'back', [/\brails\b/i], ['ruby', 'backend']],
    ['rest-api', 'REST APIs', 'back', [/\brest(ful)?\b(?! of)|\bapis?\b|api integration|api development/i]],
    ['graphql', 'GraphQL', 'back', [/\bgraphql\b/i], ['rest-api']],
    ['websockets', 'WebSockets', 'back', [/web ?sockets?|socket\.io|real[- ]time (chat|updates|sync|collaborat)/i]],
    ['auth', 'Authentication (JWT, OAuth)', 'back', [/\bjwt\b|\boauth|authenticat|\blogin\b|sign[- ]?up/i]],
    ['microservices', 'Microservices', 'back', [/micro[- ]?services?/i], ['backend']],
    ['backend', 'Back-end development', 'back', [/back[- ]?end/i]],
    ['fullstack', 'Full-stack development', 'back', [/full[- ]?stack|\bmern\b|\bmean stack\b/i], ['frontend', 'backend']],
    ['web-dev', 'Web development', 'front', [/web (development|developer|dev|app|application)s?\b|website development|\bwordpress\b/i]],

    // Databases
    ['mongodb', 'MongoDB', 'db', [/\bmongo(db)?\b|\bmongoose\b/i], ['nosql', 'database']],
    ['mysql', 'MySQL', 'db', [/\bmysql\b/i], ['sql', 'database']],
    ['postgres', 'PostgreSQL', 'db', [/postgre(s|sql)\b/i], ['sql', 'database']],
    ['sqlite', 'SQLite', 'db', [/\bsqlite\b/i], ['sql', 'database']],
    ['redis', 'Redis', 'db', [/\bredis\b/i], ['nosql', 'database']],
    ['firebase', 'Firebase', 'db', [/\bfirebase\b|\bfirestore\b/i], ['nosql', 'database']],
    ['supabase', 'Supabase', 'db', [/\bsupabase\b/i], ['postgres', 'database']],
    ['nosql', 'NoSQL databases', 'db', [/\bnosql\b|\bdynamodb\b|\bcassandra\b/i], ['database']],
    ['database', 'Databases (DBMS)', 'db', [/\bdbms\b|\bdatabases?\b|\brdbms\b/i]],

    // Cloud and DevOps
    ['aws', 'AWS', 'cloud', [/\baws\b|amazon web services|\bec2\b|\bs3\b|\blambda\b/i], ['cloud']],
    ['azure', 'Azure', 'cloud', [/\bazure\b/i], ['cloud']],
    ['gcp', 'Google Cloud', 'cloud', [/\bgcp\b|google cloud|\bbigquery\b/i], ['cloud']],
    ['cloud', 'Cloud computing', 'cloud', [/\bcloud\b/i]],
    ['docker', 'Docker', 'cloud', [/\bdocker|container(s|ization)?\b/i], ['devops']],
    ['kubernetes', 'Kubernetes', 'cloud', [/\bkubernetes\b|\bk8s\b/i], ['docker', 'devops']],
    ['ci-cd', 'CI/CD', 'cloud', [/ci\/cd|continuous (integration|deployment|delivery)|github actions|\bjenkins\b|\bci pipeline|\bci\b(?= )/i], ['devops']],
    ['devops', 'DevOps', 'cloud', [/\bdevops\b|\bterraform\b|\bansible\b/i]],
    ['linux', 'Linux', 'cloud', [/\blinux\b|\bunix\b|\bubuntu\b/i]],
    ['deployment', 'Deploying to production', 'cloud', [/\bdeploy(ed|ment|ing|s)?\b|\bvercel\b|\bnetlify\b|\bheroku\b|\bhosting\b|in production|to production/i]],
    ['git', 'Git & GitHub', 'tools', [/\bgit\b|\bgithub\b|\bgitlab\b|version control|\bbitbucket\b/i]],
    ['testing', 'Testing', 'tools', [/\btest(s|ing)?\b|\bjest\b|\bpytest\b|\bselenium\b|\bcypress\b|\bqa\b|\bstlc\b|quality assurance/i]],
    ['postman', 'Postman', 'tools', [/\bpostman\b/i], ['rest-api']],
    ['agile', 'Agile / Scrum', 'tools', [/\bagile\b|\bscrum\b|\bjira\b|\bkanban\b/i]],

    // Mobile
    ['android', 'Android', 'mobile', [/\bandroid\b(?![- ]friendly)/i], ['mobile']],
    ['ios', 'iOS', 'mobile', [/\bios\b|\bxcode\b/i], ['mobile']],
    ['flutter', 'Flutter', 'mobile', [/\bflutter\b/i], ['dart', 'mobile']],
    ['react-native', 'React Native', 'mobile', [/react[- ]native|\bexpo\b/i], ['react', 'javascript', 'mobile']],
    ['mobile', 'Mobile app development', 'mobile', [/mobile (app|application|development|developer)|\bapp develop|app development/i]],

    // Core computer science
    ['dsa', 'Data structures & algorithms', 'core', [/data structures?|algorithms?|\bdsa\b|leetcode|codeforces|codechef|competitive programming|min-?heap|binary search|dynamic programming|graph algorithm/i]],
    ['oop', 'Object-oriented programming', 'core', [/\boops?\b|object[- ]oriented/i]],
    ['os', 'Operating systems', 'core', [/operating systems?|\bmultithreading\b|concurrency/i]],
    ['networks', 'Computer networks', 'core', [/computer network|\bnetworking\b|tcp\/ip|\bsubnet|\bvlan\b|\brouting\b|network (configuration|security|support|engineer)/i]],
    ['system-design', 'System design', 'core', [/system design|scalab|distributed systems?|load balanc|caching|\bcache\b/i]],
    ['security', 'Security', 'core', [/cyber ?security|\bsecurity\b|\bsecur(ed|ing)\b|\bcsrf\b|\bxss\b|encryption|password hashing|\bbcrypt\b|\bscrypt\b|\bowasp\b|penetration test|ethical hacking|rate limiting/i]],
    ['blockchain', 'Blockchain / Web3', 'core', [/blockchain|\bweb3\b|smart contracts?|ethereum/i]],

    // AI and data
    ['ml', 'Machine learning', 'ai', [/machine learning|\bml\b|scikit|sklearn|xgboost|regression|classification model/i], ['ai']],
    ['deep-learning', 'Deep learning', 'ai', [/deep learning|neural networks?|\bcnn\b|\brnn\b|\blstm\b|transformers?\b|siamese/i], ['ml', 'ai']],
    ['pytorch', 'PyTorch', 'ai', [/\bpytorch\b/i], ['deep-learning', 'python']],
    ['tensorflow', 'TensorFlow', 'ai', [/\btensorflow\b|\bkeras\b/i], ['deep-learning', 'python']],
    ['nlp', 'NLP', 'ai', [/\bnlp\b|natural language|speech[- ]to[- ]text|text[- ]to[- ]speech|\bmultilingual\b/i], ['ai']],
    ['cv', 'Computer vision', 'ai', [/computer vision|\bopencv\b|image (recognition|processing|classification)|object detection|\byolo\b/i], ['ai']],
    ['llm', 'LLMs', 'ai', [/\bllms?\b|large language model|\bgpt\b|\bollama\b|\bgroq\b|\bgemini\b|\bclaude\b|\bopenai\b|\bllama\b|\bmistral\b|hugging ?face/i], ['genai', 'ai']],
    ['rag', 'RAG (retrieval-augmented generation)', 'ai', [/\brag\b|retrieval[- ]augmented|vector (db|database|search|store)|embeddings?|\bpinecone\b|\bchroma\b|\bfaiss\b/i], ['llm', 'genai', 'nlp', 'ai']],
    ['langchain', 'LangChain', 'ai', [/\blangchain\b|\blanggraph\b|\bllamaindex\b/i], ['llm', 'python']],
    ['genai', 'Generative AI', 'ai', [/generative ai|\bgen ?ai\b|prompt engineering|\bai agents?\b|agentic|chatbots?/i], ['ai']],
    ['ai', 'AI', 'ai', [/\bai\b|artificial intelligence|\bai\/ml\b/i]],
    ['data-science', 'Data science', 'data', [/data scien/i], ['data-analysis', 'python']],
    ['data-analysis', 'Data analysis', 'data', [/data analy|analytics|\bpandas\b|\bnumpy\b|data cleaning|\beda\b|insights/i]],
    ['data-viz', 'Data visualisation', 'data', [/visuali[sz]ation|\bmatplotlib\b|\bseaborn\b|\bplotly\b|dashboards?/i], ['data-analysis']],
    ['excel', 'Excel', 'data', [/\bexcel\b|spreadsheets?|google sheets/i]],
    ['powerbi', 'Power BI', 'data', [/power ?bi\b/i], ['data-viz']],
    ['tableau', 'Tableau', 'data', [/\btableau\b/i], ['data-viz']],
    ['statistics', 'Statistics', 'data', [/statistic|probability|hypothesis test/i]],
    ['data-eng', 'Data engineering', 'data', [/data engineer|\betl\b|\bspark\b|\bhadoop\b|\bairflow\b|data pipelines?/i]],

    // Design
    ['figma', 'Figma', 'design', [/\bfigma\b/i], ['uiux']],
    ['uiux', 'UI/UX design', 'design', [/ui\/ux|\bux\b|\bui design|user experience|user interface|wirefram|figma prototyp/i]],
    ['canva', 'Canva', 'design', [/\bcanva\b/i]],
    ['adobe', 'Photoshop / Illustrator', 'design', [/photoshop|illustrator|adobe|after effects|premiere/i]],
    ['3d', '3D modelling', 'design', [/\bblender\b|3d model|\bmaya\b|\bunity\b|unreal/i]],
    ['video', 'Video editing', 'content', [/video edit|\bpremiere pro\b|final cut|davinci/i]],
    ['graphic', 'Graphic design', 'design', [/graphic design/i]],

    // Other fields, so internships outside tech score low unless the resume shows them
    ['marketing', 'Marketing', 'marketing', [/marketing|\bseo\b|\bsem\b|social media|campaigns?|branding|growth/i]],
    ['sales', 'Sales & business development', 'marketing', [/\bsales\b|business development|lead generation|client acquisition|telecall|cold call/i]],
    ['content', 'Content writing', 'content', [/content (writing|creation|writer)|copywriting|blog|creative writing|editing|proofread/i]],
    ['finance', 'Finance & accounting', 'finance', [/financ|accounting|\btally\b|bookkeeping|taxation|\bauditing\b|\bauditor/i]],
    ['product', 'Product management', 'product', [/product manage|product roadmap|user research|\bprd\b/i]],
    ['hr', 'Recruiting & HR', 'hr', [/\bhr\b|human resources|recruit|talent acquisition/i]],
    ['embedded', 'Embedded systems', 'hardware', [/embedded|microcontroller|\barduino\b|raspberry pi|\bfirmware\b|\brtos\b/i]],
    ['iot', 'IoT', 'hardware', [/\biot\b|internet of things/i]],
    ['vlsi', 'VLSI / chip design', 'hardware', [/\bvlsi\b|verilog|\bvhdl\b|\bfpga\b|\basic\b/i]],
    ['cad', 'CAD', 'hardware', [/\bcad\b|autocad|solidworks|catia|fusion 360/i]],

    // Soft skills, which postings ask for and resumes show through what you did
    ['communication', 'Communication', 'soft', [/communicat|presentation skills|public speaking|presented/i]],
    ['teamwork', 'Teamwork', 'soft', [/team ?work|team player|collaborat/i]],
    ['leadership', 'Leadership', 'soft', [/leadership|\bled\b|\blead\b(?! gen)|mentor|captain|president|coordinat/i]],
    ['problem-solving', 'Problem solving', 'soft', [/problem[- ]solving|analytical (skills|thinking)|critical thinking/i]],
  ];

  const BY_KEY = new Map(SKILLS.map(([key, label, group, patterns, implies = []]) => [key, { key, label, group, patterns, implies }]));
  const label = key => BY_KEY.get(key)?.label ?? key;
  const SOFT = new Set(SKILLS.filter(s => s[2] === 'soft').map(s => s[0]));
  // Broad words that say what kind of role it is, more than a skill to list.
  const ROLE = new Set(['frontend', 'backend', 'fullstack', 'web-dev', 'mobile', 'ai', 'genai', 'database', 'cloud']);

  function extract(text) {
    const found = new Set();
    const t = String(text ?? '');
    for (const { key, patterns } of BY_KEY.values()) if (patterns.some(p => p.test(t))) found.add(key);
    return found;
  }

  // Everything the skills you have show you know too, followed through (React -> JavaScript -> ...).
  function expand(keys) {
    const all = new Set(keys);
    const queue = [...keys];
    while (queue.length) {
      for (const next of BY_KEY.get(queue.pop())?.implies ?? []) if (!all.has(next)) { all.add(next); queue.push(next); }
    }
    if (all.has('frontend') && all.has('backend')) all.add('fullstack');
    if (all.has('frontend') || all.has('backend')) all.add('web-dev');
    if ([...all].some(k => BY_KEY.get(k)?.group === 'lang')) all.add('software');
    return all;
  }
  BY_KEY.set('software', { key: 'software', label: 'Software development', group: 'lang', patterns: [/software (engineer|develop)|\bsde\b|\bswe\b|programming|\bcoding\b|developer intern/i], implies: [] });

  // ---------- Reading a resume ----------
  const HEADINGS = /^(education|academic (details|background)|experience|work experience|professional experience|internships?|employment|projects?|personal projects|academic projects|key projects|technical projects|skills|technical skills|skills (&|and) (tools|interests)|core competencies|certifications?|certificates|licenses (&|and) certifications|achievements|awards|honou?rs|awards (&|and) achievements|publications|research|leadership|positions? of responsibility|extra[- ]?curricular( activities)?|activities|volunteer(ing)?|summary|profile|professional summary|objective|career objective|about me|coursework|relevant coursework|languages|interests|hobbies)\s*:?$/i;
  const BULLET = /^[•·▪●◦○■□➢►▸‣⁃\-–*\u2022\uf0b7\uf0a7\uf076\uf0d8\uf0fc\uf0a8]\s*/;
  const DATE_RANGE = /\b(19|20)\d{2}\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s*[-–—]\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|present|current)/i;
  const LOOKS_LIKE_HEADER = l => / \| |\[(github|website|live|demo|link|code)\]/i.test(l) || DATE_RANGE.test(l);

  // lines: the resume's text, one line each, in reading order.
  function parseResume(lines) {
    lines = (lines ?? []).map(l => String(l).replace(/\s+/g, ' ').trim()).filter(Boolean);
    const text = lines.join('\n');
    const sections = [];
    let section = { name: 'Top', lines: [] };
    sections.push(section);
    for (const l of lines) {
      if (HEADINGS.test(l) && l.length < 45) { section = { name: l.replace(/:$/, ''), lines: [] }; sections.push(section); }
      else section.lines.push(l);
    }

    // Projects and experience become blocks: a title line and the bullets under it.
    const blocks = [];
    for (const s of sections) {
      if (!/experience|internship|employment|project|research|leadership|responsibility|volunteer|extra|activities/i.test(s.name)) continue;
      const bulleted = s.lines.some(l => BULLET.test(l));
      let block = null;
      let lastWasHeader = false;
      const join = (a, b) => (/-$/.test(a) ? a + b : `${a} ${b}`);
      for (const raw of s.lines) {
        const isBullet = bulleted ? BULLET.test(raw) : !LOOKS_LIKE_HEADER(raw);
        const l = raw.replace(BULLET, '');
        const last = block?.bullets[block.bullets.length - 1];
        // Without bullet marks, a line that starts in lower case or follows a hyphen carries on the one above.
        if (!bulleted && isBullet && last && (/^[a-z(]/.test(l) || /[-,]$/.test(last))) {
          block.bullets[block.bullets.length - 1] = join(last, l);
        } else if (isBullet && block) {
          block.bullets.push(l); lastWasHeader = false;
        } else if (!isBullet && block && !lastWasHeader && bulleted && !LOOKS_LIKE_HEADER(raw) && block.bullets.length) {
          block.bullets[block.bullets.length - 1] = join(last, l);  // a bullet that wrapped onto the next line
        } else if (!isBullet && block && lastWasHeader) {
          block.sub.push(l);  // a second header line: place, dates, links
        } else {
          block = { section: s.name, title: l, sub: [], bullets: [] };
          blocks.push(block); lastWasHeader = !isBullet;
          if (isBullet) { block.bullets.push(l); block.title = ''; lastWasHeader = false; }
        }
      }
    }
    for (const b of blocks) {
      b.name = (b.title.split(/\s+\|\s+|,\s|\s[-–—]\s/)[0] || b.title).replace(/\[[^\]]*\]/g, '').trim() || b.section;
      b.skills = extract([b.title, ...b.sub, ...b.bullets].join('\n'));
    }

    const written = extract(text);
    const have = expand(written);
    const words = text.split(/\s+/).length;
    return { text, lines, sections: sections.map(s => s.name), blocks, written, have, fit: fitOf(have), name: lines[0] ?? '', words };
  }

  // How much a resume points at each field, from 0 to 1. The field with the most skills is 1.
  const GROUP_FIELD = { lang: 'Software & web', front: 'Software & web', back: 'Software & web', db: 'Software & web', cloud: 'Software & web', mobile: 'Software & web', core: 'Software & web', tools: 'Software & web', ai: 'Data & AI', data: 'Data & AI', design: 'Design', product: 'Product', hardware: 'Hardware & core engineering', marketing: 'Marketing & sales', content: 'Content & media', finance: 'Finance & quant', hr: 'HR & operations' };
  function fitOf(have) {
    const n = {};
    const add = (field, w) => { n[field] = (n[field] ?? 0) + w; };
    for (const k of have) {
      const g = BY_KEY.get(k)?.group;
      if (GROUP_FIELD[g]) add(GROUP_FIELD[g], 1);
      if (k === 'python' || k === 'sql') add('Data & AI', 1);
      if (g === 'ai' || g === 'data') add('Research & science', 0.5);
      if (g === 'design') add('Content & media', 0.3);
      if (k === 'product' || k === 'data-analysis') add('Business & strategy', 1);
    }
    const max = Math.max(1, ...Object.values(n));
    const fit = {};
    for (const [field, count] of Object.entries(n)) fit[field] = Math.min(1, count / 5) * Math.sqrt(count / max);
    return fit;
  }

  // ---------- Matching an internship ----------
  function jobSkills(item, extraText = '') {
    const listed = (item.skills ?? []).join(', ');
    const found = extract(`${item.title ?? ''}\n${listed}\n${extraText}`);
    if (BY_KEY.get('software').patterns[0].test(item.title ?? '')) found.add('software');
    if (found.size > 1) found.delete('software');
    for (const s of SOFT) if (!extraText) found.delete(s);  // too vague to score from a title
    return found;
  }

  const TOO_SENIOR = /\b(senior|sr\.?|principal|staff|lead)\b|\bph\.?d\b|\bmaster'?s\b|\bmba\b|\bpost[- ]?doc/i;

  // 0 to 100: how well this resume fits the internship.
  function score(item, profile, extraText = '') {
    if (!profile) return null;
    const asks = jobSkills(item, extraText);
    // A skill written on the resume counts fully; one that only follows from others counts most of the way.
    const hits = [...asks].reduce((n, k) => n + (profile.written.has(k) ? 1 : profile.have.has(k) ? 0.75 : 0), 0);
    const fit = item.category === 'Campus ambassador' ? 0.05 : item.category === 'Other' ? 0.2 : profile.fit[item.category] ?? 0;
    const skillPart = (hits + 0.5) / (asks.size + 1);
    let s = 100 * (0.55 * skillPart + 0.45 * fit);
    if (TOO_SENIOR.test(item.title ?? '')) s -= 25;
    if (item.degrees?.length && !item.degrees.some(d => /bachelor|undergrad/i.test(d))) s -= 20;
    return Math.max(0, Math.min(99, Math.round(s)));
  }

  // ---------- Today's picks ----------
  // prefs: { where: 'india' | 'any', paid: bool }. Ranks open internships for the resume, adding
  // what makes one worth applying to today: pay, a close apply-by date, a new posting, being saved.
  function rankForToday(items, profile, { now = Date.now(), prefs = {}, exclude = new Set(), scoreOf = i => score(i, profile) } = {}) {
    const DAY = 864e5;
    const out = [];
    for (const i of items) {
      if (i.closed || i.mark === 'hidden' || i.mark === 'applied' || exclude.has(i.id)) continue;
      const due = i.deadline ? Date.parse(i.deadline) : null;
      if (due && due < now) continue;
      if (i.sponsorship) continue;
      if ((prefs.where ?? 'india') === 'india' && i.region !== 'india') continue;
      if (prefs.paid && !(i.pay > 0)) continue;
      const match = scoreOf(i);
      if (match < 45) continue;
      let rank = match;
      const why = [];
      if (i.pay >= 20000) { rank += 10; why.push(`Pays ${i.stipend}`); }
      else if (i.pay >= 8000) { rank += 6; why.push(`Pays ${i.stipend}`); }
      else if (i.pay === 0) rank -= 12;
      if (due && due - now < 7 * DAY) { rank += due - now < 2 * DAY ? 9 : 6; why.push('Closes soon'); }
      const posted = i.posted ?? i.firstSeen;
      if (posted && now - posted < 3 * DAY) { rank += 5; why.push('Posted in the last 3 days'); }
      if (i.mark === 'saved') { rank += 8; why.push('You saved it'); }
      if (i.mode === 'remote') why.push('Work from home');
      out.push({ item: i, match, rank, why });
    }
    out.sort((a, b) => b.rank - a.rank);
    // One per company, so a company with fifty listings doesn't fill the day.
    const companies = new Set();
    return out.filter(p => {
      const c = String(p.item.company).toLowerCase();
      if (companies.has(c)) return false;
      companies.add(c);
      return true;
    });
  }

  // ---------- Tailoring a resume to one internship ----------
  const ROLE_TITLE = [
    ['fullstack', 'Full-stack developer'], ['frontend', 'Front-end developer'], ['backend', 'Back-end developer'],
    ['mobile', 'App developer'], ['genai', 'AI developer'], ['ml', 'Machine learning developer'], ['ai', 'AI/ML developer'],
    ['data-science', 'Data science student'], ['data-analysis', 'Data analyst'], ['uiux', 'UI/UX designer'],
    ['web-dev', 'Web developer'], ['cloud', 'Cloud & DevOps learner'], ['security', 'Security enthusiast'],
  ];
  const WEAK_START = /^(worked on|responsible for|helped|assisted|involved in|participated in|was part of|did|made)\b/i;
  const STOP = new Set('a an and are as at be by for from has have in is it its of on or our that the their this to we will with you your who what when where which while about across after all also any can etc into more most must not only other over per such than them then they these those through under up use using via within without work working intern internship interns role team company candidate candidates required requirements preferred ability strong good knowledge understanding experience skills skill years year day days week weeks month months able looking join based plus well including include includes like new should would could may need'.split(' '));

  // Words a pasted description repeats that the resume never uses: likely keywords for an ATS filter.
  function repeatedWords(jd, resumeText) {
    const have = String(resumeText).toLowerCase();
    const counts = new Map();
    for (const w of String(jd).toLowerCase().match(/[a-z][a-z+#.\-]{2,}/g) ?? []) {
      const word = w.replace(/[.\-]+$/, '');
      if (STOP.has(word) || word.length < 3) continue;
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
    return [...counts].filter(([w, n]) => n >= 2 && !have.includes(w)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([w]) => w);
  }

  function tailor(item, profile, jd = '') {
    const asks = jobSkills(item, jd);
    const shown = [...asks].filter(k => k !== 'software');
    const written = shown.filter(k => profile.written.has(k));
    const implied = shown.filter(k => !profile.written.has(k) && profile.have.has(k));
    const missing = shown.filter(k => !profile.have.has(k));
    const want = new Set([...asks, ...[...asks].flatMap(k => BY_KEY.get(k)?.implies ?? [])]);

    // Blocks and bullets that show what the internship asks for, most first. A skill named outright
    // counts fully, one the block's skills imply (TypeScript -> JavaScript) counts half.
    const overlap = keys => {
      const direct = [...keys].filter(k => want.has(k));
      const via = [...expand(keys)].filter(k => asks.has(k) && !keys.has(k));
      return direct.filter(k => !ROLE.has(k)).length + direct.length * 0.25 + via.length * 0.5;
    };
    const blocks = profile.blocks.filter(b => b.title)
      .map(b => ({ name: b.name, section: b.section, hits: [...expand(b.skills)].filter(k => asks.has(k) || (b.skills.has(k) && want.has(k))), score: overlap(b.skills) }))
      .filter(b => b.score > 0).sort((a, b) => b.score - a.score);
    const bullets = profile.blocks.flatMap(b => b.bullets.map(text => ({ text, from: b.name, keys: extract(text) })))
      .map(b => ({ text: b.text, from: b.from, hits: [...b.keys].filter(k => want.has(k)), score: overlap(b.keys) }))
      .filter(b => b.score > 0).sort((a, b) => b.score - a.score).slice(0, 4);

    // The resume's own skills that cover the most of what the posting asks for: React covers
    // JavaScript, HTML and CSS, so it leads ahead of them.
    const lead = [...profile.written].filter(k => !ROLE.has(k) && !SOFT.has(k) && k !== 'software')
      .map(k => ({ k, cover: [...expand([k])].filter(x => asks.has(x)).length + (asks.has(k) ? 0.5 : 0) }))
      .filter(x => x.cover > 0).sort((a, b) => b.cover - a.cover).slice(0, 3).map(x => x.k);
    const role = ROLE_TITLE.find(([k]) => asks.has(k))?.[1] ?? (item.category === 'Data & AI' ? 'AI/ML developer' : item.category === 'Design' ? 'Designer' : 'Software developer');
    const headline = lead.length ? `${role} · ${lead.map(label).join(', ')}` : role;

    const tips = [];
    const projectSection = profile.blocks.filter(b => /project/i.test(b.section));
    if (blocks[0] && /project/i.test(blocks[0].section) && projectSection[0] && projectSection[0].name !== blocks[0].name) {
      tips.push(`Move <b>${blocks[0].name}</b> to the top of your Projects. It shows ${blocks[0].hits.filter(k => !ROLE.has(k)).slice(0, 3).map(label).join(', ') || 'what this role asks for'}, and recruiters often read only the first project.`);
    }
    if (implied.length) tips.push(`Write ${implied.map(k => `<b>${label(k)}</b>`).join(', ')} into your Skills line. Your other skills show you know ${implied.length > 1 ? 'them' : 'it'}, but resume filters (ATS) only find the exact words.`);
    if (lead.length > 1) tips.push(`Start your Skills line with ${lead.map(label).join(', ')}, so the skills this posting cares about are seen first.`);
    if (missing.length) tips.push(`Not on your resume: ${missing.map(k => `<b>${label(k)}</b>`).join(', ')}. If you've used ${missing.length > 1 ? 'them' : 'it'}, add a bullet that shows where. If not, don't add ${missing.length > 1 ? 'them' : 'it'}: say in your cover note that you're learning, or build a small project with ${missing.length > 1 ? 'one' : 'it'} first.`);
    const weak = profile.blocks.flatMap(b => b.bullets).filter(b => WEAK_START.test(b));
    if (weak.length) tips.push(`Start bullets with a strong verb (Built, Designed, Cut, Shipped), not "${weak[0].match(WEAK_START)[0]}".`);
    const bulletsAll = profile.blocks.flatMap(b => b.bullets);
    const numbered = bulletsAll.filter(b => /\d/.test(b)).length;
    if (bulletsAll.length && numbered / bulletsAll.length < 0.4) tips.push('Add numbers to more bullets: users, response time, test count, accuracy, people on the team. Numbers make a bullet believable.');
    tips.push(...(CATEGORY_TIPS[item.category] ?? CATEGORY_TIPS.default));

    const asked = shown.length;
    const have = written.length + implied.length;
    return { written, implied, missing, blocks: blocks.slice(0, 3), bullets, headline, tips, match: score(item, profile, jd), summary: asked ? `${have} of the ${asked} things this posting asks for are on your resume or follow from it.` : 'This posting lists no skills, so this is based on its title and field.', repeated: jd ? repeatedWords(jd, profile.text) : [] };
  }

  const CATEGORY_TIPS = {
    'Software & web': ['Put a live link and a GitHub link on each project. Reviewers click them.', 'For each project, say what you built and how it works (auth, real-time sync, deployment), not only the tools.'],
    'Data & AI': ['Name the model, the data and a result for each AI project: accuracy, latency, number of documents, languages.', 'Say how you checked the output was right (evaluation, tests, guarding against made-up answers).'],
    Design: ['Link a portfolio (Figma, Behance or your own site) at the top, next to your email.', 'Describe the user problem and what changed because of your design.'],
    Product: ['Show decisions: what you chose to build, for whom, and how you knew it worked.', 'Mention users, feedback and metrics from your projects.'],
    default: ['Mirror the posting\'s own words for the skills you really have.', 'Keep it to one page and put your strongest, most relevant work first.'],
  };

  // The message to paste into an AI chat to rewrite the resume for one internship.
  function aiPrompt(item, profile, jd = '') {
    const job = [
      `Internship: ${item.title} at ${item.company}`,
      item.skills?.length && `Skills it lists: ${item.skills.join(', ')}`,
      item.locations?.length && `Location: ${item.locations.join(', ')}`,
      `Posting: ${item.url}`,
      jd && `\nJob description:\n${jd.trim()}`,
    ].filter(Boolean);
    return [
      'Help me tailor my resume to an internship. Keep every fact true: do not invent experience, numbers, tools or skills I do not have.',
      '',
      ...job,
      '',
      'Please give me:',
      '1. A one-line headline for the top of my resume aimed at this role.',
      '2. Which projects and experience to put first, and which to cut or shorten.',
      '3. Rewritten bullets for my two most relevant projects, using the posting\'s wording where it is true for me, with numbers I already have.',
      '4. My skills line, reordered for this role.',
      '5. Skills the role wants that I don\'t show, and a quick way to learn or prove each.',
      '',
      'My resume:',
      profile.text,
    ].join('\n');
  }

  // ---------- Resume health ----------
  function health(profile, links = []) {
    const out = [];
    const all = `${profile.text}\n${links.join('\n')}`;
    const bullets = profile.blocks.flatMap(b => b.bullets);
    if (!/linkedin\.com|linkedin/i.test(all)) out.push(['warn', 'Add your LinkedIn profile next to your email. Recruiters look for it.']);
    if (!/github\.com|github/i.test(all) && profile.have.has('software')) out.push(['warn', 'Add your GitHub link so reviewers can see your code.']);
    if (!profile.sections.some(s => /certif/i.test(s))) out.push(['info', 'There\'s no Certifications section. One or two certificates from the Certificates tab can fill it.']);
    if (bullets.length) {
      const numbered = bullets.filter(b => /\d/.test(b)).length;
      out.push(numbered / bullets.length >= 0.4 ? ['good', `${numbered} of your ${bullets.length} bullets have numbers in them. Good: numbers make claims believable.`] : ['warn', `Only ${numbered} of your ${bullets.length} bullets have numbers. Add users, time saved, accuracy or test counts where you can.`]);
      const weak = bullets.filter(b => WEAK_START.test(b));
      if (weak.length) out.push(['warn', `${weak.length} bullet${weak.length > 1 ? 's start' : ' starts'} weakly ("${weak[0].slice(0, 40)}…"). Start with a verb like Built, Designed, Led or Cut.`]);
      const long = bullets.filter(b => b.split(/\s+/).length > 32);
      if (long.length) out.push(['info', `${long.length} bullet${long.length > 1 ? 's are' : ' is'} over 32 words. Split or trim them so each reads in one glance.`]);
    }
    if (profile.words > 750) out.push(['info', `About ${profile.words} words. For an internship, one page (roughly 450 to 700 words) reads best.`]);
    if (!profile.blocks.length) out.push(['info', 'Couldn\'t find Projects or Experience headings, so advice about projects is limited. Using those exact headings also helps resume filters.']);
    return out;
  }

  // ---------- Streak ----------
  const dayKey = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const prevDay = key => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1, 12)); };

  // log: [{ at }]. current counts back from today, or from yesterday if today has nothing yet.
  function streak(log, now = Date.now()) {
    const days = new Set(log.map(e => dayKey(e.at)));
    const today = dayKey(now);
    let current = 0;
    for (let d = days.has(today) ? today : prevDay(today); days.has(d); d = prevDay(d)) current++;
    let best = 0;
    for (const d of days) {
      if (days.has(prevDay(d))) continue;  // only count from the first day of each run
      let n = 0;
      for (let x = d; days.has(x); x = dayKeyNext(x)) n++;
      best = Math.max(best, n);
    }
    const todayCount = log.filter(e => dayKey(e.at) === today).length;
    return { current, best, today: todayCount, doneToday: todayCount > 0, days };
  }
  const dayKeyNext = key => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + 1, 12)); };

  root.Match = { SKILLS: BY_KEY, label, extract, expand, parseResume, jobSkills, score, rankForToday, tailor, aiPrompt, health, streak, dayKey };
})(typeof window !== 'undefined' ? window : globalThis);
