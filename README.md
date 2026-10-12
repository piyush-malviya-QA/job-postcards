# Job Postcards

A password-protected web app that shows every job from your "remote jobs" tracker
sheet as a postcard, with search, filters, sorting and Saved / Applied lists.

It reads the Google Sheet directly, so rows added by the
"Job Search Orchestrator (cloud)" schedule appear without redeploying. The sheet is
re-read once a day at 9:25 AM IST (about 27 minutes after the 8:58 AM run), and the
**Check now** button on the page reads it immediately, for manual runs.

## What's in the folder

| Path | What it does |
| --- | --- |
| `public/` | The page itself: `index.html`, `styles.css`, `app.js` |
| `api/jobs.js` | Server function that reads the sheet and returns the rows as JSON |
| `middleware.js` | Runs on Vercel's servers before every request and asks for the login |
| `lib/basic-auth.js` | The login check, shared by the middleware and the API |
| `vercel.json`, `package.json` | Vercel settings and the one dependency |

## The login

The site uses standard HTTP Basic Auth: the browser shows its own sign-in box.
The username and password are **not** in any file. They are read from two Vercel
environment variables:

- `BASIC_AUTH_USER`
- `BASIC_AUTH_PASSWORD`

Every page, file and the job data require them. The API checks the login a second
time on its own. If the variables are missing, the site stays locked (it shows a
"no login has been set up" message) rather than opening up.

## Deploy (from a computer with Node.js 18 or newer)

Run these inside this folder.

1. Link the folder to a new Vercel project (log in when asked, accept the defaults):

   ```bash
   npx vercel link
   ```

2. Add the login. When asked for the value, type it in; choose **Production** (and
   Preview if you want preview links protected too). Mark them **Sensitive** if asked.

   ```bash
   npx vercel env add BASIC_AUTH_USER production
   npx vercel env add BASIC_AUTH_PASSWORD production
   ```

   You can also add them in the Vercel dashboard: Project → Settings → Environment
   Variables.

3. Deploy to production:

   ```bash
   npx vercel --prod
   ```

   The command prints the site's address (`https://job-postcards….vercel.app`).

Set the login **before** step 3. If you add or change it later, run
`npx vercel --prod` again, because a deployment only picks up variables that existed
when it was made.

## Changing the password

Update `BASIC_AUTH_PASSWORD` in Vercel (dashboard or `npx vercel env rm` then
`env add`), then redeploy with `npx vercel --prod`. Browsers remember Basic Auth
until they are closed, so close the browser to be asked again.

## Optional settings

- `SHEET_ID` / `SHEET_GID` environment variables point the app at a different sheet
  or tab. Default: your "remote jobs" sheet, first tab.
- The daily check time is `REFRESH_IST` near the top of both `api/jobs.js` and
  `public/app.js`; change both if the schedule's run time changes.

## Requirements on the Google Sheet

The sheet must stay shared as "Anyone with the link" (Viewer is enough). The app
reads it on the server, so the sheet's link is never shown to visitors.
