# Job Postcards

A password-protected web app that shows the jobs your two scheduled searches find,
one postcard per job, with search, filters, sorting and Saved / Applied lists.

| Tab | Google Sheet | Written by |
| --- | --- | --- |
| Remote jobs | "remote jobs" | Job Search Orchestrator (cloud), daily 8:58 AM IST |
| Visa sponsorship | "visa jobs" | Daily visa-sponsorship QA job scan, daily 8:00 AM IST |

## When the data updates

- Every time you open or reload the app, it reads both sheets as they are right now.
- While the app stays open, it re-checks each sheet once a day after its schedule runs:
  the visa sheet at 8:45 AM IST and the remote sheet at 9:25 AM IST. New jobs get a
  **New** tag and a notice.
- **Check now** re-reads both sheets immediately, for manual runs.
- If a sheet can't be reached, the app shows the last copy saved on that device.

Vercel never caches responses for signed-in requests, so there is no stale server copy
to wait out.

## What's in the folder

| Path | What it does |
| --- | --- |
| `public/` | The page: `index.html`, `styles.css`, `app.js` |
| `api/jobs.js` | Serves the "remote jobs" sheet as JSON |
| `api/visa.js` | Serves the "visa jobs" sheet as JSON |
| `lib/sheet.js` | Reads a sheet tab as CSV; shared by both endpoints |
| `middleware.js` | Runs on Vercel before every request and asks for the login |
| `lib/basic-auth.js` | The login check, shared by the middleware and the endpoints |
| `vercel.json`, `package.json` | Vercel settings and the one dependency |

## The login

The site uses standard HTTP Basic Auth: the browser shows its own sign-in box. The
username and password are **not** in any file. They come from two Vercel environment
variables:

- `BASIC_AUTH_USER`
- `BASIC_AUTH_PASSWORD`

Every page, file and both data endpoints require them, and the endpoints check the login
a second time on their own. If the variables are missing, the site stays locked.

## Deploying changes

If the Vercel project is connected to the GitHub repo, pushing to `main` deploys it:

```bash
git add -A
git commit -m "Describe the change"
git push
```

If it isn't connected, deploy from this folder with `npx vercel --prod` instead.

To change the password, update `BASIC_AUTH_PASSWORD` in Vercel (Project → Settings →
Environment Variables), then redeploy (Deployments → ⋯ → Redeploy). A deployment only
picks up variables that existed when it was built. Browsers remember Basic Auth until
they are closed.

## Optional settings

| Variable | Default |
| --- | --- |
| `SHEET_ID`, `SHEET_GID` | the "remote jobs" sheet, first tab |
| `VISA_SHEET_ID`, `VISA_SHEET_GID` | the "visa jobs" sheet, first tab |

The re-check times live in `public/app.js` (`run` and `check` in each board's settings);
change them if a schedule's run time changes.

## Requirements on the Google Sheets

Both sheets must stay shared as "Anyone with the link" (Viewer is enough). The app reads
them on the server, so their links are never shown to visitors.

The app reads columns by their header names. The remote sheet's optional "Work Mode"
column is used when present; otherwise the work mode is read from the location.
