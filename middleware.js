// Basic auth for the whole site while it is in development.
// Only a SHA-256 hash of the password is stored here (the repo is public).
// Override with Vercel env vars BASIC_AUTH_USER and BASIC_AUTH_PASS_SHA256 if needed.
const USER = process.env.BASIC_AUTH_USER || 'copilot';
const PASS_SHA256 =
  process.env.BASIC_AUTH_PASS_SHA256 ||
  '46ba80cd508862185def58a616dad6c23feffa17473681a0adc80f3423172684';

export const config = { matcher: '/:path*' };

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default async function middleware(request) {
  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      const i = decoded.indexOf(':');
      const user = decoded.slice(0, i);
      const pass = decoded.slice(i + 1);
      if (i > -1 && user === USER && (await sha256(pass)) === PASS_SHA256) {
        return; // allowed: continue to the static file
      }
    } catch (_) {}
  }
  return new Response('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Consulting Co-pilot", charset="UTF-8"' },
  });
}
