(() => {
  'use strict';

  const PAGE = 36;
  const IST_OFFSET_MIN = 330;

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));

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
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/></svg>',
    save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4V3z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11"/></svg>',
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  };

  /* ================= Shared parsing helpers ================= */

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
    ['Kotlin', /kotlin/i],
    ['SQL', /\bsql\b|mysql|postgres|clickhouse|database/i],
    ['TestNG / JUnit', /testng|junit/i],
    ['BDD / Cucumber', /cucumber|\bbdd\b|gherkin|specflow/i],
    ['CI/CD', /ci\s*\/\s*cd|jenkins|github actions|gitlab|circleci|azure devops|teamcity|\bci\b/i],
    ['Docker / K8s', /docker|kubernetes|\bk8s\b/i],
    ['Cloud', /\baws\b|\bgcp\b|azure(?!\s*devops)|\bcloud\b/i],
    ['Performance', /performance|jmeter|\bk6\b|gatling|load test/i],
    ['Manual testing', /manual/i],
    ['AI / LLM', /\bai\b|\bllms?\b|genai|gen ai|machine learning|\brag\b/i],
    ['ETL / Data', /\betl\b|data ?warehouse|data pipeline|big data|spark|data validation|data stack/i],
    ['Security', /security testing|owasp|penetration|\bdast\b|\bsast\b/i],
  ];
  const skillTags = (text) => SKILLS.filter(([, re]) => re.test(text)).map(([n]) => n);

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
    [/lever\.co/, 'Lever'], [/greenhouse\.io|grnh\.se/, 'Greenhouse'], [/myworkdayjobs\.com/, 'Workday'],
    [/ashbyhq\.com/, 'Ashby'], [/smartrecruiters\.com/, 'SmartRecruiters'], [/workable\.com/, 'Workable'],
    [/linkedin\.com/, 'LinkedIn'], [/indeed\.com/, 'Indeed'], [/naukri\.com/, 'Naukri'],
    [/testdevjobs\.com/, 'TestDevJobs'], [/web3\.career/, 'Web3.career'], [/himalayas\.app/, 'Himalayas'],
    [/weworkremotely\.com/, 'We Work Remotely'], [/cutshort\.io/, 'Cutshort'], [/cryptojobslist\.com/, 'CryptoJobsList'],
    [/builtin\.com/, 'Built In'], [/instahyre\.com/, 'Instahyre'], [/oraclecloud\.com/, 'Oracle Cloud'],
    [/keka\.com/, 'Keka'], [/remotive\.com/, 'Remotive'], [/wellfound\.com/, 'Wellfound'],
    [/jobgether\.com/, 'Jobgether'], [/glassdoor\./, 'Glassdoor'], [/bamboohr\.com/, 'BambooHR'],
    [/breezy\.hr/, 'Breezy'], [/zohorecruit\.com/, 'Zoho Recruit'], [/rippling\.com/, 'Rippling'],
    [/dover\.com/, 'Dover'], [/remoterocketship\.com/, 'Remote Rocketship'], [/welcometothejungle\.com/, 'Welcome to the Jungle'],
    [/relocate\.me/, 'Relocate.me'], [/theresumator\.com|applytojob\.com/, 'JazzHR'], [/getmatch\.ru/, 'getmatch'],
    [/remocate\.app/, 'Remocate'], [/jaabz\.com/, 'Jaabz'], [/personio\./, 'Personio'], [/recruitee\.com/, 'Recruitee'],
    [/teamtailor\.com/, 'Teamtailor'], [/join\.com/, 'JOIN'], [/stepstone\./, 'StepStone'],
  ];

  const CRYPTO = /crypto|blockchain|web3|defi\b|bitcoin|stablecoin|\btokens?\b|binance|coinbase|kraken|bitpanda|\bokx\b|bitgo|chainalysis|consensys|\bledger\b|ripple|coindcx|coinswitch|wazirx|delta exchange|bitso|circle internet|\bnft|digital assets?/i;
  const FINTECH = /fintech|\bbank|payment|financ|trading|lending|insurance|\bcards?\b|wealth|brokerage|\bciti\b|barclays|deutsche|jpmorgan|jpmc|goldman|wells fargo|\bvisa\b|mastercard|paypal|razorpay|phonepe|paytm|groww|zerodha|upstox|\bcred\b|juspay|cashfree|empower|global payments|tsys|schwab|fidelity|tradeweb|stripe|plaid|\bwise\b|revolut|\bbrex\b|\bfis\b|fiserv|worldpay|finastra|lseg|lpl financial|clearwater|aresmgmt|ares management/i;
  const SERVICES = /globallogic|infosys|\btcs\b|tata consultancy|wipro|cognizant|ltimindtree|\blti\b|\bhcl|capgemini|\bpwc\b|accenture|randstad|tech mahindra|mphasis|virtusa|hexaware|synechron|ntt ?data|\bdxc|kyndryl|unisys|bakertilly|baker tilly|staffing|it services|services (company|firm|vendor)/i;
  const AGGREGATOR = /jobgether|anonymi[sz]ed|withheld|undisclosed|confidential/i;
  const CAVEAT = /\bverify\b|caution|unconfirmed|uncertain|marginal|flagged|not cross-checked|contradicts/i;

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const HUES = [215, 350, 160, 32, 265, 190, 8, 95, 300, 45];

  function colIndex(header, cols) {
    const h = header.map((x) => String(x).trim().toLowerCase());
    const out = {};
    Object.keys(cols).forEach((key, pos) => {
      let idx = -1;
      for (const name of cols[key]) { idx = h.indexOf(name); if (idx >= 0) break; }
      out[key] = idx >= 0 ? idx : pos;
    });
    return out;
  }

  function modeFromText(loc) {
    const s = loc.toLowerCase().replace(/remote\s*:\s*false|hybrid\s*:\s*false|not remote|workplacetype/g, ' ');
    const remote = /remote|work from home|\bwfh\b|telecommute|home-india/.test(s);
    const hybrid = /hybrid/.test(s);
    const onsite = /on-?\s?site|in[- ]office|office-based|\boffice\b/.test(s);
    if (hybrid || (remote && onsite)) return 'Hybrid';
    if (remote) return 'Remote';
    if (onsite) return 'On-site';
    return 'Not stated';
  }
  // Prefer the sheet's own "Work Mode" column; fall back to reading the location text.
  function workMode(column, loc) {
    const v = (column || '').toLowerCase();
    if (/^remote/.test(v)) return 'Remote';
    if (/^hybrid/.test(v)) return 'Hybrid';
    if (/^on-?\s?site|^office|^in[- ]office/.test(v)) return 'On-site';
    return modeFromText(loc);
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
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec((s || '').trim());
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
  const longDate = (d) => (d ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : 'Unknown');
  function sinceValues(date) {
    const age = daysAgo(date); const v = ['all'];
    if (age != null) ['0', '3', '7', '30'].forEach((d) => { if (age <= +d) v.push(d); });
    return v;
  }

  function hashHue(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return HUES[h % HUES.length];
  }

  // "Qualcomm (QT Technologies Ireland Limited)" -> name "Qualcomm", note "QT Technologies Ireland Limited"
  function splitCompany(company) {
    const name = company.replace(/\s*\([^()]*\)\s*$/, '').trim() || company || 'Unknown company';
    const note = company.length > name.length ? company.slice(name.length).trim().replace(/^\(|\)$/g, '') : '';
    return { name, note };
  }

  function salaryInfo(salary) {
    const hasDigits = /\d/.test(salary);
    const disclosed = hasDigits && !/not (disclosed|listed|stated|specified)|\best\b\.?|estimate/i.test(salary);
    return { disclosed, estimate: hasDigits && !disclosed };
  }

  /* ================= Remote jobs board ================= */

  const REMOTE_COLS = {
    title: ['job title', 'title'], company: ['company'], location: ['location'],
    salary: ['salary range', 'salary'], exp: ['experience required', 'experience'],
    skills: ['key skills', 'skills'], match: ['match score', 'match'], matched: ['matched skills'],
    link: ['apply link', 'link', 'url'], source: ['source'], date: ['date found', 'date'], mode: ['work mode', 'mode'],
  };

  function normalizeRemote(header, rows) {
    const c = colIndex(header, REMOTE_COLS);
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
      const matchRaw = get('match');

      let id = (link || `${title}|${company}`).toLowerCase();
      if (seenIds.has(id)) id = `${id}#${rowIndex}`;
      seenIds.add(id);

      const { name, note } = splitCompany(company);
      const mode = workMode(get('mode'), location);
      const cities = CITIES.filter(([, re]) => re.test(location)).map(([n]) => n);
      const india = /india|\bind\b/i.test(location) || cities.length > 0;
      const worldwide = /worldwide|global|anywhere|no region restriction|multiple regions/i.test(location);
      const places = [...cities];
      if (worldwide) places.push('Worldwide');
      if (india && !cities.length) places.push('India, no city named');

      const exp = parseExp(expText);
      const mm = /(\d+(?:\.\d+)?)\s*%/.exec(matchRaw);
      const match = mm ? Math.round(parseFloat(mm[1])) : null;
      const sal = salaryInfo(salary);

      const all = [title, company, location, skills, source, link].join(' ');
      const domains = [];
      if (CRYPTO.test(all)) domains.push('Crypto & Web3');
      if (FINTECH.test(all)) domains.push('Fintech & banking');
      if (!domains.length) domains.push('Other industries');

      const platform = platformOf(link);
      jobs.push({
        id, row: rowIndex, title: title || 'Untitled role', company, name, note, location, salary, expText, skills, matched,
        link: /^https?:\/\//i.test(link) ? link : '', source, date: parseDate(get('date')), matchRaw,
        mode, cities, places, expMin: exp.min, expMax: exp.max, expBucket: expBucket(exp.min),
        match, salaryDisclosed: sal.disclosed, salaryEstimate: sal.estimate,
        tags: skillTags(skills), matchedTags: new Set(skillTags(matched)), domains, platform,
        services: SERVICES.test([company, location, source, link].join(' ')),
        aggregator: AGGREGATOR.test([company, link].join(' ')),
        caveat: CAVEAT.test([title, company, location, salary, expText, skills, matched, source].join(' ')),
        hue: hashHue(name),
        hay: [title, company, location, skills, matched, source, salary, expText, platform, mode, cities.join(' ')].join(' ').toLowerCase(),
      });
    });
    return jobs;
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
  const matchTone = (m) => (m == null ? 'none' : m >= 80 ? 'high' : m >= 60 ? 'mid' : 'low');

  function remoteCard(board, j, i) {
    const ordered = [...j.tags].sort((a, b) => (j.matchedTags.has(b) - j.matchedTags.has(a)));
    const visible = ordered.slice(0, 6);
    const extra = ordered.length - visible.length;
    const tags = visible.map((t) => `<li class="tag${j.matchedTags.has(t) ? ' on' : ''}">${esc(t)}</li>`).join('')
      + (extra > 0 ? `<li class="tag tag-more">+${extra} more</li>` : '');
    const stamp = j.match != null
      ? stampHtml(matchTone(j.match), `${j.match}<small>%</small>`, 'match')
      : stampHtml('none', '–', 'no score');
    return cardShell(board, j, i, {
      stamp,
      facts: `
        <li>${ICON.pin}<span class="mode mode-${modeKey(j.mode)}">${esc(j.mode)}</span><span class="place">${esc(placeText(j))}</span></li>
        <li>${ICON.case}<span>${esc(expLabel(j))}</span></li>
        <li>${ICON.cash}${salaryLine(j)}</li>
        ${j.caveat ? `<li class="caveat">${ICON.alert}<span>Has notes to verify before applying</span></li>` : ''}`,
      extra: tags ? `<ul class="tags" aria-label="Skills">${tags}</ul>` : '',
      via: `Found ${relDay(daysAgo(j.date))} on ${j.platform}`,
    });
  }

  function remoteDetail(board, j) {
    const row = detailRow;
    return detailShell(board, j, {
      stamp: j.match != null ? stampHtml(matchTone(j.match), `${j.match}<small>%</small>`, 'match') : stampHtml('none', '–', 'no score'),
      message: `
        <h3>Key skills</h3><p>${esc(j.skills || 'None listed')}</p>
        <h3>Matched to your résumé</h3><p>${esc(j.matched || 'No match was recorded for this job.')}</p>
        ${j.matchRaw && !/^\d+%$/.test(j.matchRaw) ? `<h3>Score note</h3><p>${esc(j.matchRaw)}</p>` : ''}
        <h3>Experience asked</h3><p>${esc(j.expText || 'Not stated')}</p>
        ${j.caveat ? '<p class="caveat-note">The tracker flagged something on this listing to verify. Check the notes above before applying.</p>' : ''}`,
      address: `
        ${row('Location', j.location)}
        ${row('Work mode', j.mode)}
        ${row('Salary', j.salary)}
        ${row('Found', `${longDate(j.date)}, ${relDay(daysAgo(j.date))}`)}
        ${row('Posted on', j.platform)}
        ${row('Source note', j.source)}`,
    });
  }

  /* ================= Visa sponsorship board ================= */

  const VISA_COLS = {
    date: ['date added', 'date'], title: ['job title', 'title'], company: ['company'], location: ['location'],
    status: ['sponsorship status', 'status'], evidence: ['evidence'], posted: ['posted date', 'posted'],
    salary: ['salary'], fit: ['fit notes', 'notes'], link: ['apply link', 'link', 'url'], source: ['source'], country: ['country'],
  };

  const COUNTRY_ALIASES = {
    uk: 'United Kingdom', 'united kingdom': 'United Kingdom', 'great britain': 'United Kingdom', england: 'United Kingdom', scotland: 'United Kingdom',
    uae: 'United Arab Emirates', 'united arab emirates': 'United Arab Emirates', dubai: 'United Arab Emirates',
    'czech republic': 'Czechia', czechia: 'Czechia', 'the netherlands': 'Netherlands', holland: 'Netherlands',
    usa: 'United States', us: 'United States', 'united states': 'United States', ksa: 'Saudi Arabia',
  };
  const COUNTRY_CODES = {
    Germany: 'DE', Netherlands: 'NL', Ireland: 'IE', 'United Kingdom': 'UK', Sweden: 'SE', Denmark: 'DK', Norway: 'NO',
    Finland: 'FI', Poland: 'PL', Spain: 'ES', Portugal: 'PT', Belgium: 'BE', Austria: 'AT', Switzerland: 'CH', Czechia: 'CZ',
    'United Arab Emirates': 'UAE', Qatar: 'QA', 'Saudi Arabia': 'KSA', Japan: 'JP', Cyprus: 'CY', Croatia: 'HR',
    Luxembourg: 'LU', Bulgaria: 'BG', Romania: 'RO', Singapore: 'SG', Canada: 'CA', Australia: 'AU', 'New Zealand': 'NZ',
    Estonia: 'EE', Lithuania: 'LT', Latvia: 'LV', Malta: 'MT', Serbia: 'RS', Armenia: 'AM', France: 'FR', Italy: 'IT',
    Greece: 'GR', Hungary: 'HU', Slovakia: 'SK', Slovenia: 'SI', 'United States': 'US', Israel: 'IL', 'South Korea': 'KR',
    Taiwan: 'TW', 'Hong Kong': 'HK', Malaysia: 'MY', Thailand: 'TH', Vietnam: 'VN', Turkey: 'TR', Georgia: 'GE',
    Iceland: 'IS', Bahrain: 'BH', Oman: 'OM', Kuwait: 'KW', India: 'IN',
  };
  // The countries the visa scan treats as his preferred list; everything else is "outside your list".
  const PREFERRED = new Set(['Germany', 'Netherlands', 'Ireland', 'United Kingdom', 'Sweden', 'Denmark', 'Norway', 'Finland',
    'Poland', 'Spain', 'Portugal', 'Belgium', 'Austria', 'Switzerland', 'Czechia', 'United Arab Emirates', 'Qatar', 'Saudi Arabia']);
  const AGENCY = /recruit(ment|ing)?[\s-]*(agency|partner)|confidential client|undisclosed/i;
  const VISA_CAVEAT = /caveat|unverified|\bverify\b|confirm (visa|directly|before|with)/i;
  const STATUS_LABEL = { confirmed: 'Visa confirmed', licensed: 'Licensed sponsor' };

  function normCountry(raw, location) {
    let c = (raw || '').trim();
    if (!c) {
      const parts = location.split(/[,(]/).map((s) => s.replace(/[)]/g, '').trim()).filter(Boolean);
      c = parts[parts.length - 1] || '';
    }
    return COUNTRY_ALIASES[c.toLowerCase()] || c || 'Not stated';
  }

  function normalizeVisa(header, rows) {
    const c = colIndex(header, VISA_COLS);
    const byKey = new Map();
    rows.forEach((r, rowIndex) => {
      const get = (k) => String(r[c[k]] ?? '').trim();
      const title = get('title');
      const company = get('company');
      if (!title && !company) return;
      const location = get('location');
      const statusRaw = get('status');
      const evidence = get('evidence');
      const postedStr = get('posted');
      const salary = get('salary');
      const fit = get('fit');
      const link = get('link');
      const source = get('source');
      const dateStr = get('date');

      const status = /confirmed/i.test(statusRaw) ? 'confirmed' : /licen[sc]ed/i.test(statusRaw) ? 'licensed' : 'other';
      const country = normCountry(get('country'), location);
      const code = COUNTRY_CODES[country] || country.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || '··';
      const { name, note } = splitCompany(company);
      const sal = salaryInfo(salary);
      const platform = platformOf(link);
      const key = (link || `${title}|${company}`).toLowerCase();

      const job = {
        id: key, row: rowIndex, title: title || 'Untitled role', company, name, note, location,
        status, statusRaw, statusLabel: STATUS_LABEL[status] || statusRaw || 'Status not stated',
        evidence, postedStr, posted: parseDate(postedStr), salary, fit, source,
        link: /^https?:\/\//i.test(link) ? link : '', platform,
        country, code, region: PREFERRED.has(country) ? 'preferred' : 'other',
        date: parseDate(dateStr), dateStr, alsoAdded: [],
        salaryDisclosed: sal.disclosed, salaryEstimate: sal.estimate,
        tags: skillTags(`${title} ${fit}`),
        caveat: VISA_CAVEAT.test(`${evidence} ${fit}`),
        agency: AGENCY.test(`${company} ${source} ${evidence} ${fit}`),
        mode: modeFromText(location),
        hue: hashHue(name),
        hay: [title, company, location, country, statusRaw, STATUS_LABEL[status], evidence, fit, source, salary, platform].join(' ').toLowerCase(),
      };

      // The scan sometimes logs the same posting on two days; keep one card, newest first.
      const prev = byKey.get(key);
      if (!prev) byKey.set(key, job);
      else if (dateStr >= prev.dateStr) { job.alsoAdded = [...prev.alsoAdded, prev.dateStr]; byKey.set(key, job); }
      else prev.alsoAdded.push(dateStr);
    });
    return [...byKey.values()];
  }

  function visaStamp(j) {
    const tone = j.status === 'confirmed' ? 'high' : j.status === 'licensed' ? 'mid' : 'none';
    const label = j.status === 'confirmed' ? 'visa' : j.status === 'licensed' ? 'licensed' : 'unclear';
    return stampHtml(tone, esc(j.code), label, j.code.length > 2 ? 'stamp-num code long' : 'stamp-num code');
  }
  function postedLine(j) {
    if (j.posted) return `Posted ${longDate(j.posted)}`;
    if (!j.postedStr || /not (stated|disclosed|listed)/i.test(j.postedStr)) return 'Posting date not stated';
    return `Posted ${j.postedStr}`;
  }

  function visaCard(board, j, i) {
    const visible = j.tags.slice(0, 5);
    const extra = j.tags.length - visible.length;
    const tags = visible.map((t) => `<li class="tag">${esc(t)}</li>`).join('') + (extra > 0 ? `<li class="tag tag-more">+${extra} more</li>` : '');
    return cardShell(board, j, i, {
      stamp: visaStamp(j),
      facts: `
        <li>${ICON.pin}<span class="status status-${j.status}">${esc(j.statusLabel)}</span><span class="place" title="${esc(j.location)}">${esc(j.location || j.country)}</span></li>
        <li>${ICON.calendar}<span>${esc(postedLine(j))}</span></li>
        <li>${ICON.cash}${salaryLine(j)}</li>
        ${j.caveat ? `<li class="caveat">${ICON.alert}<span>Has a caveat to check before applying</span></li>` : ''}`,
      extra: `${j.evidence ? `<blockquote class="evidence evidence-${j.status}">${esc(j.evidence)}</blockquote>` : ''}${tags ? `<ul class="tags" aria-label="Skills mentioned">${tags}</ul>` : ''}`,
      via: `Added ${relDay(daysAgo(j.date))} via ${j.platform}`,
    });
  }

  function visaDetail(board, j) {
    const row = detailRow;
    const statusNote = j.status === 'confirmed'
      ? 'The posting itself mentions visa sponsorship or relocation support.'
      : j.status === 'licensed'
        ? 'The employer is on an official sponsor register, so it can sponsor. The posting doesn’t say this role will.'
        : 'The scan didn’t record a clear sponsorship status.';
    const added = `${longDate(j.date)}, ${relDay(daysAgo(j.date))}${j.alsoAdded.length ? ` (also logged ${j.alsoAdded.map((d) => longDate(parseDate(d))).join(', ')})` : ''}`;
    return detailShell(board, j, {
      stamp: visaStamp(j),
      message: `
        <h3>Sponsorship evidence</h3>
        ${j.evidence ? `<blockquote class="evidence evidence-${j.status} full">${esc(j.evidence)}</blockquote>` : '<p>No evidence was recorded.</p>'}
        <p class="status-note"><span class="status status-${j.status}">${esc(j.statusLabel)}</span> ${esc(statusNote)}</p>
        <h3>Why it fits you</h3><p>${esc(j.fit || 'No notes were recorded.')}</p>
        ${j.caveat ? '<p class="caveat-note">The scan noted a caveat on this listing. Read the evidence and notes above before applying.</p>' : ''}`,
      address: `
        ${row('Location', j.location)}
        ${row('Country', `${j.country}${j.region === 'preferred' ? ', on your preferred list' : ', outside your preferred list'}`)}
        ${row('Posted', postedLine(j).replace(/^Posted /, ''))}
        ${row('Salary', j.salary)}
        ${row('Added', added)}
        ${row('Found via', j.source)}
        ${row('Posted on', j.platform)}`,
    });
  }

  /* ================= Shared parts of the Global remote and Manual testing boards ================= */

  function placeInfo(location) {
    const cities = CITIES.filter(([, re]) => re.test(location)).map(([n]) => n);
    const india = /india|\bind\b/i.test(location) || cities.length > 0;
    const worldwide = /worldwide|global|anywhere|no region restriction|multiple regions/i.test(location);
    const places = [...cities];
    if (worldwide) places.push('Worldwide');
    if (india && !cities.length) places.push('India, no city named');
    return { cities, places };
  }

  // These sheets write pay as free text ("US range only; India pay not stated"), so any
  // pay text that isn't a plain "not disclosed" is shown as written.
  function salaryInfoLoose(salary) {
    const base = salaryInfo(salary);
    if (base.disclosed || base.estimate) return base;
    const t = salary.trim();
    return { disclosed: false, estimate: !!t && !/^(not\b|n\/a|undisclosed|—|-+$)/i.test(t) };
  }

  const NOTES_CAVEAT = /\bconfirm\b|double-check|re-?post|not opened|unconfirmed|\bverify\b|caution/i;
  const NIGHT_SHIFT = /night[\s-]?shift|overnight/i;
  const matchStamp = (j) => (j.match != null
    ? stampHtml(matchTone(j.match), `${j.match}<small>%</small>`, 'match')
    : stampHtml('none', '–', 'no score'));
  const tagList = (j, max) => {
    const visible = j.tags.slice(0, max);
    const extra = j.tags.length - visible.length;
    const items = visible.map((t) => `<li class="tag${j.matchedTags.has(t) ? ' on' : ''}">${esc(t)}</li>`).join('')
      + (extra > 0 ? `<li class="tag tag-more">+${extra} more</li>` : '');
    return items ? `<ul class="tags" aria-label="Skills">${items}</ul>` : '';
  };
  const matchNumber = (raw) => { const mm = /(\d+(?:\.\d+)?)\s*%/.exec(raw); return mm ? Math.round(parseFloat(mm[1])) : null; };

  const ELIG_LABEL = { india: 'India named', worldwide: 'Worldwide', apac: 'APAC / Asia', onsite: 'On-site (India)', other: 'Not classified' };
  function eligKey(raw) {
    const s = (raw || '').trim().toLowerCase();
    if (/^on-?\s?site/.test(s)) return 'onsite';
    if (/^india/.test(s)) return 'india';
    if (/^(world|anywhere)/.test(s)) return 'worldwide';
    if (/^(apac|asia)/.test(s)) return 'apac';
    return 'other';
  }

  /* ================= Global remote board ================= */

  // Column order matches the "Global Remote" tab (A to Q).
  const GLOBAL_COLS = {
    date: ['date found', 'date'], title: ['job title', 'title'], company: ['company'], hq: ['company hq country', 'hq country'],
    elig: ['india eligibility', 'eligibility'], evidence: ['eligibility evidence (verbatim)', 'eligibility evidence', 'evidence'],
    type: ['employment type'], hours: ['working hours / timezone', 'working hours'], salary: ['salary (as posted)', 'salary'],
    exp: ['experience required', 'experience'], skills: ['key skills', 'skills'], match: ['match score', 'match'],
    matched: ['matched skills'], posted: ['posted date (date source)', 'posted date', 'posted'],
    link: ['apply link', 'link', 'url'], source: ['source'], notes: ['notes'],
  };

  const EMP_LABEL = { fulltime: 'Full-time', eor: 'Full-time via EOR', contractor: 'Contractor', other: 'Type not stated' };
  function employmentKey(raw) {
    // "via EOR (Deel)" counts; "direct vs EOR not stated" does not.
    if (/employer of record|\bvia\s+(an?\s+)?(eor|deel|remote(\.com)?|oyster|rippling)\b/i.test(raw)) return 'eor';
    if (/contract/i.test(raw)) return 'contractor';
    if (/full/i.test(raw)) return 'fulltime';
    return 'other';
  }

  function normalizeGlobal(header, rows) {
    const c = colIndex(header, GLOBAL_COLS);
    const seenIds = new Set();
    const jobs = [];
    rows.forEach((r, rowIndex) => {
      const get = (k) => String(r[c[k]] ?? '').trim();
      const title = get('title');
      const company = get('company');
      if (!title && !company) return;
      const link = get('link');
      const skills = get('skills');
      const matched = get('matched');
      const notes = get('notes');
      const hours = get('hours');
      const matchRaw = get('match');
      const salary = get('salary');
      const typeRaw = get('type');
      const elig = eligKey(get('elig'));

      let id = (link || `${title}|${company}`).toLowerCase();
      if (seenIds.has(id)) id = `${id}#${rowIndex}`;
      seenIds.add(id);

      const { name, note } = splitCompany(company);
      const exp = parseExp(get('exp'));
      const sal = salaryInfoLoose(salary);
      const hq = normCountry(get('hq'), '');
      const all = [title, company, skills, notes, get('source'), link].join(' ');
      const domains = [];
      if (CRYPTO.test(all)) domains.push('Crypto & Web3');
      if (FINTECH.test(all)) domains.push('Fintech & banking');
      if (!domains.length) domains.push('Other industries');
      const platform = platformOf(link);
      const empKey = employmentKey(typeRaw);

      jobs.push({
        id, row: rowIndex, title: title || 'Untitled role', company, name, note,
        elig, eligLabel: ELIG_LABEL[elig], eligRaw: get('elig'), evidence: get('evidence'),
        hq, empKey, empLabel: EMP_LABEL[empKey], typeRaw, hours,
        night: NIGHT_SHIFT.test(`${hours} ${notes}`), notes,
        salary, salaryDisclosed: sal.disclosed, salaryEstimate: sal.estimate,
        expText: get('exp'), expMin: exp.min, expMax: exp.max, expBucket: expBucket(exp.min),
        skills, matched, matchRaw, match: matchNumber(matchRaw),
        tags: skillTags(skills), matchedTags: new Set(skillTags(matched)), domains,
        postedStr: get('posted'), source: get('source'), link: /^https?:\/\//i.test(link) ? link : '', platform,
        date: parseDate(get('date')),
        caveat: NOTES_CAVEAT.test(notes),
        hue: hashHue(name),
        hay: [title, company, hq, get('elig'), ELIG_LABEL[elig], get('evidence'), typeRaw, hours, skills, matched, notes, get('source'), salary, platform].join(' ').toLowerCase(),
      });
    });
    return jobs;
  }

  function globalCard(board, j, i) {
    const hasHours = j.hours && !/^not stated/i.test(j.hours);
    return cardShell(board, j, i, {
      stamp: matchStamp(j),
      facts: `
        <li>${ICON.pin}<span class="elig elig-${j.elig}">${esc(j.eligLabel)}</span><span class="place" title="Company headquarters">HQ ${esc(j.hq)}</span></li>
        <li>${ICON.case}<span>${esc(j.empLabel)}${j.expMin != null ? ` · ${esc(expLabel(j))}` : ''}</span></li>
        ${hasHours ? `<li>${ICON.clock}<span class="place" title="${esc(j.hours)}">${esc(j.hours)}</span></li>` : ''}
        <li>${ICON.cash}${salaryLine(j)}</li>
        ${j.night ? `<li class="caveat">${ICON.alert}<span>Night-shift hours in IST</span></li>` : ''}
        ${j.caveat ? `<li class="caveat">${ICON.alert}<span>Has notes to check before applying</span></li>` : ''}`,
      extra: `${j.evidence ? `<blockquote class="evidence evidence-${j.elig}">${esc(j.evidence)}</blockquote>` : ''}${tagList(j, 5)}`,
      via: `Found ${relDay(daysAgo(j.date))} on ${j.platform}`,
    });
  }

  function globalDetail(board, j) {
    const row = detailRow;
    const eligNote = j.elig === 'india'
      ? 'The posting names India as a place it hires.'
      : j.elig === 'worldwide'
        ? 'The posting says remote from anywhere, with nothing on the page that excludes India.'
        : j.elig === 'apac'
          ? 'The posting asks for APAC, Asia or an IST time zone.'
          : 'The scan didn’t record a clear eligibility class.';
    return detailShell(board, j, {
      stamp: matchStamp(j),
      message: `
        <h3>Why India is eligible</h3>
        ${j.evidence ? `<blockquote class="evidence evidence-${j.elig} full">${esc(j.evidence)}</blockquote>` : '<p>No quote was recorded.</p>'}
        <p class="status-note"><span class="elig elig-${j.elig}">${esc(j.eligLabel)}</span> ${esc(eligNote)}</p>
        <h3>Key skills</h3><p>${esc(j.skills || 'None listed')}</p>
        <h3>Matched to your résumé</h3><p>${esc(j.matched || 'No match was recorded for this job.')}</p>
        ${j.matchRaw && !/^\d+%$/.test(j.matchRaw) ? `<h3>Score note</h3><p>${esc(j.matchRaw)}</p>` : ''}
        <h3>Notes from the scan</h3><p>${esc(j.notes || 'None.')}</p>
        ${j.caveat ? '<p class="caveat-note">The scan flagged something on this listing to check. Read the notes above before applying.</p>' : ''}`,
      address: `
        ${row('Company HQ', j.hq)}
        ${row('India eligibility', j.eligLabel)}
        ${row('Employment', j.typeRaw)}
        ${row('Working hours', j.hours)}
        ${row('Salary', j.salary)}
        ${row('Experience asked', j.expText)}
        ${row('Posted', j.postedStr)}
        ${row('Found', `${longDate(j.date)}, ${relDay(daysAgo(j.date))}`)}
        ${row('Found via', j.source)}
        ${row('Posted on', j.platform)}`,
    });
  }

  /* ================= Manual testing board ================= */

  // Column order matches the "Manual Jobs" tab (A to P).
  const MANUAL_COLS = {
    date: ['date found', 'date'], title: ['job title', 'title'], company: ['company'], mode: ['work mode', 'mode'],
    location: ['location'], elig: ['india eligibility (remote only)', 'india eligibility'], salary: ['salary (as posted)', 'salary'],
    exp: ['experience required', 'experience'], skills: ['key skills', 'skills'], match: ['match score', 'match'],
    matched: ['matched skills'], focus: ['manual focus'], posted: ['posted date (date source)', 'posted date', 'posted'],
    link: ['apply link', 'link', 'url'], source: ['source'], notes: ['notes'],
  };
  const FOCUS_LABEL = { only: 'Manual-only', mixed: 'Manual + some automation', other: 'Focus not stated' };

  function normalizeManual(header, rows) {
    const c = colIndex(header, MANUAL_COLS);
    const seenIds = new Set();
    const jobs = [];
    rows.forEach((r, rowIndex) => {
      const get = (k) => String(r[c[k]] ?? '').trim();
      const title = get('title');
      const company = get('company');
      if (!title && !company) return;
      const link = get('link');
      const location = get('location');
      const skills = get('skills');
      const matched = get('matched');
      const notes = get('notes');
      const matchRaw = get('match');
      const salary = get('salary');
      const focusRaw = get('focus');

      let id = (link || `${title}|${company}`).toLowerCase();
      if (seenIds.has(id)) id = `${id}#${rowIndex}`;
      seenIds.add(id);

      const { name, note } = splitCompany(company);
      const exp = parseExp(get('exp'));
      const sal = salaryInfoLoose(salary);
      const { cities, places } = placeInfo(location);
      const mode = workMode(get('mode'), location);
      const focus = /only/i.test(focusRaw) ? 'only' : /automation|\+/.test(focusRaw) ? 'mixed' : 'other';
      const elig = eligKey(get('elig'));
      const platform = platformOf(link);

      jobs.push({
        id, row: rowIndex, title: title || 'Untitled role', company, name, note, location,
        mode, cities, places, focus, focusLabel: FOCUS_LABEL[focus], focusRaw,
        elig, eligRaw: get('elig'), notes,
        salary, salaryDisclosed: sal.disclosed, salaryEstimate: sal.estimate,
        expText: get('exp'), expMin: exp.min, expMax: exp.max, expBucket: expBucket(exp.min),
        skills, matched, matchRaw, match: matchNumber(matchRaw),
        tags: skillTags(skills), matchedTags: new Set(skillTags(matched)),
        postedStr: get('posted'), source: get('source'), link: /^https?:\/\//i.test(link) ? link : '', platform,
        date: parseDate(get('date')),
        services: SERVICES.test([company, notes, get('source'), link].join(' ')),
        caveat: NOTES_CAVEAT.test(notes),
        hue: hashHue(name),
        hay: [title, company, location, mode, cities.join(' '), focusRaw, get('elig'), skills, matched, notes, get('source'), salary, platform].join(' ').toLowerCase(),
      });
    });
    return jobs;
  }

  function manualCard(board, j, i) {
    const quote = j.elig !== 'onsite' && j.elig !== 'other' ? j.eligRaw : '';
    return cardShell(board, j, i, {
      stamp: matchStamp(j),
      facts: `
        <li>${ICON.pin}<span class="mode mode-${modeKey(j.mode)}">${esc(j.mode)}</span><span class="place" title="${esc(j.location)}">${esc(placeText(j))}</span></li>
        <li>${ICON.case}<span class="focus focus-${j.focus}">${esc(j.focusLabel)}</span><span class="place">${esc(expLabel(j))}</span></li>
        <li>${ICON.cash}${salaryLine(j)}</li>
        ${j.caveat ? `<li class="caveat">${ICON.alert}<span>Has notes to check before applying</span></li>` : ''}`,
      extra: `${quote ? `<blockquote class="evidence evidence-${j.elig}">${esc(quote)}</blockquote>` : ''}${tagList(j, 5)}`,
      via: `Found ${relDay(daysAgo(j.date))} on ${j.platform}`,
    });
  }

  function manualDetail(board, j) {
    const row = detailRow;
    return detailShell(board, j, {
      stamp: matchStamp(j),
      message: `
        ${j.elig !== 'onsite' && j.elig !== 'other' && j.eligRaw ? `<h3>Why India is eligible</h3><blockquote class="evidence evidence-${j.elig} full">${esc(j.eligRaw)}</blockquote>` : ''}
        <h3>Key skills</h3><p>${esc(j.skills || 'None listed')}</p>
        <h3>Matched to your résumé</h3><p>${esc(j.matched || 'No match was recorded for this job.')}</p>
        ${j.matchRaw && !/^\d+%$/.test(j.matchRaw) ? `<h3>Score note</h3><p>${esc(j.matchRaw)}</p>` : ''}
        <h3>Notes from the scan</h3><p>${esc(j.notes || 'None.')}</p>
        ${j.caveat ? '<p class="caveat-note">The scan flagged something on this listing to check. Read the notes above before applying.</p>' : ''}`,
      address: `
        ${row('Location', j.location)}
        ${row('Work mode', j.mode)}
        ${row('India eligibility', j.eligRaw.split(':')[0])}
        ${row('Manual focus', j.focusLabel)}
        ${row('Salary', j.salary)}
        ${row('Experience asked', j.expText)}
        ${row('Posted', j.postedStr)}
        ${row('Found', `${longDate(j.date)}, ${relDay(daysAgo(j.date))}`)}
        ${row('Found via', j.source)}
        ${row('Posted on', j.platform)}`,
    });
  }

  /* ================= Board configuration ================= */

  const LIST_OPTS = [['all', 'All'], ['saved', 'Saved'], ['applied', 'Applied'], ['open', 'Not applied']];
  const SINCE_OPTS = [['all', 'Any time'], ['0', 'Today'], ['3', 'Last 3 days'], ['7', 'Last 7 days'], ['30', 'Last 30 days']];
  const listValues = (board) => (j) => {
    const v = ['all'];
    if (board.saved.has(j.id)) v.push('saved');
    v.push(board.applied.has(j.id) ? 'applied' : 'open');
    return v;
  };
  const byDateDesc = (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0) || b.row - a.row;

  const BOARDS = {
    remote: {
      key: 'remote',
      label: 'Remote jobs',
      noun: 'remote job',
      endpoint: '/api/jobs',
      storage: 'jp',
      sheetName: 'remote jobs',
      runNoun: 'search',
      run: { hour: 8, minute: 58 },
      check: { hour: 9, minute: 25 },
      placeholder: 'Search title, company, skill, city…',
      legend: 'Filled skill tags are also on your résumé.',
      emptyText: 'The Job Search Orchestrator adds jobs to the “remote jobs” sheet after each run.',
      normalize: normalizeRemote,
      card: remoteCard,
      detail: remoteDetail,
      sorts: [
        ['newest', 'Newest found', (a, b) => byDateDesc(a, b) || (b.match ?? -1) - (a.match ?? -1)],
        ['match', 'Best match', (a, b) => (b.match ?? -1) - (a.match ?? -1) || byDateDesc(a, b)],
        ['exp', 'Least experience asked', (a, b) => (a.expMin ?? 99) - (b.expMin ?? 99) || (b.match ?? -1) - (a.match ?? -1) || byDateDesc(a, b)],
        ['company', 'Company A–Z', (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) || byDateDesc(a, b)],
      ],
      groups: (b) => [
        { key: 'list', type: 'radio', label: 'My list', options: LIST_OPTS, def: 'all', values: listValues(b), pill: (v, l) => l },
        { key: 'mode', type: 'multi', label: 'Work mode', options: ['Remote', 'Hybrid', 'On-site', 'Not stated'].map((v) => [v, v]), values: (j) => [j.mode] },
        { key: 'since', type: 'radio', label: 'Found', options: SINCE_OPTS, def: 'all', values: (j) => sinceValues(j.date), pill: (v) => (v === '0' ? 'Found today' : `Found in last ${v} days`) },
        { key: 'minMatch', param: 'match', type: 'range', label: 'Match score', field: 'match', missingKey: 'unscored', missingLabel: 'Also show jobs without a score', pill: (v) => `Match ${v}%+`, missingPill: 'Plus unscored jobs' },
        { key: 'exp', type: 'multi', label: 'Minimum experience asked', options: ['le3', '4', '5', '6p', 'none'].map((v) => [v, EXP_LABELS[v]]), values: (j) => [j.expBucket], pill: (v, l) => `${l} asked` },
        { key: 'place', type: 'multi', label: 'City or region', options: 'dynamic', lead: ['Worldwide', 'India, no city named'], values: (j) => j.places },
        { key: 'skill', type: 'multi', match: 'all', label: 'Skills', hint: 'jobs must list every one you pick', options: 'dynamic', collapse: 14, values: (j) => j.tags },
        { key: 'domain', type: 'multi', label: 'Industry', options: ['Crypto & Web3', 'Fintech & banking', 'Other industries'].map((v) => [v, v]), values: (j) => j.domains },
        { key: 'listing', type: 'flags', label: 'Listing', flags: [
          { key: 'salary', label: 'Salary disclosed', pill: 'Salary disclosed', test: (j) => j.salaryDisclosed },
          { key: 'hideAgg', label: 'Hide anonymised listings', pill: 'No anonymised', test: (j) => !j.aggregator },
          { key: 'hideSvc', label: 'Hide IT services firms', pill: 'No IT services', test: (j) => !j.services },
          { key: 'hideCaveat', label: 'Hide listings flagged for a check', pill: 'No flagged', test: (j) => !j.caveat },
        ] },
        { key: 'platform', type: 'multi', label: 'Posted on', options: 'dynamic', values: (j) => [j.platform], pill: (v) => `On ${v}` },
      ],
    },
    visa: {
      key: 'visa',
      label: 'Visa sponsorship',
      noun: 'visa job',
      endpoint: '/api/visa',
      storage: 'jv',
      sheetName: 'visa jobs',
      runNoun: 'visa scan',
      run: { hour: 8, minute: 0 },
      check: { hour: 8, minute: 45 },
      placeholder: 'Search title, company, country…',
      legend: 'Green stamp: the posting itself offers visa support. Blue: the employer is a licensed sponsor.',
      emptyText: 'The daily visa-sponsorship scan adds jobs to the “visa jobs” sheet when it finds evidence.',
      normalize: normalizeVisa,
      card: visaCard,
      detail: visaDetail,
      sorts: [
        ['newest', 'Newest added', (a, b) => byDateDesc(a, b)],
        ['confirmed', 'Visa confirmed first', (a, b) => (a.status === 'confirmed' ? 0 : 1) - (b.status === 'confirmed' ? 0 : 1) || byDateDesc(a, b)],
        ['country', 'Country A–Z', (a, b) => a.country.localeCompare(b.country) || byDateDesc(a, b)],
        ['company', 'Company A–Z', (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) || byDateDesc(a, b)],
      ],
      groups: (b) => [
        { key: 'list', type: 'radio', label: 'My list', options: LIST_OPTS, def: 'all', values: listValues(b), pill: (v, l) => l },
        { key: 'status', type: 'multi', label: 'Sponsorship', hint: 'Licensed: the employer can sponsor, but the posting doesn’t say this role will', options: [['confirmed', 'Visa confirmed'], ['licensed', 'Licensed sponsor']], values: (j) => [j.status] },
        { key: 'region', type: 'multi', label: 'Your country list', options: [['preferred', 'On your list'], ['other', 'Not on your list']], values: (j) => [j.region] },
        { key: 'country', type: 'multi', label: 'Country', options: 'dynamic', values: (j) => [j.country] },
        { key: 'since', type: 'radio', label: 'Added', options: SINCE_OPTS, def: 'all', values: (j) => sinceValues(j.date), pill: (v) => (v === '0' ? 'Added today' : `Added in last ${v} days`) },
        { key: 'skill', type: 'multi', match: 'all', label: 'Skills mentioned', hint: 'jobs must mention every one you pick', options: 'dynamic', collapse: 12, values: (j) => j.tags },
        { key: 'listing', type: 'flags', label: 'Listing', flags: [
          { key: 'salary', label: 'Salary disclosed', pill: 'Salary disclosed', test: (j) => j.salaryDisclosed },
          { key: 'hideCaveat', label: 'Hide listings with a caveat', pill: 'No caveats', test: (j) => !j.caveat },
          { key: 'hideAgency', label: 'Hide recruitment-agency listings', pill: 'No agencies', test: (j) => !j.agency },
        ] },
        { key: 'platform', type: 'multi', label: 'Posted on', options: 'dynamic', values: (j) => [j.platform], pill: (v) => `On ${v}` },
      ],
    },
    global: {
      key: 'global',
      label: 'Global remote',
      noun: 'global remote job',
      endpoint: '/api/global',
      storage: 'jg',
      sheetName: 'Global Remote',
      runNoun: 'search',
      run: { hour: 9, minute: 41 },
      check: { hour: 10, minute: 15 },
      placeholder: 'Search title, company, country, skill…',
      legend: 'Each card quotes the posting words that show a person in India can be hired.',
      emptyText: 'The Global remote QA jobs search adds jobs to the “Global Remote” sheet when it finds evidence that India is eligible.',
      normalize: normalizeGlobal,
      card: globalCard,
      detail: globalDetail,
      sorts: [
        ['newest', 'Newest found', (a, b) => byDateDesc(a, b) || (b.match ?? -1) - (a.match ?? -1)],
        ['match', 'Best match', (a, b) => (b.match ?? -1) - (a.match ?? -1) || byDateDesc(a, b)],
        ['exp', 'Least experience asked', (a, b) => (a.expMin ?? 99) - (b.expMin ?? 99) || (b.match ?? -1) - (a.match ?? -1) || byDateDesc(a, b)],
        ['company', 'Company A–Z', (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) || byDateDesc(a, b)],
      ],
      groups: (b) => [
        { key: 'list', type: 'radio', label: 'My list', options: LIST_OPTS, def: 'all', values: listValues(b), pill: (v, l) => l },
        { key: 'elig', type: 'multi', label: 'India eligibility', options: [['india', 'India named'], ['worldwide', 'Worldwide'], ['apac', 'APAC / Asia']], values: (j) => [j.elig] },
        { key: 'emp', type: 'multi', label: 'Employment type', options: [['fulltime', 'Full-time'], ['eor', 'Full-time via EOR'], ['contractor', 'Contractor']], values: (j) => [j.empKey] },
        { key: 'since', type: 'radio', label: 'Found', options: SINCE_OPTS, def: 'all', values: (j) => sinceValues(j.date), pill: (v) => (v === '0' ? 'Found today' : `Found in last ${v} days`) },
        { key: 'minMatch', param: 'match', type: 'range', label: 'Match score', field: 'match', missingKey: 'unscored', missingLabel: 'Also show jobs without a score', pill: (v) => `Match ${v}%+`, missingPill: 'Plus unscored jobs' },
        { key: 'exp', type: 'multi', label: 'Minimum experience asked', options: ['le3', '4', '5', '6p', 'none'].map((v) => [v, EXP_LABELS[v]]), values: (j) => [j.expBucket], pill: (v, l) => `${l} asked` },
        { key: 'hq', type: 'multi', label: 'Company HQ', options: 'dynamic', collapse: 10, values: (j) => [j.hq], pill: (v) => `HQ ${v}` },
        { key: 'skill', type: 'multi', match: 'all', label: 'Skills', hint: 'jobs must list every one you pick', options: 'dynamic', collapse: 14, values: (j) => j.tags },
        { key: 'domain', type: 'multi', label: 'Industry', options: ['Crypto & Web3', 'Fintech & banking', 'Other industries'].map((v) => [v, v]), values: (j) => j.domains },
        { key: 'listing', type: 'flags', label: 'Listing', flags: [
          { key: 'salary', label: 'Salary disclosed', pill: 'Salary disclosed', test: (j) => j.salaryDisclosed },
          { key: 'hideNight', label: 'Hide night-shift hours', pill: 'No night shift', test: (j) => !j.night },
          { key: 'hideCaveat', label: 'Hide listings with notes to check', pill: 'No flagged', test: (j) => !j.caveat },
        ] },
        { key: 'platform', type: 'multi', label: 'Posted on', options: 'dynamic', values: (j) => [j.platform], pill: (v) => `On ${v}` },
      ],
    },
    manual: {
      key: 'manual',
      label: 'Manual testing',
      noun: 'manual testing job',
      endpoint: '/api/manual',
      storage: 'jm',
      sheetName: 'Manual Jobs',
      runNoun: 'search',
      run: { hour: 11, minute: 17 },
      check: { hour: 11, minute: 50 },
      placeholder: 'Search title, company, city, skill…',
      legend: 'Remote roles open to India, and on-site roles in India. Manual testing is the main duty.',
      emptyText: 'The Manual testing jobs search adds jobs to the “Manual Jobs” sheet after each run.',
      normalize: normalizeManual,
      card: manualCard,
      detail: manualDetail,
      sorts: [
        ['newest', 'Newest found', (a, b) => byDateDesc(a, b) || (b.match ?? -1) - (a.match ?? -1)],
        ['match', 'Best match', (a, b) => (b.match ?? -1) - (a.match ?? -1) || byDateDesc(a, b)],
        ['exp', 'Least experience asked', (a, b) => (a.expMin ?? 99) - (b.expMin ?? 99) || (b.match ?? -1) - (a.match ?? -1) || byDateDesc(a, b)],
        ['company', 'Company A–Z', (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) || byDateDesc(a, b)],
      ],
      groups: (b) => [
        { key: 'list', type: 'radio', label: 'My list', options: LIST_OPTS, def: 'all', values: listValues(b), pill: (v, l) => l },
        { key: 'mode', type: 'multi', label: 'Work mode', options: ['Remote', 'On-site'].map((v) => [v, v]), values: (j) => [j.mode] },
        { key: 'focus', type: 'multi', label: 'Manual focus', options: [['only', 'Manual-only'], ['mixed', 'Manual + some automation']], values: (j) => [j.focus] },
        { key: 'since', type: 'radio', label: 'Found', options: SINCE_OPTS, def: 'all', values: (j) => sinceValues(j.date), pill: (v) => (v === '0' ? 'Found today' : `Found in last ${v} days`) },
        { key: 'minMatch', param: 'match', type: 'range', label: 'Match score', field: 'match', missingKey: 'unscored', missingLabel: 'Also show jobs without a score', pill: (v) => `Match ${v}%+`, missingPill: 'Plus unscored jobs' },
        { key: 'exp', type: 'multi', label: 'Minimum experience asked', options: ['le3', '4', '5', '6p', 'none'].map((v) => [v, EXP_LABELS[v]]), values: (j) => [j.expBucket], pill: (v, l) => `${l} asked` },
        { key: 'place', type: 'multi', label: 'City or region', options: 'dynamic', lead: ['Worldwide', 'India, no city named'], values: (j) => j.places },
        { key: 'skill', type: 'multi', match: 'all', label: 'Skills', hint: 'jobs must list every one you pick', options: 'dynamic', collapse: 14, values: (j) => j.tags },
        { key: 'listing', type: 'flags', label: 'Listing', flags: [
          { key: 'salary', label: 'Salary disclosed', pill: 'Salary disclosed', test: (j) => j.salaryDisclosed },
          { key: 'hideSvc', label: 'Hide IT services firms', pill: 'No IT services', test: (j) => !j.services },
          { key: 'hideCaveat', label: 'Hide listings with notes to check', pill: 'No flagged', test: (j) => !j.caveat },
        ] },
        { key: 'platform', type: 'multi', label: 'Posted on', options: 'dynamic', values: (j) => [j.platform], pill: (v) => `On ${v}` },
      ],
    },
  };

  // Runtime state for each board
  Object.values(BOARDS).forEach((b) => {
    b.groups = b.groups(b);
    b.saved = new Set(store.get(`${b.storage}.saved`, []));
    b.applied = new Set(store.get(`${b.storage}.applied`, []));
    b.jobs = [];
    b.byId = new Map();
    b.newIds = new Set();
    b.shown = PAGE;
    b.showAll = {};
    b.meta = { source: '', fetchedAt: null };
    b.loaded = false;
    b.error = '';
    b.timer = null;
    b.state = defaults(b);
  });

  let active = BOARDS.remote;

  /* ================= Filtering engine ================= */

  function defaults(b) {
    const s = { q: '', sort: b.sorts[0][0] };
    b.groups.forEach((g) => {
      if (g.type === 'radio') s[g.key] = g.def;
      else if (g.type === 'multi') s[g.key] = [];
      else if (g.type === 'range') { s[g.key] = 0; s[g.missingKey] = false; }
      else if (g.type === 'flags') g.flags.forEach((f) => { s[f.key] = false; });
    });
    return s;
  }

  function passes(b, j, s, except) {
    for (const g of b.groups) {
      if (g.key === except) continue;
      if (g.type === 'radio') {
        if (s[g.key] !== g.def && !g.values(j).includes(s[g.key])) return false;
      } else if (g.type === 'multi') {
        const picked = s[g.key];
        if (picked.length) {
          const vals = g.values(j);
          if (g.match === 'all' ? !picked.every((v) => vals.includes(v)) : !picked.some((v) => vals.includes(v))) return false;
        }
      } else if (g.type === 'range') {
        const v = j[g.field];
        if (v == null) { if (s[g.key] > 0 && !s[g.missingKey]) return false; } else if (v < s[g.key]) return false;
      } else if (g.type === 'flags') {
        for (const f of g.flags) if (s[f.key] && !f.test(j)) return false;
      }
    }
    if (except !== 'q' && s.q) {
      const tokens = s.q.toLowerCase().split(/\s+/).filter(Boolean);
      if (!tokens.every((t) => j.hay.includes(t))) return false;
    }
    return true;
  }

  function results(b) {
    const sort = (b.sorts.find(([k]) => k === b.state.sort) || b.sorts[0])[2];
    return b.jobs.filter((j) => passes(b, j, b.state)).sort(sort);
  }

  function countBy(list, fn) {
    const m = new Map();
    list.forEach((j) => [].concat(fn(j)).forEach((v) => m.set(v, (m.get(v) || 0) + 1)));
    return m;
  }

  /* ================= Filter panels ================= */

  function chip(b, g, value, label, rank) {
    const type = g.type === 'radio' ? 'radio' : 'checkbox';
    return `<label class="chip" data-value="${esc(value)}"${rank != null ? ` data-rank="${rank}"` : ''}><input type="${type}" name="${b.key}-${g.key}" value="${esc(value)}" data-group="${g.key}"><span>${esc(label)}</span><span class="chip-count"></span></label>`;
  }

  function groupShell(b, g) {
    const hint = g.hint ? `<span class="hint">${esc(g.hint)}</span>` : '';
    if (g.type === 'radio' || g.type === 'multi') {
      const more = g.collapse ? `<button type="button" class="link-btn" data-more="${g.key}">Show all</button>` : '';
      return `<fieldset class="group"><legend>${esc(g.label)}${hint}</legend><div class="${g.type === 'radio' ? 'seg' : 'chips'}" data-options="${g.key}"></div>${more}</fieldset>`;
    }
    if (g.type === 'range') {
      const out = `${b.key}-${g.key}-out`;
      return `<fieldset class="group"><legend>${esc(g.label)}${hint}</legend>
        <div class="range"><input type="range" min="0" max="100" step="5" value="0" data-range="${g.key}" aria-describedby="${out}"><output id="${out}">Any score</output></div>
        <label class="check"><input type="checkbox" data-missing="${g.key}"> ${esc(g.missingLabel)}</label></fieldset>`;
    }
    return `<fieldset class="group"><legend>${esc(g.label)}${hint}</legend>${g.flags.map((f) => `<label class="check"><input type="checkbox" data-flag="${f.key}"> ${esc(f.label)}</label>`).join('')}</fieldset>`;
  }

  function createPanel(b) {
    const form = document.createElement('form');
    form.className = 'panel';
    form.dataset.board = b.key;
    form.setAttribute('aria-label', `${b.label} filters`);
    form.innerHTML = b.groups.map((g) => groupShell(b, g)).join('') + '<button type="button" class="link-btn clear-all" data-clear>Clear all filters</button>';
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('change', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLInputElement) || t.type === 'range') return;
      const s = b.state;
      if (t.dataset.group) {
        const g = b.groups.find((x) => x.key === t.dataset.group);
        if (g.type === 'radio') s[g.key] = t.value;
        else {
          const set = new Set(s[g.key]);
          if (t.checked) set.add(t.value); else set.delete(t.value);
          s[g.key] = [...set];
        }
      } else if (t.dataset.flag) s[t.dataset.flag] = t.checked;
      else if (t.dataset.missing) s[b.groups.find((x) => x.key === t.dataset.missing).missingKey] = t.checked;
      else return;
      update(b);
    });
    form.addEventListener('input', (e) => {
      const t = e.target;
      if (t instanceof HTMLInputElement && t.dataset.range) { b.state[t.dataset.range] = +t.value; update(b); }
    });
    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-clear]')) return clearFilters(b);
      const more = e.target.closest('[data-more]');
      if (more) { b.showAll[more.dataset.more] = !b.showAll[more.dataset.more]; syncPanel(b, results(b)); }
    });
    b.panel = form;
    $('#panelStore').append(form);
  }

  function buildPanelOptions(b) {
    b.groups.forEach((g) => {
      if (g.type !== 'radio' && g.type !== 'multi') return;
      let opts = g.options;
      if (opts === 'dynamic') {
        const counts = countBy(b.jobs, g.values);
        const lead = (g.lead || []).filter((v) => counts.has(v));
        opts = [...lead, ...[...counts.keys()].filter((v) => !lead.includes(v)).sort((x, y) => counts.get(y) - counts.get(x) || String(x).localeCompare(String(y)))]
          .map((v) => [v, v]);
      }
      // Keep any picked value visible even if no job has it any more.
      const picked = [].concat(b.state[g.key]).filter((v) => v !== g.def && !opts.some(([o]) => o === v));
      opts = [...opts, ...picked.map((v) => [v, v])];
      b.panel.querySelector(`[data-options="${g.key}"]`).innerHTML = opts.map(([v, l], i) => chip(b, g, v, l, g.collapse ? i : null)).join('');
    });
  }

  function syncPanel(b, current) {
    const s = b.state;
    b.groups.forEach((g) => {
      if (g.type === 'radio' || g.type === 'multi') {
        const counts = g.match === 'all' ? countBy(current, g.values) : countBy(b.jobs.filter((j) => passes(b, j, s, g.key)), g.values);
        const inputs = b.panel.querySelectorAll(`input[data-group="${g.key}"]`);
        inputs.forEach((input) => {
          const n = counts.get(input.value) || 0;
          const label = input.closest('.chip');
          label.querySelector('.chip-count').textContent = n;
          label.classList.toggle('is-zero', n === 0);
          input.checked = g.type === 'radio' ? s[g.key] === input.value : s[g.key].includes(input.value);
          if (g.collapse) label.hidden = !b.showAll[g.key] && +label.dataset.rank >= g.collapse && !input.checked;
        });
        if (g.collapse) {
          const btn = b.panel.querySelector(`[data-more="${g.key}"]`);
          btn.hidden = inputs.length <= g.collapse;
          btn.textContent = b.showAll[g.key] ? 'Show fewer' : `Show all ${inputs.length}`;
        }
      } else if (g.type === 'range') {
        const range = b.panel.querySelector(`[data-range="${g.key}"]`);
        range.value = s[g.key];
        range.nextElementSibling.textContent = s[g.key] ? `${s[g.key]}% or more` : 'Any score';
        const miss = b.panel.querySelector(`[data-missing="${g.key}"]`);
        miss.checked = s[g.missingKey];
        miss.disabled = !s[g.key];
      } else if (g.type === 'flags') {
        g.flags.forEach((f) => { b.panel.querySelector(`[data-flag="${f.key}"]`).checked = s[f.key]; });
      }
    });
  }

  function activeFilters(b) {
    const s = b.state;
    const out = [];
    if (s.q) out.push({ key: 'q', label: `“${s.q}”` });
    b.groups.forEach((g) => {
      const optLabel = (v) => (Array.isArray(g.options) ? (g.options.find(([o]) => o === v) || [v, v])[1] : v);
      if (g.type === 'radio' && s[g.key] !== g.def) out.push({ key: g.key, label: (g.pill || ((v, l) => l))(s[g.key], optLabel(s[g.key])) });
      else if (g.type === 'multi') s[g.key].forEach((v) => out.push({ key: g.key, value: v, label: g.pill ? g.pill(v, optLabel(v)) : optLabel(v) }));
      else if (g.type === 'range' && s[g.key]) {
        out.push({ key: g.key, label: g.pill(s[g.key]) });
        if (s[g.missingKey]) out.push({ key: g.missingKey, label: g.missingPill });
      } else if (g.type === 'flags') g.flags.forEach((f) => { if (s[f.key]) out.push({ key: f.key, label: f.pill }); });
    });
    return out;
  }

  function removeFilter(b, key, value) {
    const s = b.state;
    const d = defaults(b);
    if (key === 'q') { s.q = ''; $('#q').value = ''; }
    else if (Array.isArray(s[key])) s[key] = s[key].filter((v) => v !== value);
    else s[key] = d[key];
    update(b);
  }

  function clearFilters(b) {
    const sort = b.state.sort;
    b.state = defaults(b);
    b.state.sort = sort;
    if (b === active) $('#q').value = '';
    update(b);
  }

  /* ================= URL ================= */

  function readUrl() {
    const p = new URLSearchParams(location.search);
    const b = BOARDS[p.get('tab')] || BOARDS.remote;
    const s = defaults(b);
    if (p.has('q')) s.q = p.get('q');
    if (b.sorts.some(([k]) => k === p.get('sort'))) s.sort = p.get('sort');
    b.groups.forEach((g) => {
      const name = g.param || g.key;
      if (g.type === 'radio' && g.options.some(([v]) => v === p.get(name))) s[g.key] = p.get(name);
      else if (g.type === 'multi' && p.get(name)) s[g.key] = p.get(name).split('|').filter(Boolean);
      else if (g.type === 'range') {
        if (p.has(name)) s[g.key] = Math.min(100, Math.max(0, parseInt(p.get(name), 10) || 0));
        if (p.get(g.missingKey) === '1') s[g.missingKey] = true;
      } else if (g.type === 'flags') g.flags.forEach((f) => { if (p.get(f.key) === '1') s[f.key] = true; });
    });
    b.state = s;
    return b;
  }

  function writeUrl() {
    const b = active;
    const s = b.state;
    const p = new URLSearchParams();
    if (b.key !== 'remote') p.set('tab', b.key);
    if (s.q) p.set('q', s.q);
    if (s.sort !== b.sorts[0][0]) p.set('sort', s.sort);
    b.groups.forEach((g) => {
      const name = g.param || g.key;
      if (g.type === 'radio' && s[g.key] !== g.def) p.set(name, s[g.key]);
      else if (g.type === 'multi' && s[g.key].length) p.set(name, s[g.key].join('|'));
      else if (g.type === 'range') { if (s[g.key]) p.set(name, s[g.key]); if (s[g.missingKey]) p.set(g.missingKey, '1'); }
      else if (g.type === 'flags') g.flags.forEach((f) => { if (s[f.key]) p.set(f.key, '1'); });
    });
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }

  /* ================= Cards & details (shared parts) ================= */

  function stampHtml(tone, big, small, numClass = 'stamp-num') {
    return `<div class="stamp-wrap"><div class="stamp tone-${tone}"><div class="stamp-face"><span class="${numClass}">${big}</span><span class="stamp-label">${esc(small)}</span></div></div></div>`;
  }
  function postmarkHtml(date) {
    if (!date) return '';
    return `<div class="postmark" aria-hidden="true"><span class="pm-day">${date.getDate()} ${MONTHS[date.getMonth()].toUpperCase()}</span><span class="pm-year">${date.getFullYear()}</span></div>`;
  }
  function salaryLine(j) {
    if (j.salaryDisclosed || j.salaryEstimate) {
      const short = j.salary.length > 60 ? `${j.salary.slice(0, 58)}…` : j.salary;
      return `<span class="place">${esc(short)}</span>`;
    }
    return '<span class="muted">Salary not disclosed</span>';
  }
  const companyHtml = (b, j, full) => `<div class="company"><span class="mono" style="--h:${j.hue}" aria-hidden="true">${esc(j.name.charAt(0).toUpperCase())}</span><span class="company-name">${esc(j.name)}</span>${b.newIds.has(j.id) ? '<span class="new">New</span>' : ''}</div>${full && j.note ? `<p class="company-note">${esc(j.note)}</p>` : ''}`;

  function cardShell(b, j, i, { stamp, facts, extra, via }) {
    const isApplied = b.applied.has(j.id);
    const isSaved = b.saved.has(j.id);
    return `<article class="card card-${b.key}${isApplied ? ' is-applied' : ''}${i >= 9 ? ' defer' : ''}" data-id="${esc(j.id)}">
      <div class="card-top">
        <div class="who">
          ${companyHtml(b, j, false)}
          <h2 class="title"><button type="button" class="title-btn" data-open>${esc(j.title)}</button></h2>
        </div>
        <div class="stamp-col">${stamp}${postmarkHtml(j.date)}</div>
      </div>
      <ul class="facts">${facts}</ul>
      ${extra}
      <footer class="card-foot">
        <span class="via">${esc(via)}</span>
        <div class="actions">
          <button type="button" class="icon-btn" data-save aria-pressed="${isSaved}" aria-label="Save" title="${isSaved ? 'Saved' : 'Save'}">${ICON.save}</button>
          <button type="button" class="icon-btn" data-applied aria-pressed="${isApplied}" aria-label="Mark as applied" title="${isApplied ? 'Applied' : 'Mark as applied'}">${ICON.check}</button>
          ${j.link ? `<a class="btn small" href="${esc(j.link)}" target="_blank" rel="noopener noreferrer">Apply${ICON.ext}<span class="visually-hidden"> (opens in a new tab)</span></a>` : ''}
        </div>
      </footer>
      ${isApplied ? '<span class="rubber" aria-hidden="true">Applied</span>' : ''}
    </article>`;
  }

  const detailRow = (k, v) => `<div><dt>${esc(k)}</dt><dd>${esc(v || '—')}</dd></div>`;

  function detailShell(b, j, { stamp, message, address }) {
    const isSaved = b.saved.has(j.id);
    const isApplied = b.applied.has(j.id);
    return `
      <button type="button" class="icon-btn detail-close" data-close aria-label="Close">${ICON.x}</button>
      <header class="detail-head">
        <div>
          ${companyHtml(b, j, true)}
          <h2 id="dTitle">${esc(j.title)}</h2>
        </div>
        <div class="stamp-col">${stamp}${postmarkHtml(j.date)}</div>
      </header>
      <div class="back">
        <section class="message">${message}</section>
        <section class="address"><dl>${address}</dl></section>
      </div>
      <footer class="detail-actions">
        <button type="button" class="btn ghost" data-save aria-pressed="${isSaved}">${ICON.save}${isSaved ? 'Saved' : 'Save'}</button>
        <button type="button" class="btn ghost" data-applied aria-pressed="${isApplied}">${ICON.check}${isApplied ? 'Applied' : 'Mark as applied'}</button>
        ${j.link ? `<a class="btn" href="${esc(j.link)}" target="_blank" rel="noopener noreferrer">Apply on ${esc(j.platform)}${ICON.ext}<span class="visually-hidden"> (opens in a new tab)</span></a>` : ''}
      </footer>`;
  }

  /* ================= Rendering ================= */

  const grid = $('#grid');

  function render() {
    const b = active;
    const list = results(b);
    const total = b.jobs.length;
    const filters = activeFilters(b);

    if (b.panel) syncPanel(b, list);

    grid.innerHTML = list.slice(0, b.shown).map((j, i) => b.card(b, j, i)).join('');
    $('#more').hidden = list.length <= b.shown;
    $('#more').textContent = `Show ${Math.max(0, Math.min(PAGE, list.length - b.shown))} more`;

    const empty = $('#empty');
    if (b.loaded && total === 0) {
      empty.hidden = false;
      $('#emptyTitle').textContent = 'No jobs in this sheet yet.';
      $('#emptyText').textContent = b.emptyText;
      $('#emptyClear').hidden = true;
    } else {
      empty.hidden = list.length > 0 || total === 0;
      $('#emptyTitle').textContent = 'No jobs match these filters.';
      $('#emptyText').textContent = 'Loosen a filter or clear them all to see every card again.';
      $('#emptyClear').hidden = false;
    }

    const newCount = b.jobs.filter((j) => b.newIds.has(j.id)).length;
    let countHtml = '';
    if (!b.loaded) countHtml = b.error ? '' : 'Loading jobs…';
    else if (total) {
      const lead = filters.length ? `Showing <strong>${list.length}</strong> of ${total} jobs.` : `All <strong>${total}</strong> jobs.`;
      countHtml = lead + (newCount ? ` ${newCount} new since your last visit, tagged New.` : '') + (list.length ? ` ${esc(b.legend)}` : '');
    }
    $('#count').innerHTML = countHtml;

    $('#active').innerHTML = filters.map((f) =>
      `<button type="button" class="pill" data-key="${esc(f.key)}" data-value="${esc(f.value ?? '')}" aria-label="Remove filter ${esc(f.label)}">${esc(f.label)}${ICON.x}</button>`).join('')
      + (filters.length > 1 ? '<button type="button" class="pill clear" data-key="all">Clear all</button>' : '');

    const badge = $('#filterCount');
    const nonSearch = filters.filter((f) => f.key !== 'q').length;
    badge.hidden = !nonSearch;
    badge.textContent = nonSearch;
    $('#sheetDone').textContent = `Show ${list.length} job${list.length === 1 ? '' : 's'}`;
    renderTabs();
  }

  function renderTabs() {
    Object.values(BOARDS).forEach((b) => {
      $(`[data-count="${b.key}"]`).textContent = b.loaded ? b.jobs.length : '';
      const n = b.jobs.filter((j) => b.newIds.has(j.id)).length;
      const tag = $(`[data-new="${b.key}"]`);
      tag.hidden = !n;
      tag.textContent = `${n} new`;
    });
  }

  function update(b) {
    b.shown = PAGE;
    if (b === active) { writeUrl(); render(); }
  }

  $('#active').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-key]');
    if (!btn) return;
    if (btn.dataset.key === 'all') clearFilters(active);
    else removeFilter(active, btn.dataset.key, btn.dataset.value);
  });

  $('#more').addEventListener('click', () => {
    const firstNew = grid.children.length;
    active.shown += PAGE;
    render();
    grid.children[firstNew]?.querySelector('.title-btn')?.focus({ preventScroll: true });
  });
  $('#emptyClear').addEventListener('click', () => clearFilters(active));
  $('#sheetClear').addEventListener('click', () => clearFilters(active));

  function toggleMark(b, kind, id) {
    const set = kind === 'save' ? b.saved : b.applied;
    if (set.has(id)) set.delete(id); else set.add(id);
    store.set(`${b.storage}.saved`, [...b.saved]);
    store.set(`${b.storage}.applied`, [...b.applied]);
  }

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const id = card.dataset.id;
    if (e.target.closest('[data-open]')) return openDetail(active, id);
    const kind = e.target.closest('[data-save]') ? 'save' : e.target.closest('[data-applied]') ? 'applied' : null;
    if (!kind) return;
    toggleMark(active, kind, id);
    render();
    const again = [...grid.querySelectorAll('.card')].find((c) => c.dataset.id === id);
    again?.querySelector(kind === 'save' ? '[data-save]' : '[data-applied]')?.focus();
  });

  /* ================= Detail dialog ================= */

  const detail = $('#detail');
  let detailRef = null;

  function openDetail(b, id) {
    const j = b.byId.get(id);
    if (!j) return;
    detailRef = { b, id };
    $('#detailBody').innerHTML = b.detail(b, j);
    if (!detail.open) detail.showModal();
    $('#detailBody .detail-close').focus();
  }

  detail.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) return detail.close();
    const kind = e.target.closest('[data-save]') ? 'save' : e.target.closest('[data-applied]') ? 'applied' : null;
    if (!kind || !detailRef) return;
    const { b, id } = detailRef;
    toggleMark(b, kind, id);
    $('#detailBody').innerHTML = b.detail(b, b.byId.get(id));
    $(`#detailBody [data-${kind}]`)?.focus();
    render();
  });
  detail.addEventListener('close', () => {
    const card = detailRef && [...grid.querySelectorAll('.card')].find((c) => c.dataset.id === detailRef.id);
    card?.querySelector('.title-btn')?.focus({ preventScroll: true });
  });

  /* ================= Filter placement (sidebar or sheet) ================= */

  const sheet = $('#filterSheet');
  const wide = matchMedia('(min-width: 960px)');
  function placePanels() {
    Object.values(BOARDS).forEach((b) => { if (b !== active && b.panel) $('#panelStore').append(b.panel); });
    if (active.panel) (wide.matches ? $('#sidebar') : $('#sheetBody')).append(active.panel);
    if (wide.matches && sheet.open) sheet.close();
  }
  wide.addEventListener('change', placePanels);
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

  /* ================= Search, sort, tabs ================= */

  let qTimer;
  $('#q').addEventListener('input', (e) => {
    clearTimeout(qTimer);
    const b = active;
    qTimer = setTimeout(() => { b.state.q = e.target.value.trim(); update(b); }, 140);
  });
  $('#sort').addEventListener('change', (e) => { active.state.sort = e.target.value; update(active); });

  const tabs = [...document.querySelectorAll('[role="tab"]')];

  function setActive(b, { focus = false } = {}) {
    active = b;
    tabs.forEach((t) => {
      const on = t.dataset.board === b.key;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    $('#main').setAttribute('aria-labelledby', `tab-${b.key}`);
    $('#sort').innerHTML = b.sorts.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');
    $('#sort').value = b.state.sort;
    $('#q').value = b.state.q;
    $('#q').placeholder = b.placeholder;
    placePanels();
    const bar = $('.toolbar-wrap');
    if (window.scrollY > bar.offsetTop) window.scrollTo({ top: bar.offsetTop });
    writeUrl();
    render();
    describeSync();
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { if (active.key !== t.dataset.board) setActive(BOARDS[t.dataset.board]); });
    t.addEventListener('keydown', (e) => {
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next == null) return;
      e.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      setActive(BOARDS[target.dataset.board], { focus: true });
    });
  });

  /* ================= Loading & daily re-check ================= */

  // The next time (after `from`) that a given IST clock time comes round.
  function nextIst({ hour, minute }, from = new Date()) {
    const ist = new Date(from.getTime() + IST_OFFSET_MIN * 60000);
    const target = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), hour, minute) - IST_OFFSET_MIN * 60000;
    return new Date(target > from.getTime() ? target : target + 86400000);
  }
  const clock = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  function friendlyTime(d) {
    if (!d) return '';
    const day = new Date(d); day.setHours(0, 0, 0, 0);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diff = Math.round((day - today) / 86400000);
    if (diff === 0) return `today ${clock(d)}`;
    if (diff === -1) return `yesterday ${clock(d)}`;
    if (diff === 1) return `tomorrow ${clock(d)}`;
    return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${clock(d)}`;
  }

  function setSync(kind, text) {
    $('#sync').dataset.state = kind;
    $('#syncText').textContent = text;
  }

  function describeSync() {
    const b = active;
    if (!b.loaded) {
      if (b.error) setSync('stale', `Couldn’t reach your “${b.sheetName}” sheet, and this device has no saved copy yet. Try Check now in a minute.`);
      else setSync('', `Reading your “${b.sheetName}” sheet…`);
      return;
    }
    if (b.meta.source === 'live') {
      const next = nextIst(b.check);
      setSync('live', `Read from your “${b.sheetName}” sheet ${friendlyTime(b.meta.fetchedAt)}. Next check ${friendlyTime(next)}, after the ${clock(nextIst(b.run, new Date(next.getTime() - 86400000)))} ${b.runNoun}.`);
    } else {
      setSync('stale', `Couldn’t reach your “${b.sheetName}” sheet, so this is the copy saved ${friendlyTime(b.meta.fetchedAt)}. Use Check now to try again.`);
    }
  }

  let toastTimer;
  let toastTarget = null;
  function toast(text, target) {
    toastTarget = target || null;
    $('#toastText').textContent = text;
    $('#toastShow').hidden = !target;
    $('#toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('#toast').hidden = true; }, target ? 15000 : 5000);
  }
  $('#toastClose').addEventListener('click', () => { $('#toast').hidden = true; });
  $('#toastShow').addEventListener('click', () => {
    $('#toast').hidden = true;
    const b = toastTarget;
    if (!b) return;
    b.state.sort = b.sorts[0][0];
    if (b !== active) setActive(b); else update(b);
    $('#sort').value = b.state.sort;
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  // Returns how many jobs are new compared with what this page already showed.
  function applyData(b, data) {
    const firstLoad = !b.loaded;
    const previous = new Set(b.jobs.map((j) => j.id));
    const next = b.normalize(data.header || [], data.rows || []);

    let seen = store.get(`${b.storage}.seen`, null);
    if (firstLoad) b.newIds = seen ? new Set(next.filter((j) => !seen.includes(j.id)).map((j) => j.id)) : new Set();
    const arrived = firstLoad ? [] : next.filter((j) => !previous.has(j.id));
    arrived.forEach((j) => b.newIds.add(j.id));
    seen = [...new Set([...(seen || []), ...next.map((j) => j.id)])];
    store.set(`${b.storage}.seen`, seen);

    b.jobs = next;
    b.byId = new Map(next.map((j) => [j.id, j]));
    b.meta = { source: data.source, fetchedAt: data.fetchedAt ? new Date(data.fetchedAt) : null };
    b.loaded = true;
    b.error = '';
    if (!b.panel) createPanel(b);
    buildPanelOptions(b);
    if (b === active) { placePanels(); render(); describeSync(); } else renderTabs();
    return arrived.length;
  }

  async function fetchJson(url) {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    if (!Array.isArray(data.rows)) throw new Error('Unexpected response');
    return data;
  }

  // The last good read is kept on this device as an offline fallback.
  async function loadBoard(b) {
    let arrived = 0;
    try {
      const data = await fetchJson(b.endpoint);
      store.set(`${b.storage}.cache`, data);
      arrived = applyData(b, data);
    } catch {
      const cached = store.get(`${b.storage}.cache`, null);
      if (cached && !b.loaded) applyData(b, { ...cached, source: 'stale' });
      else if (b.loaded) b.meta = { ...b.meta, source: 'stale' };
      else b.error = 'unreachable';
      if (b === active) { render(); describeSync(); }
    }
    scheduleCheck(b);
    return arrived;
  }

  const plural = (n, word) => `${n} new ${word}${n === 1 ? '' : 's'}`;
  // "a", "a and b", "a, b and c"
  const joinList = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

  async function autoCheck(b) {
    const n = await loadBoard(b);
    if (n) toast(`${plural(n, b.noun)} added to your “${b.sheetName}” sheet`, b);
  }

  function scheduleCheck(b) {
    clearTimeout(b.timer);
    const delay = Math.max(30000, nextIst(b.check).getTime() - Date.now());
    b.timer = setTimeout(() => autoCheck(b), Math.min(delay, 2147483000));
  }

  // Phones pause timers in background tabs; catch up when the page is shown again.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    Object.values(BOARDS).forEach((b) => {
      if (b.meta.fetchedAt && Date.now() > nextIst(b.check, b.meta.fetchedAt).getTime()) autoCheck(b);
    });
  });

  $('#checkNow').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Checking…';
    const boards = Object.values(BOARDS);
    const counts = await Promise.all(boards.map((b) => loadBoard(b)));
    btn.disabled = false;
    btn.textContent = 'Check now';
    const parts = boards.map((b, i) => (counts[i] ? plural(counts[i], b.noun) : '')).filter(Boolean);
    if (!parts.length) {
      const failed = boards.filter((b) => b.meta.source === 'stale' || b.error);
      toast(failed.length ? `Couldn’t reach ${joinList(failed.map((b) => `“${b.sheetName}”`))}. Showing the saved copy.` : 'Up to date. No new jobs since the last check.');
    } else {
      const target = counts[boards.indexOf(active)] ? active : boards[counts.findIndex((n) => n)];
      toast(`${joinList(parts)} added`, target);
    }
  });

  /* ================= Start ================= */

  active = readUrl();
  setActive(active);
  Object.values(BOARDS).forEach((b) => loadBoard(b));
})();
