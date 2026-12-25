# Job Postcards

Job Postcards is a private web app that shows the jobs my scheduled searches find. Each job is one card. You can search, filter, sort and keep Saved and Applied lists

Live site is https://job-postcards.vercel.app and it needs a login

## How it works

1. Scheduled job searches write new jobs to Google Sheets
2. The app reads the sheets each time you open it
3. The page shows every row as a card

| Tab in the app | Google Sheet tab | Written by | Runs at (IST) | App checks again at (IST) |
| --- | --- | --- | --- | --- |
| Remote jobs | Tracker, "remote jobs" (first tab) | Job Search Orchestrator (cloud) | 8:58 AM on weekdays | 9:25 AM |
| Global remote | Tracker, "Global Remote" | Global remote QA jobs (open to India-based) | 9:41 AM on weekdays | 10:15 AM |
| Manual testing | Tracker, "Manual Jobs" | Manual testing jobs (remote + on-site India) | 11:17 AM on weekdays | 11:50 AM |
| Visa sponsorship | "visa jobs" (separate sheet) | Daily visa-sponsorship QA job scan | 8:00 AM every day | 8:45 AM |

The tracker also has a "Company Reviews" tab. The app does not show it

## When jobs update

1. Opening or reloading the app reads all 4 tabs again
2. If the app stays open, it checks each tab once a day at the time in the table
3. New jobs get a **New** tag and a notice
4. **Check now** reads every tab right away
5. If a sheet can't be reached, the app shows the last copy saved on that device

## Tech stack

Plain HTML, CSS and JavaScript with Vercel Functions. There is no build step. The only package is `@vercel/functions`

## Run it on your computer

You need Node.js 20 or newer and the [Vercel CLI](https://vercel.com/docs/cli)

```bash
git clone https://github.com/piyush-malviya-QA/job-postcards.git
cd job-postcards
npm ci
```

Make a `.env.local` file with your own login. Git ignores this file

```
BASIC_AUTH_USER=your-username
BASIC_AUTH_PASSWORD=your-password
```

Then start it

```bash
vercel dev
```

## Settings

Add these in Vercel under Project > Settings > Environment Variables

| Variable | Needed | What it does |
| --- | --- | --- |
| `BASIC_AUTH_USER` | Yes | Username |
| `BASIC_AUTH_PASSWORD` | Yes | Password |
| `SHEET_ID` | No | Tracker sheet. Used by the Remote, Global remote and Manual tabs |
| `SHEET_GID` | No | "remote jobs" tab. The default is `0` |
| `GLOBAL_SHEET_GID` | No | "Global Remote" tab. The default is `1114042575` |
| `MANUAL_SHEET_GID` | No | "Manual Jobs" tab. The default is `1989846025` |
| `VISA_SHEET_ID` and `VISA_SHEET_GID` | No | "visa jobs" sheet and its tab |

If you delete a sheet tab and make it again, its `gid` changes. Copy the new one from the sheet URL after `#gid=` and update the variable

The run and check times are in `public/app.js` under `run` and `check`. Change them if a search moves to a new time

## Login and privacy

1. The site uses HTTP Basic Auth so the browser shows its own login box
2. `middleware.js` checks the login on every request and each data endpoint checks it again
3. If the login variables are missing, the site stays locked
4. The username and password are never in the code

> Both Google Sheets must be shared as "Anyone with the link" with Viewer access. The login protects this app but not the sheets. Anyone who has a sheet link can read that sheet

## Deploy

Vercel deploys every push to `main`

To change the password, update `BASIC_AUTH_PASSWORD` in Vercel and redeploy. Browsers remember the old login until you close them

## Files

| Path | What it does |
| --- | --- |
| `public/` | The page, styles and app code |
| `api/jobs.js` | Data for Remote jobs |
| `api/global.js` | Data for Global remote |
| `api/manual.js` | Data for Manual testing |
| `api/visa.js` | Data for Visa sponsorship |
| `lib/sheet.js` | Reads a sheet tab and returns JSON |
| `lib/basic-auth.js` | Login check |
| `middleware.js` | Runs the login check before every request |
| `vercel.json` | Vercel settings |

## Common problems

| Problem | Fix |
| --- | --- |
| "This board is locked because no login has been set up." | Add both login variables in Vercel and redeploy |
| A tab shows old jobs | Check that the sheet is still shared by link |
| A tab is empty after you made it again | Update its `gid` variable |

## License

This is a private project. No license is given to copy or reuse the code
