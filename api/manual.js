// Manual testing tab: the "Manual Jobs" tab of the tracker spreadsheet, written by
// "Manual testing jobs (remote + on-site India)".
import { makeSheetHandler } from '../lib/sheet.js';

export default makeSheetHandler({
  sheetId: process.env.SHEET_ID || '1vlifNIVexenue_LmzuoVELbafDfsKRxSj9P4cJ8NmeY',
  gid: process.env.MANUAL_SHEET_GID || '1989846025',
});
