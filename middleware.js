// Vercel Routing Middleware: runs on the server before every request, including
// cached responses, so the page, its assets and the job data all need a login.
import { next } from '@vercel/functions';
import { verifyAuthorization, denialFor, failureDelay } from './lib/basic-auth.js';

export const config = { runtime: 'nodejs' };

export default async function middleware(request) {
  const state = verifyAuthorization(request.headers.get('authorization'));
  if (state === 'ok') return next();
  if (state === 'invalid') await failureDelay();
  const { status, headers, body } = denialFor(state);
  return new Response(body, { status, headers });
}
