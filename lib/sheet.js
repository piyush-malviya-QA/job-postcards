// Shared server code: read a Google Sheet tab as CSV and serve its rows as JSON,
// behind the same login check the middleware applies.
import { verifyAuthorization, denialFor, failureDelay } from './basic-auth.js';

export function parseCSV(text) {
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

export async function readSheet(sheetId, gid) {
  const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/export?format=csv&gid=${encodeURIComponent(gid)}`;
  const r = await fetch(url, { redirect: 'follow', cache: 'no-store' });
  const type = r.headers.get('content-type') || '';
  const text = await r.text();
  if (!r.ok) throw new Error(`Sheet responded with HTTP ${r.status}`);
  if (/text\/html/i.test(type) || /^\s*<(!doctype|html)/i.test(text)) {
    throw new Error('Sheet returned a sign-in page; it may no longer be shared by link');
  }
  const table = parseCSV(text.replace(/^﻿/, ''));
  const header = (table.shift() || []).map((h) => h.trim());
  const rows = table
    .filter((cells) => cells.some((c) => c.trim() !== ''))
    .map((cells) => header.map((_, i) => (cells[i] || '').trim()));
  return { header, rows };
}

/**
 * Builds a Vercel function that serves one sheet tab.
 * The sheet is read on every request: requests carry a login, and Vercel's CDN never
 * caches those, so each visit sees the sheet as it is right now.
 */
export function makeSheetHandler({ sheetId, gid = '0' }) {
  return async function handler(req, res) {
    // Second lock: middleware.js already checked the login before this runs.
    const auth = verifyAuthorization(req.headers.authorization);
    if (auth !== 'ok') {
      if (auth === 'invalid') await failureDelay();
      const denial = denialFor(auth);
      Object.entries(denial.headers).forEach(([k, v]) => res.setHeader(k, v));
      res.status(denial.status).send(denial.body);
      return;
    }
    try {
      const { header, rows } = await readSheet(sheetId, gid);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'private, no-store');
      res.status(200).send(JSON.stringify({ source: 'live', fetchedAt: new Date().toISOString(), header, rows }));
    } catch (err) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(502).json({ error: String((err && err.message) || err) });
    }
  };
}
