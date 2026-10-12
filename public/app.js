(() => {
  'use strict';

  // The schedule runs at 8:58 AM IST; the board re-reads the sheet at 9:25 AM IST.
  const REFRESH_IST = { hour: 9, minute: 25 };
  const IST_OFFSET_MIN = 330;
  const PAGE = 36;

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
    },
  };

  const ICON = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    case: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
    cash: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/></svg>',
    save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4V3z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11"/></svg>',
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  };

  /* ---------------- Normalising the tracker rows ---------------- */

  const COLS = {
    title: ['job title', 'title'], company: ['company'], location: ['location'],
    salary: ['salary range', 'salary'], exp: ['experience required', 'experience'],
    skills: ['key skills', 'skills'], match: ['match score', 'match'], matched: ['matched skills'],
    link: ['apply link', 'link', 'url'], source: ['source'], date: ['date found', 'date'],
  };

  const SKILLS = [
    ['API testing', /\bapis?\b|\brest(ful)?\b|graphql|web ?services|microservice|\bsoap\b/i],
    ['Postman', /postman|newman/i],
    ['Rest Assured', /rest[\s-]?assured/i],
    ['Karate', /karate/i],
    ['Playwright', /playwright/i],
    ['Selenium', /selenium/i],
    ['Cypress', /cypress/i],
    ['WebdriverIO', /webdriver\s?io|\bwdio\b/i],
    ['Appium', /appium/i],
    ['Mobile', /mobile|android|\bios\b|detox|maestro|espresso|xcuitest/i],
    ['Java', /\bjava\b(?!\s*script)/i],
    ['JavaScript', /javascript|\bnode(\.?js)?\b/i],
    ['TypeScript', /typescript/i],
    ['Python', /python|pytest/i],
    ['C# / .NET', /c#|\.net\b|dotnet/i],
    ['Go', /\bgolang\b|\bGo\b/],
    ['SQL', /\bsql\b|mysql|postgres|clickhouse|database/i],
    ['TestNG / JUnit', /testng|junit/i],
    ['BDD / Cucumber', /cucumber|\bbdd\b|gherkin|specflow/i],
    ['CI/CD', /ci\s*\/\s*cd|jenkins|github actions|gitlab|circleci|azure devops|\bci\b/i],
    ['Docker / K8s', /docker|kubernetes|\bk8s\b/i],
    ['Cloud', /\baws\b|\bgcp\b|azure(?!\s*devops)|\bcloud\b/i],
    ['Performance', /performance|jmeter|\bk6\b|gatling|load test/i],
    ['Manual testing', /manual/i],
    ['AI / LLM', /\bai\b|\bllms?\b|genai|gen ai|machine learning|\brag\b/i],
    ['ETL / Data', /\betl\b|data ?warehouse|data pipeline|big data|spark|data validation/i],
    ['Security', /security testing|owasp|penetration|\bdast\b|\bsast\b/i],
  ];

  const CITIES = [
    ['Bengaluru', /bengaluru|bangalore|whitefield|electronic city|itpb|manyata/i],
    ['Pune', /pune/i],
    ['Hyderabad', /hyderabad|hitec city|hi-tech city/i],
    ['Chennai', /chennai/i],
    ['Mumbai', /mumbai/i],
    ['Gurugram', /gurugram|gurgaon/i],
    ['Noida', /noida/i],
    ['Delhi', /\bdelhi\b/i],
    ['Kolkata', /kolkata/i],
    ['Coimbatore', /coimbatore/i],
    ['Indore', /indore/i],
    ['Chandigarh', /chandigarh/i],
    ['Nagpur', /nagpur/i],
    ['Vadodara', /vadodara/i],
    ['Ahmedabad', /ahmedabad/i],
    ['Kochi', /kochi|cochin/i],
    ['Jaipur', /jaipur/i],
  ];

  const PLATFORMS = [
    [/lever\.co/, 'Lever'], [/greenhouse\.io/, 'Greenhouse'], [/myworkdayjobs\.com/, 'Workday'],
    [/ashbyhq\.com/, 'Ashby'], [/smartrecruiters\.com/, 'SmartRecruiters'], [/workable\.com/, 'Workable'],
    [/linkedin\.com/, 'LinkedIn'], [/indeed\.com/, 'Indeed'], [/naukri\.com/, 'Naukri'],
    [/testdevjobs\.com/, 'TestDevJobs'], [/web3\.career/, 'Web3.career'], [/himalayas\.app/, 'Himalayas'],
    [/weworkremotely\.com/, 'We Work Remotely'], [/cutshort\.io/, 'Cutshort'], [/cryptojobslist\.com/, 'CryptoJobsList'],
    [/builtin\.com/, 'Built In'], [/instahyre\.com/, 'Instahyre'], [/oraclecloud\.com/, 'Oracle Cloud'],
    [/keka\.com/, 'Keka'], [/remotive\.com/, 'Remotive'], [/wellfound\.com/, 'Wellfound'],
    [/jobgether\.com/, 'Jobgether'], [/glassdoor\./, 'Glassdoor'], [/bamboohr\.com/, 'BambooHR'],
    [/breezy\.hr/, 'Breezy'], [/zohorecruit\.com/, 'Zoho Recruit'], [/rippling\.com/, 'Rippling'],
    [/dover\.com/, 'Dover'], [/remoterocketship\.com/, 'Remote Rocketship'], [/welcometothejungle\.com/, 'Welcome to the Jungle'],
  ];

  const CRYPTO = /crypto|blockchain|web3|defi\b|bitcoin|stablecoin|\btokens?\b|binance|coinbase|kraken|bitpanda|\bokx\b|bitgo|chainalysis|consensys|\bledger\b|ripple|coindcx|coinswitch|wazirx|delta exchange|bitso|circle internet|\bnft|digital assets?/i;
  const FINTECH = /fintech|\bbank|payment|financ|trading|lending|insurance|\bcards?\b|wealth|brokerage|\bciti\b|barclays|deutsche|jpmorgan|jpmc|goldman|wells fargo|\bvisa\b|mastercard|paypal|razorpay|phonepe|paytm|groww|zerodha|upstox|\bcred\b|juspay|cashfree|empower|global payments|tsys|schwab|fidelity|tradeweb|stripe|plaid|\bwise\b|revolut|\bbrex\b|\bfis\b|fiserv|worldpay|finastra|lseg|lpl financial|clearwater|aresmgmt|ares management/i;
  const SERVICES = /globallogic|infosys|\btcs\b|tata consultancy|wipro|cognizant|ltimindtree|\blti\b|\bhcl|capgemini|\bpwc\b|accenture|randstad|tech mahindra|mphasis|virtusa|hexaware|synechron|ntt ?data|\bdxc|kyndryl|unisys|bakertilly|baker tilly|staffing|it services|services (company|firm|vendor)/i;
  const AGGREGATOR = /jobgether|anonymi[sz]ed|withheld|undisclosed|confidential/i;
  const CAVEAT = /\bverify\b|caution|unconfirmed|uncertain|marginal|flagged|not cross-checked|contradicts/i;

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const HUES = [215, 350, 160, 32, 265, 190, 8, 95, 300, 45];

  function colIndex(header) {
    const h = header.map((x) => String(x).trim().toLowerCase());
    const out = {};
    Object.keys(COLS).forEach((key, pos) => {
      let idx = -1;
      for (const name of COLS[key]) { idx = h.indexOf(name); if (idx >= 0) break; }
      out[key] = idx >= 0 ? idx : pos;
    });
    return out;
  }

  function workMode(loc) {
    const s = loc.toLowerCase().replace(/remote\s*:\s*false|hybrid\s*:\s*false|not remote|workplacetype/g, ' ');
    const remote = /remote|work from home|\bwfh\b|telecommute|home-india/.test(s);
    const hybrid = /hybrid/.test(s);
    const onsite = /on-?\s?site|in[- ]office|office-based|\boffice\b/.test(s);
    if (hybrid || (remote && onsite)) return 'Hybrid';
    if (remote) return 'Remote';
    if (onsite) return 'On-site';
    return 'Not stated';
  }
  const modeKey = (m) => ({ Remote: 'remote', Hybrid: 'hybrid', 'On-site': 'onsite' }[m] || 'unknown');

  function parseExp(text) {
    const s = text.replace(/[–—]/g, '-');
    const m = s.match(/(\d+(?:\.\d+)?)\s*(?:\+\s*)?(?:(?:-|to)\s*(\d+(?:\.\d+)?)\s*\+?\s*)?(?:years?|yrs?)\b/i);
    if (!m) return { min: null, max: null };
    return { min: parseFloat(m[1]), max: m[2] ? parseFloat(m[2]) : null };
  }
  function expBucket(min) {
    if (min == null) return 'none';
    if (min < 4) return 'le3';
    if (min < 5) return '4';
    if (min < 6) return '5';
    return '6p';
  }
  const EXP_LABELS = { le3: 'Up to 3 yrs', 4: '4 yrs', 5: '5 yrs', '6p': '6+ yrs', none: 'Not stated' };

  function platformOf(link) {
    let host = '';
    try { host = new URL(link).hostname.replace(/^www\./, ''); } catch { return 'Other'; }
    for (const [re, name] of PLATFORMS) if (re.test(host)) return name;
    return 'Company site';
  }

  function parseDate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3]);
  }
  function daysAgo(d) {
    if (!d) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return Math.max(0, Math.round((today - d) / 86400000));
  }
  function relDay(age) {
    if (age == null) return 'on an unknown date';
    if (age === 0) return 'today';
    if (age === 1) return 'yesterday';
    if (age < 30) return `${age} days ago`;
    const months = Math.round(age / 30);
    return months <= 1 ? 'a month ago' : `${months} months ago`;
  }

  function hashHue(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return HUES[h % HUES.length];
  }

  function normalize(header, rows) {
    const c = colIndex(header);
    const seenIds = new Set();
    const jobs = [];
    rows.forEach((r, rowIndex) => {
      const get = (k) => String(r[c[k]] ?? '').trim();
      const title = get('title');
      const company = get('company');
      if (!title && !company) return;
      const location = get('location');
      const salary = get('salary');
      const expText = get('exp');
      const skills = get('skills');
      const matched = get('matched');
      const link = get('link');
      const source = get('source');
      const dateStr = get('date');
      const matchRaw = get('match');

      let id = (link || `${title}|${company}`).toLowerCase();
      if (seenIds.has(id)) id = `${id}#${rowIndex}`;
      seenIds.add(id);

      const name = company.replace(/\s*\([^()]*\)\s*$/, '').trim() || company || 'Unknown company';
      const mode = workMode(location);
      const cities = CITIES.filter(([, re]) => re.test(location)).map(([n]) => n);
      const india = /india|\bind\b/i.test(location) || cities.length > 0;
      const worldwide = /worldwide|global|anywhere|no region restriction|multiple regions/i.test(location);
      const places = [...cities];
      if (worldwide) places.push('Worldwide');
      if (india && !cities.length) places.push('India, no city named');

      const exp = parseExp(expText);
      const mm = /(\d+(?:\.\d+)?)\s*%/.exec(matchRaw);
      const match = mm ? Math.round(parseFloat(mm[1])) : null;

      const hasDigits = /\d/.test(salary);
      const salaryDisclosed = hasDigits && !/not (disclosed|listed|stated|specified)|\best\b\.?|estimate/i.test(salary);
      const salaryEstimate = hasDigits && !salaryDisclosed;

      const tags = SKILLS.filter(([, re]) => re.test(skills)).map(([n]) => n);
      const matchedTags = new Set(SKILLS.filter(([, re]) => re.test(matched)).map(([n]) => n));

      const all = [title, company, location, skills, source, link].join(' ');
      const domains = [];
      if (CRYPTO.test(all)) domains.push('Crypto & Web3');
      if (FINTECH.test(all)) domains.push('Fintech & banking');
      if (!domains.length) domains.push('Other industries');

      const date = parseDate(dateStr);
      const platform = platformOf(link);

      jobs.push({
        id, row: rowIndex, title: title || 'Untitled role', company, name, location, salary, expText, skills, matched,
        link: /^https?:\/\//i.test(link) ? link : '', source, dateStr, date, matchRaw,
        mode, cities, places, expMin: exp.min, expMax: exp.max, expBucket: expBucket(exp.min),
        match, salaryDisclosed, salaryEstimate, tags, matchedTags, domains, platform,
        services: SERVICES.test([company, location, source, link].join(' ')),
        aggregator: AGGREGATOR.test([company, link].join(' ')),
        caveat: CAVEAT.test([title, company, location, salary, expText, skills, matched, source].join(' ')),
        hue: hashHue(name),
        hay: [title, company, location, skills, matched, source, salary, expText, platform, mode, cities.join(' ')].join(' ').toLowerCase(),
      });
    });
    return jobs;
  }

  /* ---------------- State ---------------- */

  const DEFAULTS = {
    q: '', sort: 'newest', list: 'all', since: 'all', minMatch: 0, unscored: false,
    mode: [], exp: [], place: [], skill: [], domain: [], platform: [],
    salary: false, hideAgg: false, hideSvc: false, hideCaveat: false,
  };
  const ARRAY_KEYS = ['mode', 'exp', 'place', 'skill', 'domain', 'platform'];
  const FLAG_KEYS = ['salary', 'hideAgg', 'hideSvc', 'hideCaveat'];
  const clone = (o) => JSON.parse(JSON.stringify(o));

  let state = clone(DEFAULTS);
  let jobs = [];
  let byId = new Map();
  let shown = PAGE;
  let showAllSkills = false;
  let newIds = new Set();
  let meta = { source: '', fetchedAt: null, nextRefresh: null };
  let refreshTimer = null;
  const saved = new Set(store.get('jp.saved', []));
  const applied = new Set(store.get('jp.applied', []));

  function readUrl() {
    const p = new URLSearchParams(location.search);
    const s = clone(DEFAULTS);
    if (p.has('q')) s.q = p.get('q');
    if (['newest', 'match', 'exp', 'company'].includes(p.get('sort'))) s.sort = p.get('sort');
    if (['all', 'saved', 'applied', 'open'].includes(p.get('list'))) s.list = p.get('list');
    if (['all', '0', '3', '7', '30'].includes(p.get('since'))) s.since = p.get('since');
    if (p.has('match')) s.minMatch = Math.min(100, Math.max(0, parseInt(p.get('match'), 10) || 0));
    if (p.get('unscored') === '1') s.unscored = true;
    ARRAY_KEYS.forEach((k) => { if (p.get(k)) s[k] = p.get(k).split('|').filter(Boolean); });
    FLAG_KEYS.forEach((k) => { if (p.get(k) === '1') s[k] = true; });
    return s;
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.sort !== 'newest') p.set('sort', state.sort);
    if (state.list !== 'all') p.set('list', state.list);
    if (state.since !== 'all') p.set('since', state.since);
    if (state.minMatch) p.set('match', state.minMatch);
    if (state.unscored) p.set('unscored', '1');
    ARRAY_KEYS.forEach((k) => { if (state[k].length) p.set(k, state[k].join('|')); });
    FLAG_KEYS.forEach((k) => { if (state[k]) p.set(k, '1'); });
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }

  /* ---------------- Filtering ---------------- */

  function passes(j, s, except) {
    if (except !== 'list') {
      if (s.list === 'saved' && !saved.has(j.id)) return false;
      if (s.list === 'applied' && !applied.has(j.id)) return false;
      if (s.list === 'open' && applied.has(j.id)) return false;
    }
    if (except !== 'since' && s.since !== 'all') {
      if (j.date == null || daysAgo(j.date) > +s.since) return false;
    }
    if (except !== 'match') {
      if (j.match == null) { if (s.minMatch > 0 && !s.unscored) return false; }
      else if (j.match < s.minMatch) return false;
    }
    if (except !== 'mode' && s.mode.length && !s.mode.includes(j.mode)) return false;
    if (except !== 'exp' && s.exp.length && !s.exp.includes(j.expBucket)) return false;
    if (except !== 'place' && s.place.length && !s.place.some((p) => j.places.includes(p))) return false;
    if (except !== 'skill' && s.skill.length && !s.skill.every((t) => j.tags.includes(t))) return false;
    if (except !== 'domain' && s.domain.length && !s.domain.some((d) => j.domains.includes(d))) return false;
    if (except !== 'platform' && s.platform.length && !s.platform.includes(j.platform)) return false;
    if (s.salary && !j.salaryDisclosed) return false;
    if (s.hideAgg && j.aggregator) return false;
    if (s.hideSvc && j.services) return false;
    if (s.hideCaveat && j.caveat) return false;
    if (except !== 'q' && s.q) {
      const tokens = s.q.toLowerCase().split(/\s+/).filter(Boolean);
      if (!tokens.every((t) => j.hay.includes(t))) return false;
    }
    return true;
  }

  const byDateDesc = (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0) || a.row - b.row;
  const SORTS = {
    newest: (a, b) => byDateDesc(a, b) || (b.match ?? -1) - (a.match ?? -1),
    match: (a, b) => (b.match ?? -1) - (a.match ?? -1) || byDateDesc(a, b),
    exp: (a, b) => (a.expMin ?? 99) - (b.expMin ?? 99) || (b.match ?? -1) - (a.match ?? -1) || byDateDesc(a, b),
    company: (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) || byDateDesc(a, b),
  };

  function results() {
    return jobs.filter((j) => passes(j, state)).sort(SORTS[state.sort] || SORTS.newest);
  }

  /* ---------------- Filter panel ---------------- */

  const panel = $('#panel');

  function chip(name, value, label, type = 'checkbox') {
    return `<label class="chip" data-value="${esc(value)}"><input type="${type}" name="${name}" value="${esc(value)}"><span>${esc(label)}</span><span class="chip-count"></span></label>`;
  }

  function countBy(list, fn) {
    const m = new Map();
    list.forEach((j) => [].concat(fn(j)).forEach((v) => m.set(v, (m.get(v) || 0) + 1)));
    return m;
  }

  function buildPanel() {
    $('#f-list').innerHTML = [['all', 'All'], ['saved', 'Saved'], ['applied', 'Applied'], ['open', 'Not applied']]
      .map(([v, l]) => chip('list', v, l, 'radio')).join('');
    $('#f-since').innerHTML = [['all', 'Any time'], ['0', 'Today'], ['3', 'Last 3 days'], ['7', 'Last 7 days'], ['30', 'Last 30 days']]
      .map(([v, l]) => chip('since', v, l, 'radio')).join('');
    $('#f-mode').innerHTML = ['Remote', 'Hybrid', 'On-site', 'Not stated'].map((m) => chip('mode', m, m)).join('');
    $('#f-exp').innerHTML = ['le3', '4', '5', '6p', 'none'].map((b) => chip('exp', b, EXP_LABELS[b])).join('');

    const placeCounts = countBy(jobs, (j) => j.places);
    const lead = ['Worldwide', 'India, no city named'];
    const placeOrder = [...lead.filter((p) => placeCounts.has(p)),
      ...[...placeCounts.keys()].filter((p) => !lead.includes(p)).sort((a, b) => placeCounts.get(b) - placeCounts.get(a))];
    $('#f-city').innerHTML = placeOrder.map((p) => chip('place', p, p)).join('');

    const skillCounts = countBy(jobs, (j) => j.tags);
    const skillOrder = [...skillCounts.keys()].sort((a, b) => skillCounts.get(b) - skillCounts.get(a));
    $('#f-skill').innerHTML = skillOrder.map((t, i) => chip('skill', t, t).replace('<label class="chip"', `<label class="chip" data-rank="${i}"`)).join('');

    $('#f-domain').innerHTML = ['Crypto & Web3', 'Fintech & banking', 'Other industries'].map((d) => chip('domain', d, d)).join('');

    const platCounts = countBy(jobs, (j) => j.platform);
    $('#f-platform').innerHTML = [...platCounts.keys()].sort((a, b) => platCounts.get(b) - platCounts.get(a))
      .map((p) => chip('platform', p, p)).join('');
  }

  function syncPanel(current) {
    const groups = {
      list: (s) => countBy(jobs.filter((j) => passes(j, s, 'list')), (j) => {
        const v = ['all']; if (saved.has(j.id)) v.push('saved'); if (applied.has(j.id)) v.push('applied'); else v.push('open'); return v;
      }),
      since: (s) => countBy(jobs.filter((j) => passes(j, s, 'since')), (j) => {
        const age = daysAgo(j.date); const v = ['all'];
        if (age != null) ['0', '3', '7', '30'].forEach((d) => { if (age <= +d) v.push(d); });
        return v;
      }),
      mode: (s) => countBy(jobs.filter((j) => passes(j, s, 'mode')), (j) => j.mode),
      exp: (s) => countBy(jobs.filter((j) => passes(j, s, 'exp')), (j) => j.expBucket),
      place: (s) => countBy(jobs.filter((j) => passes(j, s, 'place')), (j) => j.places),
      skill: () => countBy(current, (j) => j.tags),
      domain: (s) => countBy(jobs.filter((j) => passes(j, s, 'domain')), (j) => j.domains),
      platform: (s) => countBy(jobs.filter((j) => passes(j, s, 'platform')), (j) => j.platform),
    };
    for (const [name, fn] of Object.entries(groups)) {
      const counts = fn(state);
      panel.querySelectorAll(`input[name="${name}"]`).forEach((input) => {
        const n = counts.get(input.value) || 0;
        const label = input.closest('.chip');
        label.querySelector('.chip-count').textContent = n;
        label.classList.toggle('is-zero', n === 0);
        input.checked = Array.isArray(state[name]) ? state[name].includes(input.value) : state[name] === input.value;
        if (name === 'skill') {
          const rank = +label.dataset.rank;
          label.hidden = !showAllSkills && rank >= 14 && !input.checked;
        }
      });
    }
    const skillTotal = panel.querySelectorAll('input[name="skill"]').length;
    $('#moreSkills').hidden = skillTotal <= 14;
    $('#moreSkills').textContent = showAllSkills ? 'Show fewer skills' : `Show all ${skillTotal} skills`;

    $('#f-match').value = state.minMatch;
    $('#matchOut').textContent = state.minMatch ? `${state.minMatch}% or more` : 'Any score';
    $('#f-unscored').checked = state.unscored;
    $('#f-unscored').disabled = !state.minMatch;
    $('#f-salary').checked = state.salary;
    $('#f-hideAgg').checked = state.hideAgg;
    $('#f-hideSvc').checked = state.hideSvc;
    $('#f-hideCaveat').checked = state.hideCaveat;
  }

  panel.addEventListener('change', (e) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement)) return;
    if (ARRAY_KEYS.includes(t.name)) {
      const set = new Set(state[t.name]);
      if (t.checked) set.add(t.value); else set.delete(t.value);
      state[t.name] = [...set];
    } else if (t.name === 'list' || t.name === 'since') {
      state[t.name] = t.value;
    } else if (t.id === 'f-unscored') state.unscored = t.checked;
    else if (t.id === 'f-salary') state.salary = t.checked;
    else if (t.id === 'f-hideAgg') state.hideAgg = t.checked;
    else if (t.id === 'f-hideSvc') state.hideSvc = t.checked;
    else if (t.id === 'f-hideCaveat') state.hideCaveat = t.checked;
    else return;
    update();
  });
  $('#f-match').addEventListener('input', (e) => {
    state.minMatch = +e.target.value;
    update();
  });
  $('#moreSkills').addEventListener('click', () => { showAllSkills = !showAllSkills; syncPanel(results()); });

  function clearFilters() {
    const sort = state.sort;
    state = clone(DEFAULTS);
    state.sort = sort;
    $('#q').value = '';
    update();
  }
  $('#panelClear').addEventListener('click', clearFilters);
  $('#sheetClear').addEventListener('click', clearFilters);
  $('#emptyClear').addEventListener('click', clearFilters);

  /* ---------------- Active filter pills ---------------- */

  function activeFilters() {
    const out = [];
    if (state.q) out.push(['q', '', `“${state.q}”`]);
    if (state.list !== 'all') out.push(['list', '', { saved: 'Saved', applied: 'Applied', open: 'Not applied' }[state.list]]);
    if (state.since !== 'all') out.push(['since', '', state.since === '0' ? 'Found today' : `Found in last ${state.since} days`]);
    if (state.minMatch) out.push(['minMatch', '', `Match ${state.minMatch}%+`]);
    if (state.unscored && state.minMatch) out.push(['unscored', '', 'Plus unscored jobs']);
    state.mode.forEach((v) => out.push(['mode', v, v]));
    state.exp.forEach((v) => out.push(['exp', v, `${EXP_LABELS[v]} asked`]));
    state.place.forEach((v) => out.push(['place', v, v]));
    state.skill.forEach((v) => out.push(['skill', v, v]));
    state.domain.forEach((v) => out.push(['domain', v, v]));
    state.platform.forEach((v) => out.push(['platform', v, `On ${v}`]));
    if (state.salary) out.push(['salary', '', 'Salary disclosed']);
    if (state.hideAgg) out.push(['hideAgg', '', 'No anonymised']);
    if (state.hideSvc) out.push(['hideSvc', '', 'No IT services']);
    if (state.hideCaveat) out.push(['hideCaveat', '', 'No flagged']);
    return out;
  }

  $('#active').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-key]');
    if (!btn) return;
    const { key, value } = btn.dataset;
    if (key === 'all') return clearFilters();
    if (ARRAY_KEYS.includes(key)) state[key] = state[key].filter((v) => v !== value);
    else if (key === 'q') { state.q = ''; $('#q').value = ''; }
    else state[key] = DEFAULTS[key];
    update();
  });

  /* ---------------- Cards ---------------- */

  function tone(m) {
    if (m == null) return 'none';
    if (m >= 80) return 'high';
    if (m >= 60) return 'mid';
    return 'low';
  }

  function stampHtml(j) {
    return `<div class="stamp-wrap"><div class="stamp tone-${tone(j.match)}"><div class="stamp-face">
      ${j.match != null
        ? `<span class="stamp-num">${j.match}<small>%</small></span><span class="stamp-label">match</span>`
        : '<span class="stamp-num">–</span><span class="stamp-label">no score</span>'}
    </div></div></div>`;
  }

  function postmarkHtml(j) {
    if (!j.date) return '';
    return `<div class="postmark" aria-hidden="true"><span class="pm-day">${j.date.getDate()} ${MONTHS[j.date.getMonth()].toUpperCase()}</span><span class="pm-year">${j.date.getFullYear()}</span></div>`;
  }

  function placeText(j) {
    if (j.cities.length) return j.cities.join(', ');
    if (j.places.includes('Worldwide')) return 'Worldwide';
    if (j.places.length) return 'India';
    return j.location.split(/[(;]/)[0].trim() || 'Location not stated';
  }

  function expLabel(j) {
    if (j.expMin == null) return 'Experience not stated';
    return j.expMax ? `${j.expMin}–${j.expMax} yrs asked` : `${j.expMin}+ yrs asked`;
  }

  function salaryLine(j) {
    if (j.salaryDisclosed || j.salaryEstimate) {
      const short = j.salary.length > 60 ? `${j.salary.slice(0, 58)}…` : j.salary;
      return `<span class="place">${esc(short)}</span>`;
    }
    return '<span class="muted">Salary not disclosed</span>';
  }

  function cardHtml(j, i) {
    const isApplied = applied.has(j.id);
    const isSaved = saved.has(j.id);
    const ordered = [...j.tags].sort((a, b) => (j.matchedTags.has(b) - j.matchedTags.has(a)));
    const visible = ordered.slice(0, 6);
    const extra = ordered.length - visible.length;
    const tags = visible.map((t) => `<li class="tag${j.matchedTags.has(t) ? ' on' : ''}">${esc(t)}</li>`).join('')
      + (extra > 0 ? `<li class="tag tag-more">+${extra} more</li>` : '');
    const age = daysAgo(j.date);
    return `<article class="card${isApplied ? ' is-applied' : ''}${i >= 9 ? ' defer' : ''}" data-id="${esc(j.id)}">
      <div class="card-top">
        <div class="who">
          <div class="company"><span class="mono" style="--h:${j.hue}" aria-hidden="true">${esc(j.name.charAt(0).toUpperCase())}</span><span class="company-name">${esc(j.name)}</span>${newIds.has(j.id) ? '<span class="new">New</span>' : ''}</div>
          <h2 class="title"><button type="button" class="title-btn" data-open>${esc(j.title)}</button></h2>
        </div>
        <div class="stamp-col">${stampHtml(j)}${postmarkHtml(j)}</div>
      </div>
      <ul class="facts">
        <li>${ICON.pin}<span class="mode mode-${modeKey(j.mode)}">${esc(j.mode)}</span><span class="place">${esc(placeText(j))}</span></li>
        <li>${ICON.case}<span>${esc(expLabel(j))}</span></li>
        <li>${ICON.cash}${salaryLine(j)}</li>
        ${j.caveat ? `<li class="caveat">${ICON.alert}<span>Has notes to verify before applying</span></li>` : ''}
      </ul>
      ${tags ? `<ul class="tags" aria-label="Skills">${tags}</ul>` : ''}
      <footer class="card-foot">
        <span class="via">Found ${esc(relDay(age))} on ${esc(j.platform)}</span>
        <div class="actions">
          <button type="button" class="icon-btn" data-save aria-pressed="${isSaved}" aria-label="Save" title="${isSaved ? 'Saved' : 'Save'}">${ICON.save}</button>
          <button type="button" class="icon-btn" data-applied aria-pressed="${isApplied}" aria-label="Mark as applied" title="${isApplied ? 'Applied' : 'Mark as applied'}">${ICON.check}</button>
          ${j.link ? `<a class="btn small" href="${esc(j.link)}" target="_blank" rel="noopener noreferrer">Apply${ICON.ext}<span class="visually-hidden"> (opens in a new tab)</span></a>` : ''}
        </div>
      </footer>
      ${isApplied ? '<span class="rubber" aria-hidden="true">Applied</span>' : ''}
    </article>`;
  }

  const grid = $('#grid');

  function render() {
    const list = results();
    const total = jobs.length;
    const filters = activeFilters();

    syncPanel(list);

    const slice = list.slice(0, shown);
    grid.innerHTML = slice.map(cardHtml).join('');
    $('#more').hidden = list.length <= shown;
    $('#more').textContent = `Show ${Math.min(PAGE, list.length - shown)} more`;
    $('#empty').hidden = list.length > 0 || total === 0;

    const newCount = jobs.filter((j) => newIds.has(j.id)).length;
    const lead = filters.length
      ? `Showing <strong>${list.length}</strong> of ${total} jobs.`
      : `All <strong>${total}</strong> jobs.`;
    const newBit = newCount ? ` ${newCount} new since your last visit, tagged New.` : '';
    const legend = list.length ? ' Filled skill tags are also on your résumé.' : '';
    $('#count').innerHTML = total ? lead + newBit + legend : '';

    $('#active').innerHTML = filters.map(([key, value, label]) =>
      `<button type="button" class="pill" data-key="${esc(key)}" data-value="${esc(value)}" aria-label="Remove filter ${esc(label)}">${esc(label)}${ICON.x}</button>`).join('')
      + (filters.length > 1 ? '<button type="button" class="pill clear" data-key="all">Clear all</button>' : '');

    const badge = $('#filterCount');
    const nonSearch = filters.filter(([k]) => k !== 'q').length;
    badge.hidden = !nonSearch;
    badge.textContent = nonSearch;
    $('#sheetDone').textContent = `Show ${list.length} job${list.length === 1 ? '' : 's'}`;
  }

  function update() {
    shown = PAGE;
    writeUrl();
    render();
  }

  $('#more').addEventListener('click', () => {
    const firstNew = grid.children.length;
    shown += PAGE;
    render();
    grid.children[firstNew]?.querySelector('.title-btn')?.focus({ preventScroll: true });
  });

  function persistLists() {
    store.set('jp.saved', [...saved]);
    store.set('jp.applied', [...applied]);
  }

  function toggle(set, id) {
    if (set.has(id)) set.delete(id); else set.add(id);
    persistLists();
  }

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const id = card.dataset.id;
    if (e.target.closest('[data-open]')) return openDetail(id);
    const which = e.target.closest('[data-save]') ? 'save' : e.target.closest('[data-applied]') ? 'applied' : null;
    if (!which) return;
    toggle(which === 'save' ? saved : applied, id);
    render();
    const again = [...grid.querySelectorAll('.card')].find((c) => c.dataset.id === id);
    again?.querySelector(which === 'save' ? '[data-save]' : '[data-applied]')?.focus();
  });

  /* ---------------- Detail view ---------------- */

  const detail = $('#detail');
  let detailId = null;

  function longDate(d) {
    return d ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : 'Unknown';
  }

  function detailHtml(j) {
    const isSaved = saved.has(j.id);
    const isApplied = applied.has(j.id);
    const row = (k, v) => `<div><dt>${esc(k)}</dt><dd>${esc(v || '—')}</dd></div>`;
    const note = j.company.length > j.name.length ? j.company.slice(j.name.length).trim().replace(/^\(|\)$/g, '') : '';
    return `
      <button type="button" class="icon-btn detail-close" data-close aria-label="Close">${ICON.x}</button>
      <header class="detail-head">
        <div>
          <div class="company"><span class="mono" style="--h:${j.hue}" aria-hidden="true">${esc(j.name.charAt(0).toUpperCase())}</span><span class="company-name">${esc(j.name)}</span>${newIds.has(j.id) ? '<span class="new">New</span>' : ''}</div>
          ${note ? `<p class="company-note">${esc(note)}</p>` : ''}
          <h2 id="dTitle">${esc(j.title)}</h2>
        </div>
        <div class="stamp-col">${stampHtml(j)}${postmarkHtml(j)}</div>
      </header>
      <div class="back">
        <section class="message">
          <h3>Key skills</h3><p>${esc(j.skills || 'None listed')}</p>
          <h3>Matched to your résumé</h3><p>${esc(j.matched || 'No match was recorded for this job.')}</p>
          ${j.matchRaw && !/^\d+%$/.test(j.matchRaw) ? `<h3>Score note</h3><p>${esc(j.matchRaw)}</p>` : ''}
          <h3>Experience asked</h3><p>${esc(j.expText || 'Not stated')}</p>
          ${j.caveat ? '<p class="caveat-note">The tracker flagged something on this listing to verify. Check the notes above before applying.</p>' : ''}
        </section>
        <section class="address">
          <dl>
            ${row('Location', j.location)}
            ${row('Work mode', j.mode)}
            ${row('Salary', j.salary)}
            ${row('Found', `${longDate(j.date)}, ${relDay(daysAgo(j.date))}`)}
            ${row('Posted on', j.platform)}
            ${row('Source note', j.source)}
          </dl>
        </section>
      </div>
      <footer class="detail-actions">
        <button type="button" class="btn ghost" data-save aria-pressed="${isSaved}">${ICON.save}${isSaved ? 'Saved' : 'Save'}</button>
        <button type="button" class="btn ghost" data-applied aria-pressed="${isApplied}">${ICON.check}${isApplied ? 'Applied' : 'Mark as applied'}</button>
        ${j.link ? `<a class="btn" href="${esc(j.link)}" target="_blank" rel="noopener noreferrer">Apply on ${esc(j.platform)}${ICON.ext}<span class="visually-hidden"> (opens in a new tab)</span></a>` : ''}
      </footer>`;
  }

  function openDetail(id) {
    const j = byId.get(id);
    if (!j) return;
    detailId = id;
    $('#detailBody').innerHTML = detailHtml(j);
    if (!detail.open) detail.showModal();
    $('#detailBody .detail-close').focus();
  }

  detail.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) return detail.close();
    const which = e.target.closest('[data-save]') ? 'save' : e.target.closest('[data-applied]') ? 'applied' : null;
    if (!which || !detailId) return;
    toggle(which === 'save' ? saved : applied, detailId);
    $('#detailBody').innerHTML = detailHtml(byId.get(detailId));
    $(`#detailBody [data-${which === 'save' ? 'save' : 'applied'}]`)?.focus();
    render();
  });
  detail.addEventListener('close', () => {
    const card = [...grid.querySelectorAll('.card')].find((c) => c.dataset.id === detailId);
    card?.querySelector('.title-btn')?.focus({ preventScroll: true });
  });

  /* ---------------- Mobile filter sheet ---------------- */

  const sheet = $('#filterSheet');
  const wide = matchMedia('(min-width: 960px)');
  function placePanel() {
    (wide.matches ? $('#sidebar') : $('#sheetBody')).append(panel);
    if (wide.matches && sheet.open) sheet.close();
  }
  wide.addEventListener('change', placePanel);
  $('#openFilters').addEventListener('click', () => sheet.showModal());
  sheet.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) sheet.close(); });

  // Light-dismiss fallback for browsers without <dialog closedby>
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    [sheet, detail].forEach((dlg) => dlg.addEventListener('click', (e) => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      const inside = r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
      if (!inside) dlg.close();
    }));
  }

  /* ---------------- Search & sort ---------------- */

  let qTimer;
  $('#q').addEventListener('input', (e) => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { state.q = e.target.value.trim(); update(); }, 140);
  });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; update(); });

  /* ---------------- Data loading & daily refresh ---------------- */

  function nextRefreshAfter(now = new Date()) {
    const ist = new Date(now.getTime() + IST_OFFSET_MIN * 60000);
    const target = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), REFRESH_IST.hour, REFRESH_IST.minute) - IST_OFFSET_MIN * 60000;
    return new Date(target > now.getTime() ? target : target + 86400000);
  }

  function friendlyTime(d) {
    if (!d) return '';
    const now = new Date();
    const day = new Date(d); day.setHours(0, 0, 0, 0);
    const today = new Date(now); today.setHours(0, 0, 0, 0);
    const diff = Math.round((day - today) / 86400000);
    const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (diff === 0) return `today ${time}`;
    if (diff === -1) return `yesterday ${time}`;
    if (diff === 1) return `tomorrow ${time}`;
    return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${time}`;
  }

  function setSync(kind, text) {
    $('#sync').dataset.state = kind;
    $('#syncText').textContent = text;
  }

  function describeSync() {
    const next = meta.nextRefresh || nextRefreshAfter();
    if (meta.source === 'live') {
      const run = new Date(next.getTime() - 27 * 60000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      setSync('live', `Read from your tracker ${friendlyTime(meta.fetchedAt)}. Next check ${friendlyTime(next)}, after the ${run} schedule run.`);
    } else {
      setSync('stale', `Couldn't reach your tracker, so this is the saved copy from ${friendlyTime(meta.fetchedAt)}. Use Check now to try again.`);
    }
  }

  let toastTimer;
  function toast(text, withShow) {
    $('#toastText').textContent = text;
    $('#toastShow').hidden = !withShow;
    $('#toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('#toast').hidden = true; }, withShow ? 15000 : 5000);
  }
  $('#toastClose').addEventListener('click', () => { $('#toast').hidden = true; });
  $('#toastShow').addEventListener('click', () => {
    $('#toast').hidden = true;
    state.sort = 'newest';
    $('#sort').value = 'newest';
    update();
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  function applyData(data, { announce = false } = {}) {
    const previous = new Set(jobs.map((j) => j.id));
    const next = normalize(data.header || [], data.rows || []);
    const firstLoad = previous.size === 0;

    let seen = store.get('jp.seen', null);
    if (firstLoad) {
      if (seen) newIds = new Set(next.filter((j) => !seen.includes(j.id)).map((j) => j.id));
      else newIds = new Set();
    }
    const arrived = firstLoad ? [] : next.filter((j) => !previous.has(j.id));
    arrived.forEach((j) => newIds.add(j.id));
    seen = [...new Set([...(seen || []), ...next.map((j) => j.id)])];
    store.set('jp.seen', seen);

    jobs = next;
    byId = new Map(jobs.map((j) => [j.id, j]));
    meta = {
      source: data.source,
      fetchedAt: data.fetchedAt ? new Date(data.fetchedAt) : null,
      nextRefresh: data.nextRefresh ? new Date(data.nextRefresh) : nextRefreshAfter(),
    };

    buildPanel(); // rebuilt on refresh too, since new cities, skills or sites may have appeared
    render();
    describeSync();

    if (announce && arrived.length) {
      toast(`${arrived.length} new job${arrived.length === 1 ? '' : 's'} added to your tracker`, true);
    } else if (announce === 'manual') {
      toast('Up to date. No new jobs since the last check.', false);
    }
  }

  async function fetchJson(url) {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    if (!Array.isArray(data.rows)) throw new Error('Unexpected response');
    return data;
  }

  // The last good read is kept on this device: it is the offline fallback, and it stops a
  // "Check now" result from being replaced by the older once-a-day copy on the next visit.
  function newest(a, b) {
    if (!a) return b; if (!b) return a;
    return new Date(a.fetchedAt) >= new Date(b.fetchedAt) ? a : b;
  }

  async function load({ fresh = false, announce = false } = {}) {
    const cached = store.get('jp.cache', null);
    let data = null;
    try {
      data = newest(await fetchJson(fresh ? '/api/jobs?fresh=1' : '/api/jobs'), cached);
      store.set('jp.cache', data);
    } catch {
      if (cached) data = { ...cached, source: 'stale' };
    }
    if (!data) {
      setSync('stale', "Couldn't reach your tracker, and this device has no saved copy yet. Try Check now in a minute.");
      return;
    }
    applyData(data, { announce });
    scheduleRefresh();
  }

  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    const next = nextRefreshAfter();
    meta.nextRefresh = next;
    // A minute of slack after the CDN copy expires.
    const delay = Math.max(30000, next.getTime() - Date.now() + 60000);
    refreshTimer = setTimeout(() => load({ announce: true }), Math.min(delay, 2147483000));
  }

  // Phones pause timers in background tabs; catch up when the page is shown again.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !meta.fetchedAt) return;
    const due = nextRefreshAfter(meta.fetchedAt);
    if (Date.now() > due.getTime() + 60000) load({ announce: true });
  });

  $('#checkNow').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Checking…';
    await load({ fresh: true, announce: 'manual' });
    btn.disabled = false;
    btn.textContent = 'Check now';
  });

  /* ---------------- Start ---------------- */

  state = readUrl();
  $('#q').value = state.q;
  $('#sort').value = state.sort;
  placePanel();
  load();
})();
