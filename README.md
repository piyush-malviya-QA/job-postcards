# Job Postcards

A password-protected web app that shows the jobs your scheduled searches find,
one postcard per job, with search, filters, sorting and Saved / Applied lists.

| Tab | Google Sheet tab | Written by |
| --- | --- | --- |
| Remote jobs | "remote jobs" (Sheet1) | Job Search Orchestrator (cloud), weekdays 8:58 AM IST |
| Global remote | tracker, "Global Remote" | Global remote QA jobs (open to India-based), weekdays 9:41 AM IST |
| Manual testing | tracker, "Manual Jobs" | Manual testing jobs (remote + on-site India), weekdays 11:17 AM IST |
| Visa sponsorship | "visa jobs" | Daily visa-sponsorship QA job scan, daily 8:00 AM IST |

The Remote jobs, Global remote and Manual testing tabs are three tabs of the same
tracker spreadsheet. Visa sponsorship is its own spreadsheet. The tracker's
"Company Reviews" tab is not shown.

## When the data updates

- Every time you open or reload the app, it reads all four sheets as they are right now.
- While the app stays open, it re-checks each sheet once a day after its schedule runs:
  visa 8:45 AM, remote 9:25 AM, global remote 10:15 AM and manual testing 11:50 AM IST.
  New jobs get a **New** tag and a notice.
- **Check now** re-reads every sheet immediately, for manual runs.
- If a sheet can't be reached, the app shows the last copy saved on that device.

Vercel never caches responses for signed-in requests, so there is no stale server copy
to wait out.

## What's in the folder

| Path | What it does |
| --- | --- |
| `public/` | The page: `index.html`, `styles.css`, `app.js` |
| `api/jobs.js` | Serves the "remote jobs" sheet as JSON |
| `api/global.js` | Serves the tracker's "Global Remote" tab as JSON |
| `api/manual.js` | Serves the tracker's "Manual Jobs" tab as JSON |
| `api/visa.js` | Serves the "visa jobs" sheet as JSON |
| `lib/sheet.js` | Reads a sheet tab as CSV; shared by every endpoint |
| `middleware.js` | Runs on Vercel before every request and asks for the login |
| `lib/basic-auth.js` | The login check, shared by the middleware and the endpoints |
| `vercel.json`, `package.json` | Vercel settings and the one dependency |

## The login

The site uses standard HTTP Basic Auth: the browser shows its own sign-in box. The
username and password are **not** in any file. They come from two Vercel environment
variables:

- `BASIC_AUTH_USER`
- `BASIC_AUTH_PASSWORD`

Every page, file and all data endpoints require them, and the endpoints check the login
a second time on their own. If the variables are missing, the site stays locked.

## Deploying changes

The project is connected to GitHub, so pushing to `main` deploys it:

```bash
git add -A
git commit -m "Describe the change"
git push
```

To change the password, update `BASIC_AUTH_PASSWORD` in Vercel (Project → Settings →
Environment Variables), then redeploy (Deployments → ⋯ → Redeploy). A deployment only
picks up variables that existed when it was built. Browsers remember Basic Auth until
they are closed.

## Optional settings

| Variable | Default |
| --- | --- |
| `SHEET_ID`, `SHEET_GID` | the tracker spreadsheet, first tab ("remote jobs") |
| `GLOBAL_SHEET_GID` | the tracker's "Global Remote" tab (1114042575) |
| `MANUAL_SHEET_GID` | the tracker's "Manual Jobs" tab (1989846025) |
| `VISA_SHEET_ID`, `VISA_SHEET_GID` | the "visa jobs" sheet, first tab |

`SHEET_ID` also applies to the Global remote and Manual testing tabs, since they live in
the same spreadsheet. The re-check times live in `public/app.js` (`run` and `check` in
each board's settings); change them if a schedule's run time changes. If a tab is ever
deleted and recreated, its gid changes: copy the new one from the sheet's URL
(`#gid=…`) into the matching variable, or into `api/global.js` / `api/manual.js`.

## Requirements on the Google Sheets

Both spreadsheets must stay shared as "Anyone with the link" (Viewer is enough).
