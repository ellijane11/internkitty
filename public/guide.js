// What the Interview prep and Certificates tabs show. Every video and link was checked to open
// on 27 Dec 2026. Prices and free offers change, so the page asks people to check before paying.
(function (root) {
  'use strict';
  const yt = id => `https://www.youtube.com/watch?v=${id}`;

  // Each section: notes (short points worth knowing), videos, links, and a checklist to tick off.
  const PREP = [
    {
      id: 'plan', title: 'How internship interviews work', blurb: 'What happens between applying and an offer, and a four-week plan.',
      notes: [
        '<b>Online assessment (OA).</b> Usually 60 to 90 minutes on HackerRank, HackerEarth, Codility or Mettl: 2 or 3 coding problems, often with aptitude or CS multiple choice questions.',
        '<b>Technical rounds (1 or 2).</b> A coding problem you solve while talking, then questions on your projects and CS basics (OOP, DBMS, OS, networks).',
        '<b>HR or managerial round.</b> Tell me about yourself, why this company, teamwork and failure stories, availability and stipend.',
        'Startups on Internshala and Unstop often skip the OA and ask for a small assignment instead, such as building a page or an API in 2 to 5 days. Treat it like a portfolio piece.',
        '<b>A four-week plan.</b> Week 1: arrays, hashing, two pointers, OOP. Week 2: linked lists, stacks, trees, DBMS and SQL. Week 3: graphs, heaps, OS and networks, project stories. Week 4: dynamic programming, mock interviews, behavioural answers. Do 2 or 3 problems a day.',
      ],
      videos: [
        [yt('XKu_SEDAykw'), 'Example coding interview at Google', 'Life at Google'],
        [yt('rw4s4M3hFfs'), 'Google coding interview with a normal software engineer', 'Clément Mihailescu'],
      ],
      links: [
        ['https://www.techinterviewhandbook.org/', 'Tech Interview Handbook', 'Free guide to every stage, from resume to offer'],
        ['https://roadmap.sh/', 'roadmap.sh', 'Step-by-step roadmaps for frontend, backend, AI and more'],
      ],
      checklist: ['Picked the roles I\'m aiming for', 'Set a daily study time', 'Resume is tailored and saved as PDF'],
    },
    {
      id: 'dsa', title: 'Coding rounds: data structures and algorithms', blurb: 'Patterns that solve most interview problems, and how to talk through them.',
      notes: [
        '<b>Learn patterns, not problems.</b> Most questions are a known pattern in disguise: hashing, two pointers, sliding window, binary search, stack, BFS/DFS, heap, backtracking, dynamic programming.',
        '<b>The method, out loud:</b> 1) repeat the problem and ask about input size, duplicates, negatives and empty input; 2) walk through an example; 3) say the brute force and its complexity; 4) improve it; 5) code; 6) test with your example and an edge case; 7) state time and space complexity.',
        'Stuck for 25 minutes? Read the solution, close it, and write it yourself the next day. Revisit problems after 3 and 7 days.',
        '<b>Complexity to know cold:</b> hash map get/put O(1), sorting O(n log n), binary search O(log n), heap push/pop O(log n), BFS/DFS O(V + E).',
        'Use one language in every interview. C++, Java or Python are all fine. Know its standard library: maps, sets, heaps, sorting with a custom comparator.',
      ],
      videos: [
        [yt('BgLTDT03QtU'), 'Big-O notation for coding interviews', 'NeetCode'],
        [yt('RBSGKlAvoiM'), 'Data structures, easy to advanced (full course)', 'freeCodeCamp'],
        [yt('8hly31xKli0'), 'Algorithms and data structures for beginners (full course)', 'freeCodeCamp'],
      ],
      links: [
        ['https://ellijane11.github.io/dodo150/', 'dodo150 (your own app)', '150 classic problems with solutions and step-by-step animations'],
        ['https://neetcode.io/practice', 'NeetCode 150', 'The problem list most people follow, grouped by pattern, with video solutions'],
        ['https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2', 'Striver\'s A2Z DSA sheet', 'Popular for Indian placements, from basics up'],
        ['https://www.techinterviewhandbook.org/grind75/', 'Grind 75', 'A plan that fits the problems to the weeks you have'],
        ['https://leetcode.com/studyplan/top-interview-150/', 'LeetCode Top Interview 150', 'Practice on LeetCode itself'],
      ],
      checklist: ['Arrays and hashing', 'Two pointers', 'Sliding window', 'Stack', 'Binary search', 'Linked list', 'Trees', 'Heaps / priority queue', 'Backtracking', 'Graphs (BFS, DFS)', 'Dynamic programming (1-D)', 'Dynamic programming (2-D)', 'Greedy and intervals'],
    },
    {
      id: 'core', title: 'CS fundamentals: OOP, DBMS, OS, networks', blurb: 'Indian interviewers ask these a lot, even for web roles.',
      notes: [
        '<b>OOP.</b> Four pillars: encapsulation (hide data behind methods), abstraction (show what, hide how), inheritance (reuse a parent\'s behaviour), polymorphism (one call, different behaviour: overloading at compile time, overriding at run time). Also: abstract class vs interface, constructors, access modifiers.',
        '<b>DBMS.</b> ACID (atomicity, consistency, isolation, durability). Normalisation 1NF to BCNF removes duplicate data. Indexes make reads fast and writes slower. Know INNER/LEFT joins, GROUP BY with HAVING, and the "second highest salary" query. SQL vs NoSQL: fixed schema and joins vs flexible documents and easy horizontal scaling.',
        '<b>Operating systems.</b> A process has its own memory; threads share memory inside a process. Deadlock needs all four: mutual exclusion, hold and wait, no preemption, circular wait. Know paging and virtual memory, CPU scheduling (FCFS, SJF, round robin), mutex vs semaphore.',
        '<b>Networks.</b> TCP is reliable and ordered (handshake, retries); UDP is fast with no guarantees (video calls, games). HTTP vs HTTPS (TLS encryption). DNS turns names into IP addresses. Be ready for "what happens when you type a URL and press Enter": DNS lookup, TCP + TLS handshake, HTTP request, server response, browser renders.',
      ],
      videos: [
        [yt('c8lY_qmXxpI'), 'OS + CN + OOP + DBMS: core CS in one video', 'Dev. Shivansh Vasu'],
        [yt('dl00fOOYLOM'), 'Complete DBMS in one video, for placement interviews', 'CodeHelp by Babbar'],
        [yt('h8J7X1cEG4E'), 'OS interview questions in one shot', 'Gate Smashers'],
        [yt('mlIUKyZIUUU'), 'OOP in one shot (C++), for placement interviews', 'Apna College'],
        [yt('pTB0EiLXUC8'), 'Object-oriented programming, simplified', 'Programming with Mosh'],
        [yt('HXV3zeQKqGY'), 'SQL full database course for beginners', 'freeCodeCamp'],
        [yt('AEaKrq3SpW8'), 'The Internet (how networks work)', 'CrashCourse'],
      ],
      links: [
        ['https://www.geeksforgeeks.org/dbms/last-minute-notes-dbms/', 'DBMS last-minute notes', 'GeeksforGeeks'],
        ['https://www.geeksforgeeks.org/operating-systems/last-minute-notes-operating-systems/', 'OS last-minute notes', 'GeeksforGeeks'],
        ['https://www.geeksforgeeks.org/computer-networks/last-minute-notes-computer-network/', 'Computer networks last-minute notes', 'GeeksforGeeks'],
        ['https://sqlbolt.com/', 'SQLBolt', 'Interactive SQL lessons in the browser'],
      ],
      checklist: ['OOP four pillars with examples', 'Abstract class vs interface', 'ACID and transactions', 'Normalisation', 'Indexes', 'Joins and GROUP BY queries', 'Process vs thread', 'Deadlock conditions', 'Paging and virtual memory', 'TCP vs UDP', 'What happens when you type a URL'],
    },
    {
      id: 'stack', title: 'Web, backend and AI concepts', blurb: 'What interviewers ask about the tools on a full-stack or AI resume.',
      notes: [
        '<b>REST.</b> Resources at URLs, HTTP verbs (GET reads, POST creates, PUT/PATCH updates, DELETE removes), status codes (200, 201, 400, 401 vs 403, 404, 500), stateless requests.',
        '<b>Auth.</b> Sessions keep state on the server behind a cookie; a JWT is a signed token the client sends each time. Know where you stored it, how it expires, and why passwords are hashed with bcrypt or scrypt and never encrypted.',
        '<b>WebSockets.</b> One long-lived two-way connection, so the server can push updates (chat, live location). Compare with polling. Socket.IO adds rooms, reconnects and fallbacks.',
        '<b>Race conditions.</b> Two users act at once, such as two drivers accepting one ride. Fix with an atomic update (findOneAndUpdate with a condition), a transaction, or a unique index.',
        '<b>RAG.</b> Split documents into chunks, embed them, store the vectors, retrieve the closest chunks for a question, and give them to the LLM as context. It reduces made-up answers and keeps knowledge up to date without retraining.',
        '<b>React.</b> Components, props vs state, the effect hook and its dependency array, keys in lists, why re-renders happen, and server rendering in Next.js.',
      ],
      videos: [
        [yt('lsMQRaeKNDk'), 'What is a REST API?', 'IBM Technology'],
        [yt('7Q17ubqLfaM'), 'What is JWT and why use it', 'Web Dev Simplified'],
        [yt('1BfCnjr_Vjg'), 'WebSockets in 100 seconds, and Socket.io', 'Fireship'],
        [yt('T-D1OfcDW1M'), 'What is retrieval-augmented generation (RAG)?', 'IBM Technology'],
        [yt('-bt_y4Loofg'), 'MongoDB in 100 seconds', 'Fireship'],
        [yt('zsjvFFKOm3c'), 'SQL explained in 100 seconds', 'Fireship'],
        [yt('Gjnup-PuquQ'), 'Docker in 100 seconds', 'Fireship'],
        [yt('hwP7WQkmECE'), 'Git explained in 100 seconds', 'Fireship'],
      ],
      links: [
        ['https://roadmap.sh/backend', 'Backend roadmap', 'roadmap.sh'],
        ['https://roadmap.sh/frontend', 'Frontend roadmap', 'roadmap.sh'],
      ],
      checklist: ['HTTP methods and status codes', 'Sessions vs JWT', 'Password hashing', 'WebSockets vs polling', 'SQL vs NoSQL for my projects', 'Race conditions and atomic updates', 'How RAG works, end to end', 'React state, effects and re-renders'],
    },
    {
      id: 'design', title: 'System design basics', blurb: 'Interns rarely get a full design round, but "how would you scale your project?" comes up.',
      notes: [
        '<b>A simple order to follow:</b> clarify requirements and users, estimate scale, define the API, sketch the data model, draw the high-level boxes, then find the bottleneck and fix it.',
        '<b>Scaling.</b> Vertical means a bigger machine; horizontal means more machines behind a load balancer. Keep servers stateless so any of them can answer.',
        '<b>Caching</b> (Redis, CDN) for repeated reads. <b>Replication</b> for read load and safety, <b>sharding</b> for data too big for one machine. <b>Queues</b> for slow work such as emails and PDF exports.',
        'Practise on your own projects: what breaks first if 100,000 people use it at once, and how would you fix it?',
      ],
      videos: [
        [yt('i53Gi_K3o7I'), '20 system design concepts in 10 minutes', 'NeetCode'],
        [yt('xpDnVSmNFX0'), 'Horizontal vs vertical scaling', 'Gaurav Sen'],
        [yt('bUHFg8CZFws'), 'System design interview: a step-by-step guide', 'System Design Interview'],
        [yt('vvhC64hQZMk'), 'WhatsApp system design: chat messaging', 'Gaurav Sen'],
        [yt('F2FmTdLtb_4'), 'System design concepts course (full)', 'freeCodeCamp'],
      ],
      links: [['https://github.com/donnemartin/system-design-primer', 'System Design Primer', 'The best-known free guide, on GitHub']],
      checklist: ['Load balancer and stateless servers', 'Caching', 'Replication and sharding', 'Message queues', 'Scaled one of my own projects on paper'],
    },
    {
      id: 'projects', title: 'Explaining your projects', blurb: 'Every technical round asks about your resume. Have a two-minute story for each project.',
      notes: [
        '<b>The two-minute story:</b> the problem and who it\'s for, what you built, your part in it, the tech and why you chose it, the hardest bug or decision, the result in numbers, and what you\'d do differently.',
        'Expect follow-ups on anything written on the resume. If a tool is listed, be ready to explain how it works, not just that you used it.',
        'Keep a live demo link and the GitHub repo ready to share on screen.',
        'Say "I" for what you did and "we" for the team. Interviewers want to know your part.',
      ],
      videos: [
        [yt('tS4asIy-k_4'), 'How to explain your projects in interviews, step by step', 'Aishwarya Mahapatra'],
        [yt('pPPbLeIX_f0'), 'How to explain your project during an interview: 11 tips', 'Technical Suneja'],
      ],
      links: [],
      checklist: [],  // filled with one item per project on the resume
    },
    {
      id: 'behavioral', title: 'HR and behavioural questions', blurb: 'Stories about you, told with the STAR method.',
      notes: [
        '<b>STAR:</b> Situation (one line of context), Task (what you had to do), Action (what you did: most of the answer), Result (what changed, with a number if you can, and what you learned).',
        '<b>Tell me about yourself</b> (60 to 90 seconds): present (CS student at your college, what you build), past (your internship and best project), future (why this role fits what you want to learn).',
        '<b>Why this company?</b> Name something real: their product, tech stack or users, and connect it to your projects.',
        '<b>Weakness:</b> a real but fixable one, with what you\'re doing about it.',
        'Prepare 5 or 6 stories you can bend to fit most questions: a hard technical problem, a team conflict, a failure, a tight deadline, learning something fast, leading or helping others.',
        'At the end, always ask 2 or 3 questions: what an intern\'s first month looks like, what the team is building now, how success is measured.',
      ],
      videos: [
        [yt('kayOhGRcNt4'), 'Tell me about yourself: a good answer', 'Linda Raynier'],
        [yt('OYNgoVxOVLk'), 'STAR method: answering the top 9 behavioural questions', 'CareerVidz'],
        [yt('DbsxmqlCems'), 'Top 7 questions to ask an interviewer', 'Big Interview'],
        [yt('5zOuUbTW8pY'), 'Questions to ask at the end of an interview, from a hiring manager', 'BeTopTen'],
      ],
      links: [
        ['https://www.techinterviewhandbook.org/behavioral-interview/', 'Behavioural interview guide', 'Tech Interview Handbook'],
        ['https://www.amazon.jobs/content/en/our-workplace/leadership-principles', 'Amazon Leadership Principles', 'Amazon\'s HR rounds are built on these; good prompts for any company'],
      ],
      checklist: ['Tell me about yourself (practised out loud)', 'Why this company (template)', 'Story: a hard technical problem', 'Story: a team conflict', 'Story: a failure and what I learned', 'Story: a tight deadline', 'Story: learning something fast', '3 questions to ask the interviewer'],
    },
    {
      id: 'soft', title: 'Communication and soft skills', blurb: 'How you think out loud matters as much as the answer.',
      notes: [
        '<b>Think out loud</b> in coding rounds. Silence makes it hard for the interviewer to help or give credit.',
        '<b>Answer first, then explain.</b> Start with the one-line answer, then the detail.',
        'It\'s fine to say "I haven\'t used that, but here\'s how I\'d approach it". Guessing confidently is worse.',
        'Ask clarifying questions before solving. It shows how you\'d work on a real team.',
        'Slow down, pause instead of saying "um", and check in: "Shall I go deeper into the database part?"',
      ],
      videos: [[yt('Unzc731iCUY'), 'How to Speak (Patrick Winston\'s famous lecture)', 'MIT OpenCourseWare']],
      links: [
        ['https://ellijane11.github.io/two-minute-talk/', 'Two Minute Talk (your own app)', 'Practise speaking on a topic for two minutes'],
        ['https://developers.google.com/tech-writing', 'Google Technical Writing courses', 'Free; helps with clear resumes, READMEs and emails'],
      ],
      checklist: ['Recorded myself answering "Tell me about yourself"', '3 sessions on Two Minute Talk', 'Explained a project to a friend without jargon', 'Solved a problem out loud, start to finish'],
    },
    {
      id: 'oa', title: 'Online assessments and aptitude', blurb: 'Clearing the first filter.',
      notes: [
        'Read every question first and start with the one you\'re surest of. Partial marks for passing some test cases still count.',
        'Check edge cases before submitting: empty input, one element, very large numbers (use long or long long), duplicates.',
        'Aptitude sections often cover percentages, ratios, time and work, speed and distance, probability, number series and logical puzzles.',
        'Tests are proctored (camera, tab switching). Don\'t switch tabs or paste code from elsewhere.',
      ],
      videos: [],
      links: [
        ['https://www.indiabix.com/', 'IndiaBix', 'Free aptitude and reasoning practice'],
        ['https://www.hackerrank.com/skills-verification', 'HackerRank skills tests', 'Practise in the same editor many OAs use'],
      ],
      checklist: ['Did one timed 90-minute practice test', 'Aptitude: percentages and ratios', 'Aptitude: time, work and distance', 'Aptitude: probability', 'Logical reasoning'],
    },
    {
      id: 'day', title: 'Mock interviews and the day itself', blurb: 'Practise with people, then show up ready.',
      notes: [
        'Do at least two mock interviews with a friend or a peer platform before the real one. Swap roles: being the interviewer teaches a lot.',
        '<b>The day before:</b> reread the posting and your resume, prepare your intro, and look up the company\'s product.',
        '<b>On the day:</b> test camera, mic and internet; sit somewhere quiet; keep your resume, the posting, water, pen and paper nearby; join 5 minutes early.',
        'After: send a short thank-you email the same day, and write down the questions you were asked so you can prepare better next time.',
      ],
      videos: [[yt('PzgKkoTPiac'), '12 questions to ask at the end of an interview', 'Life Work Balance']],
      links: [
        ['https://www.pramp.com/', 'Pramp', 'Free peer-to-peer mock interviews'],
        ['https://www.geeksforgeeks.org/interview-experiences/company-interview-corner/', 'Company interview experiences', 'GeeksforGeeks: read what each company asked'],
      ],
      checklist: ['Mock interview 1', 'Mock interview 2', 'Prepared a quiet setup that works', 'Thank-you email template ready'],
    },
  ];

  // Questions an interviewer is likely to ask about a skill on the resume, each with what a good answer covers.
  const SKILL_QUESTIONS = {
    react: [['Why does a React component re-render, and how do you stop needless re-renders?', 'State or props change, a parent re-renders; memo, useMemo/useCallback, splitting state.'], ['What does the dependency array in the effect hook do?', 'Runs the effect when those values change; empty means once; missing means every render; cleanup.']],
    nextjs: [['What does Next.js give you over plain React?', 'File routing, server rendering and static pages, API routes, image and font optimisation.'], ['Server components vs client components?', 'Server ones render on the server with no JS sent; client ones need "use client" for state and events.']],
    node: [['How does Node.js handle many requests on one thread?', 'Event loop, non-blocking I/O, callbacks/promises; CPU-heavy work blocks it.']],
    express: [['What is middleware in Express?', 'Functions run in order on each request: parsing, auth, logging, errors; next().'], ['How do you structure error handling in an API?', 'Central error middleware, proper status codes, validation before the handler.']],
    mongodb: [['Why MongoDB for this project instead of SQL?', 'Flexible documents, nested data, quick iteration; trade-off on joins and transactions.'], ['How did you stop two users updating the same document at once?', 'Atomic update with a condition (findOneAndUpdate), transactions, unique indexes.'], ['What is an index and when does it hurt?', 'Speeds reads on a field; costs space and slows writes.']],
    sql: [['Write a query for the second-highest salary.', 'ORDER BY ... LIMIT 1 OFFSET 1, or MAX below MAX, or DENSE_RANK.'], ['INNER vs LEFT join?', 'Only matching rows vs all left rows with NULLs where no match.']],
    'rest-api': [['What makes an API RESTful?', 'Resources as URLs, HTTP verbs, stateless, proper status codes.'], ['PUT vs PATCH?', 'Replace the whole resource vs change some fields.']],
    auth: [['Where did you store the JWT and why?', 'httpOnly cookie (safer from XSS) vs localStorage; expiry and refresh tokens.'], ['How are passwords stored?', 'Hashed with a salt using bcrypt/scrypt/argon2, never encrypted or plain.']],
    websockets: [['Why WebSockets instead of polling?', 'Server can push instantly over one open connection; less wasted requests.'], ['How did you scale or secure the socket connection?', 'Auth on connect (JWT), rooms, reconnect handling, sticky sessions or a Redis adapter.']],
    typescript: [['What does TypeScript catch that JavaScript doesn\'t?', 'Type errors at build time, safer refactors, editor help; types vanish at run time.']],
    javascript: [['Explain closures with an example.', 'A function remembers variables from where it was created; counters, private state.'], ['== vs ===, and let/const vs var?', 'Type coercion vs strict; block scope and hoisting.']],
    python: [['List vs tuple vs set vs dict?', 'Mutable ordered, immutable, unique unordered, key-value with fast lookup.'], ['What are decorators?', 'Functions that wrap other functions to add behaviour, like logging or auth.']],
    django: [['Explain Django\'s request flow.', 'URL routing to a view, ORM models, templates or serializers, middleware.']],
    flask: [['Flask vs Django: why did you choose Flask?', 'Small and flexible vs batteries included; you add only what you need.']],
    java: [['HashMap: how does it work inside?', 'Hashing to buckets, collisions in lists/trees, load factor and resizing.'], ['Interface vs abstract class in Java?', 'Contract with no state (default methods allowed) vs partial implementation; single inheritance.']],
    cpp: [['Pointer vs reference?', 'Reference cannot be null or reseated; pointer can.'], ['What is a virtual function?', 'Run-time polymorphism through the vtable.']],
    git: [['Merge vs rebase?', 'Merge keeps history with a merge commit; rebase rewrites onto the new base for a straight line.'], ['How do you fix a merge conflict?', 'Open the marked files, choose the right code, test, commit.']],
    docker: [['Image vs container?', 'The blueprint vs a running instance.']],
    rag: [['Walk me through your RAG pipeline.', 'Chunking, embeddings, vector store, retrieval (top-k), prompt with context, answer with sources.'], ['How did you reduce hallucinations?', 'Grounding in retrieved chunks, refusing when nothing relevant is found, thresholds, evaluation.'], ['How did you choose chunk size?', 'Trade-off between context and precision; overlap; tested on real questions.']],
    llm: [['How do you call an LLM in your app, and what does it cost?', 'API or local model, tokens, latency, rate limits, caching.'], ['What is a context window and temperature?', 'Max tokens it can see; randomness of output.']],
    'deep-learning': [['Explain how your neural network was trained.', 'Data, loss function, optimiser, epochs, overfitting and validation.'], ['What is a Siamese network?', 'Two identical networks sharing weights that compare inputs by distance.']],
    ml: [['Overfitting: how do you spot and fix it?', 'Training score high, validation low; more data, regularisation, simpler model, dropout.']],
    blockchain: [['Why put it on a blockchain instead of a database?', 'Tamper-evident shared record without trusting one party; slower and costlier.']],
    pwa: [['What makes an app a PWA?', 'Manifest, service worker for offline and caching, installable, HTTPS.']],
    testing: [['What do you test and how?', 'Unit vs integration vs end-to-end; what your tests cover; CI runs them.']],
    security: [['What is CSRF and how did you prevent it?', 'Forged requests riding on cookies; CSRF tokens, SameSite cookies.'], ['How do you rate-limit logins?', 'Count attempts per user or IP over time; lock out or slow down.']],
    dsa: [['Why a heap for nearest drivers?', 'Get the smallest distance fast: O(log n) push/pop; top-k in O(n log k).']],
    deployment: [['How is your app deployed, and how do you ship a change?', 'Hosting (Vercel, Render), environment variables, build steps, CI.']],
    'ci-cd': [['What does your CI pipeline do?', 'Runs tests and builds on each push; blocks a broken deploy.']],
  };

  // Certificates. tags are skill keys from match.js, used to show which fit the resume.
  const CERTS = [
    { id: 'mongodb', by: 'MongoDB', name: 'MongoDB Associate Developer', level: 'Associate', cost: 'Exam worth $150, free for students through the GitHub Student Developer Pack', free: true, time: '2 to 4 weeks', topic: 'web', tags: ['mongodb', 'nosql', 'database', 'backend'], why: 'Proves the database you build with. Free learning paths on MongoDB University lead to the exam.', url: 'https://learn.mongodb.com/pages/certification-program' },
    { id: 'gh-foundations', by: 'GitHub (Microsoft)', name: 'GitHub Foundations', level: 'Beginner', cost: 'Free for students verified through GitHub Education, while vouchers last', free: true, time: '1 to 2 weeks', topic: 'web', tags: ['git'], why: 'Quick to earn and shows you know Git, pull requests and GitHub workflows.', url: 'https://education.github.com/experiences/foundations_certificate' },
    { id: 'oci-foundations', by: 'Oracle', name: 'OCI Foundations Associate', level: 'Foundational', cost: 'Free course and exam (Oracle made its Foundations certifications free for 2026; check if that continues)', free: true, time: '1 to 2 weeks', topic: 'cloud', tags: ['cloud', 'deployment'], why: 'A free cloud certificate from a big tech company.', url: 'https://www.oracle.com/education/certification/' },
    { id: 'oci-ai', by: 'Oracle', name: 'OCI AI Foundations Associate', level: 'Foundational', cost: 'Free course and exam (Foundations level, free for 2026; check if that continues)', free: true, time: '1 to 2 weeks', topic: 'ai', tags: ['ai', 'ml', 'genai', 'llm', 'deep-learning'], why: 'Covers ML, deep learning and generative AI basics. Free, and fits AI projects.', url: 'https://www.oracle.com/education/certification/' },
    { id: 'aws-ccp', by: 'Amazon Web Services', name: 'AWS Certified Cloud Practitioner', level: 'Foundational', cost: 'US$100 exam; free prep on AWS Skill Builder', free: false, time: '3 to 6 weeks', topic: 'cloud', tags: ['aws', 'cloud', 'deployment', 'devops'], why: 'The most recognised entry cloud certificate. Recruiters search for "AWS".', url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/' },
    { id: 'aws-aip', by: 'Amazon Web Services', name: 'AWS Certified AI Practitioner', level: 'Foundational', cost: 'US$100 exam; free prep on AWS Skill Builder', free: false, time: '3 to 5 weeks', topic: 'ai', tags: ['ai', 'ml', 'genai', 'llm', 'rag', 'aws'], why: 'Generative AI, prompt design and RAG on AWS: close to what you already build.', url: 'https://aws.amazon.com/certification/certified-ai-practitioner/' },
    { id: 'aws-educate', by: 'Amazon Web Services', name: 'AWS Educate badges', level: 'Beginner', cost: 'Free, no card needed', free: true, time: 'A few hours each', topic: 'cloud', tags: ['aws', 'cloud'], why: 'Free digital badges for cloud, AI and ML basics, with hands-on labs.', url: 'https://aws.amazon.com/education/awseducate/' },
    { id: 'gcp-cdl', by: 'Google Cloud', name: 'Cloud Digital Leader', level: 'Foundational', cost: 'US$99 exam', free: false, time: '2 to 4 weeks', topic: 'cloud', tags: ['gcp', 'cloud'], why: 'Google\'s entry certificate on cloud and AI concepts.', url: 'https://cloud.google.com/learn/certification/cloud-digital-leader' },
    { id: 'gcp-ace', by: 'Google Cloud', name: 'Associate Cloud Engineer', level: 'Associate', cost: 'US$125 exam', free: false, time: '6 to 10 weeks', topic: 'cloud', tags: ['gcp', 'cloud', 'linux', 'devops', 'docker', 'kubernetes'], why: 'Hands-on: deploying and running apps on Google Cloud. Worth more than the entry certificates.', url: 'https://cloud.google.com/learn/certification/cloud-engineer' },
    { id: 'google-skills', by: 'Google Cloud', name: 'Google Skills badges', level: 'Beginner', cost: 'Many labs and skill badges are free', free: true, time: 'A few hours each', topic: 'cloud', tags: ['gcp', 'cloud', 'genai', 'ai'], why: 'Shareable skill badges from hands-on Google Cloud and Gemini labs.', url: 'https://www.skills.google/' },
    { id: 'az-900', by: 'Microsoft', name: 'Azure Fundamentals (AZ-900)', level: 'Foundational', cost: 'Exam fee depends on country, lower in India; student discounts', free: false, time: '2 to 3 weeks', topic: 'cloud', tags: ['azure', 'cloud'], why: 'The common first Microsoft certificate. Free learning path on Microsoft Learn.', url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/' },
    { id: 'ai-901', by: 'Microsoft', name: 'Azure AI Fundamentals (AI-901)', level: 'Foundational', cost: 'Exam fee depends on country; student discounts. AI-901 replaces AI-900.', free: false, time: '2 to 3 weeks', topic: 'ai', tags: ['ai', 'ml', 'genai', 'llm', 'nlp', 'cv'], why: 'AI and generative AI basics on Azure, with a free learning path.', url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-fundamentals/' },
    { id: 'ms-applied', by: 'Microsoft', name: 'Microsoft Applied Skills', level: 'Intermediate', cost: 'Free hands-on assessments', free: true, time: '1 to 2 weeks each', topic: 'ai', tags: ['azure', 'ai', 'genai', 'cloud'], why: 'Free credentials earned by doing a real lab task, such as building an AI app on Azure.', url: 'https://learn.microsoft.com/en-us/credentials/applied-skills/' },
    { id: 'az-204', by: 'Microsoft', name: 'Azure Developer Associate (AZ-204)', level: 'Associate', cost: 'Exam fee depends on country; student discounts', free: false, time: '8 to 12 weeks', topic: 'cloud', tags: ['azure', 'cloud', 'backend', 'rest-api'], why: 'For building and deploying apps on Azure. A strong signal for backend roles.', url: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/' },
    { id: 'meta-front', by: 'Meta (Coursera)', name: 'Meta Front-End Developer', level: 'Beginner to intermediate', cost: 'Coursera subscription; financial aid available', free: false, time: '3 to 6 months part time', topic: 'web', tags: ['react', 'javascript', 'html', 'css', 'frontend'], why: 'React and front-end skills, with a certificate from Meta.', url: 'https://www.coursera.org/professional-certificates/meta-front-end-developer' },
    { id: 'meta-back', by: 'Meta (Coursera)', name: 'Meta Back-End Developer', level: 'Beginner to intermediate', cost: 'Coursera subscription; financial aid available', free: false, time: '4 to 8 months part time', topic: 'web', tags: ['python', 'django', 'rest-api', 'sql', 'mysql', 'backend'], why: 'Python, Django, APIs and MySQL, from Meta.', url: 'https://www.coursera.org/professional-certificates/meta-back-end-developer' },
    { id: 'ibm-fullstack', by: 'IBM (Coursera)', name: 'IBM Full Stack Software Developer', level: 'Beginner to intermediate', cost: 'Coursera subscription; financial aid available', free: false, time: '4 to 6 months part time', topic: 'web', tags: ['react', 'node', 'express', 'docker', 'kubernetes', 'cloud', 'fullstack'], why: 'Full-stack with cloud-native tools: Docker, Kubernetes, microservices.', url: 'https://www.coursera.org/professional-certificates/ibm-full-stack-cloud-developer' },
    { id: 'ibm-ai', by: 'IBM (Coursera)', name: 'IBM AI Engineering', level: 'Intermediate', cost: 'Coursera subscription; financial aid available', free: false, time: '3 to 6 months part time', topic: 'ai', tags: ['ml', 'deep-learning', 'pytorch', 'python', 'llm'], why: 'Machine learning, deep learning and LLM engineering with PyTorch.', url: 'https://www.coursera.org/professional-certificates/ai-engineer' },
    { id: 'google-ai', by: 'Google (Coursera)', name: 'Google AI Essentials', level: 'Beginner', cost: 'Coursera subscription; financial aid available', free: false, time: 'About 10 hours', topic: 'ai', tags: ['genai', 'ai'], why: 'Short and quick to finish: using generative AI tools well.', url: 'https://www.coursera.org/learn/google-ai-essentials' },
    { id: 'google-data', by: 'Google (Coursera)', name: 'Google Data Analytics', level: 'Beginner', cost: 'Coursera subscription; financial aid available', free: false, time: '3 to 6 months part time', topic: 'data', tags: ['data-analysis', 'sql', 'excel', 'tableau', 'r', 'data-viz'], why: 'For data analyst internships: SQL, spreadsheets, Tableau and R.', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
    { id: 'google-ux', by: 'Google (Coursera)', name: 'Google UX Design', level: 'Beginner', cost: 'Coursera subscription; financial aid available', free: false, time: '3 to 6 months part time', topic: 'design', tags: ['figma', 'uiux'], why: 'For UI/UX roles: research, wireframes and Figma prototypes, with portfolio projects.', url: 'https://www.coursera.org/professional-certificates/google-ux-design' },
    { id: 'google-cyber', by: 'Google (Coursera)', name: 'Google Cybersecurity', level: 'Beginner', cost: 'Coursera subscription; financial aid available', free: false, time: '3 to 6 months part time', topic: 'security', tags: ['security', 'linux', 'python', 'networks', 'sql'], why: 'Security basics, Linux, SQL and Python for security analyst roles.', url: 'https://www.coursera.org/professional-certificates/google-cybersecurity' },
    { id: 'cisco-python', by: 'Cisco Networking Academy', name: 'Python Essentials 1', level: 'Beginner', cost: 'Free, with a badge', free: true, time: 'About 30 hours', topic: 'web', tags: ['python'], why: 'A free badge from Cisco that backs up Python on your resume.', url: 'https://www.netacad.com/courses/python-essentials-1' },
    { id: 'cisco-cyber', by: 'Cisco Networking Academy', name: 'Introduction to Cybersecurity', level: 'Beginner', cost: 'Free, with a badge', free: true, time: 'About 6 hours', topic: 'security', tags: ['security', 'networks'], why: 'A short free security badge.', url: 'https://www.netacad.com/courses/introduction-to-cybersecurity' },
    { id: 'nvidia', by: 'NVIDIA', name: 'NVIDIA certifications and DLI courses', level: 'Associate', cost: 'Paid exams; some Deep Learning Institute courses are free', free: false, time: 'Varies', topic: 'ai', tags: ['deep-learning', 'genai', 'llm', 'ai', 'cv'], why: 'Generative AI and LLM certificates from the company behind AI hardware.', url: 'https://www.nvidia.com/en-us/learn/certification/' },
    { id: 'ibm-skillsbuild', by: 'IBM SkillsBuild', name: 'IBM SkillsBuild badges', level: 'Beginner', cost: 'Free', free: true, time: 'A few hours each', topic: 'ai', tags: ['ai', 'data-analysis', 'security', 'cloud'], why: 'Free IBM badges in AI, data, cloud and security.', url: 'https://skillsbuild.org/' },
    { id: 'anthropic', by: 'Anthropic', name: 'Anthropic Academy courses', level: 'Intermediate', cost: 'Free, certificate of completion (a course, not an exam)', free: true, time: 'A few hours each', topic: 'ai', tags: ['llm', 'genai', 'rag', 'ai'], why: 'Building with the Claude API and the Model Context Protocol. Close to your LLM work.', url: 'https://anthropic.skilljar.com/' },
    { id: 'hackerrank', bigTech: false, by: 'HackerRank', name: 'HackerRank skill certificates', level: 'Beginner to intermediate', cost: 'Free', free: true, time: '1 to 2 hours each', topic: 'web', tags: ['python', 'java', 'sql', 'javascript', 'react', 'dsa', 'rest-api'], why: 'Not big tech, but quick, free, and many Indian recruiters recognise them.', url: 'https://www.hackerrank.com/skills-verification' },
  ];

  root.Guide = { PREP, SKILL_QUESTIONS, CERTS };
})(typeof window !== 'undefined' ? window : globalThis);
