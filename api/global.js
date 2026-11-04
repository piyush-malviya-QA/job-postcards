// Global remote tab: the "Global Remote" tab of the tracker spreadsheet, written by
// "Global remote QA jobs (open to India-based)".
import { makeSheetHandler } from '../lib/sheet.js';

export default makeSheetHandler({
  sheetId: process.env.SHEET_ID || '1vlifNIVexenue_LmzuoVELbafDfsKRxSj9P4cJ8NmeY',
  gid: process.env.GLOBAL_SHEET_GID || '1114042575',
});
