// Remote jobs tab: the "remote jobs" tracker written by "Job Search Orchestrator (cloud)".
import { makeSheetHandler } from '../lib/sheet.js';

export default makeSheetHandler({
  sheetId: process.env.SHEET_ID || '1vlifNIVexenue_LmzuoVELbafDfsKRxSj9P4cJ8NmeY',
  gid: process.env.SHEET_GID || '0',
});
