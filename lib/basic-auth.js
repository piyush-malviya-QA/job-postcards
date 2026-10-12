// HTTP Basic Auth check shared by the middleware and the data API.
// The username and password live only in Vercel environment variables
// (BASIC_AUTH_USER, BASIC_AUTH_PASSWORD); nothing about them reaches the browser.
import { createHash, timingSafeEqual } from 'node:crypto';

const REALM = 'Job postcards';

// Hash both sides first so the comparison is constant-time regardless of length.
const digest = (value) => createHash('sha256').update(String(value), 'utf8').digest();
const sameSecret = (a, b) => timingSafeEqual(digest(a), digest(b));

/** Returns 'ok', 'missing', 'invalid' or 'unconfigured'. */
export function verifyAuthorization(header) {
  const user = process.env.BASIC_AUTH_USER;
  const pass = process.env.BASIC_AUTH_PASSWORD;
  if (!user || !pass) return 'unconfigured'; // fail closed, never open

  const match = /^Basic\s+([A-Za-z0-9+/=]+)\s*$/i.exec(header || '');
  if (!match) return 'missing';

  const decoded = Buffer.from(match[1], 'base64').toString('utf8');
  const colon = decoded.indexOf(':');
  if (colon < 0) return 'invalid';

  // Evaluate both checks so timing does not reveal which one failed.
  const userOk = sameSecret(decoded.slice(0, colon), user);
  const passOk = sameSecret(decoded.slice(colon + 1), pass);
  return userOk && passOk ? 'ok' : 'invalid';
}

const plain = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' };

/** The response to send when verifyAuthorization did not return 'ok'. */
export function denialFor(state) {
  if (state === 'unconfigured') {
    return { status: 503, headers: plain, body: 'This board is locked because no login has been set up.' };
  }
  return {
    status: 401,
    headers: { ...plain, 'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"` },
    body: 'Sign in to see your job board.',
  };
}

// A short pause after a wrong password slows down guessing.
export const failureDelay = () => new Promise((resolve) => setTimeout(resolve, 400));
