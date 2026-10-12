// Visa sponsorship tab: the "visa jobs" sheet written by
// "Daily visa-sponsorship QA job scan (evidence-only)".
import { makeSheetHandler } from '../lib/sheet.js';

export default makeSheetHandler({
  sheetId: process.env.VISA_SHEET_ID || '1piiCeZD7MdQMB-rxxJRkU6Alk0DFTl3f5LFL-xrsSQo',
  gid: process.env.VISA_SHEET_GID || '0',
});
