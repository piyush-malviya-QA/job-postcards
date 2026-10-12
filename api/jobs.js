// Reads the job tracker Google Sheet and returns its rows as JSON.
// Login is enforced by middleware.js; this handler checks it again as a second lock.
import { verifyAuthorization, denialFor, failureDelay } from '../lib/basic-auth.js';

// The sheet is read server-side so its (editable) link is never exposed to visitors.
//
// Refresh rhythm: the "Job Search Orchestrator (cloud)" schedule runs daily at 8:58 AM IST
// and finishes in a few minutes. The CDN keeps one copy of the sheet until 9:25 AM IST each
// day, so the sheet is read once a day, shortly after the run. `?fresh=1` (the app's
// "Check now" button) bypasses that copy for manual runs.
const SHEET_ID = process.env.SHEET_ID || '1vlifNIVexenue_LmzuoVELbafDfsKRxSj9P4cJ8NmeY';
const SHEET_GID = process.env.SHEET_GID || '0';
const REFRESH_IST = { hour: 9, minute: 25 };
const IST_OFFSET_MIN = 330;

function nextRefresh(now = new Date()) {
  // Today's 9:25 AM IST expressed in UTC, rolled to tomorrow if already past.
  const ist = new Date(now.getTime() + IST_OFFSET_MIN * 60000);
  const target = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(),
    REFRESH_IST.hour, REFRESH_IST.minute) - IST_OFFSET_MIN * 60000;
  return new Date(target > now.getTime() ? target : target + 86400000);
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

async function readSheet() {
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${SHEET_GID}`;
  const r = await fetch(url, { redirect: 'follow', cache: 'no-store' });
  const type = r.headers.get('content-type') || '';
  const text = await r.text();
  if (!r.ok) throw new Error(`Sheet responded with HTTP ${r.status}`);
  if (/text\/html/i.test(type) || /^\s*<(!doctype|html)/i.test(text)) {
    throw new Error('Sheet returned a sign-in page; it may no longer be shared by link');
  }
  const table = parseCSV(text.replace(/^\uFEFF/, ''));
  const header = (table.shift() || []).map((h) => h.trim());
  const rows = table
    .filter((cells) => cells.some((c) => c.trim() !== ''))
    .map((cells) => header.map((_, i) => (cells[i] || '').trim()));
  return { header, rows };
}

export default async function handler(req, res) {
  const auth = verifyAuthorization(req.headers.authorization);
  if (auth !== 'ok') {
    if (auth === 'invalid') await failureDelay();
    const denial = denialFor(auth);
    Object.entries(denial.headers).forEach(([k, v]) => res.setHeader(k, v));
    res.status(denial.status).send(denial.body);
    return;
  }
  const fresh = /(^|[?&])fresh=1(&|$)/.test(req.url || '');
  try {
    const { header, rows } = await readSheet();
    const now = new Date();
    const next = nextRefresh(now);
    const ttl = Math.max(60, Math.round((next.getTime() - now.getTime()) / 1000));
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    // Browsers never store the data; Vercel's CDN keeps one copy until the next 9:25 AM IST
    // check (the middleware still runs before that cache, so the copy stays behind the login).
    res.setHeader('Cache-Control', 'private, no-store');
    if (!fresh) res.setHeader('Vercel-CDN-Cache-Control', `max-age=${ttl}`);
    res.status(200).send(JSON.stringify({
      source: 'live',
      fetchedAt: now.toISOString(),
      nextRefresh: next.toISOString(),
      header,
      rows,
    }));
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: String((err && err.message) || err) });
  }
}

export { parseCSV, nextRefresh };
