import crypto from 'node:crypto';
const NAME = 'hub_session';
const DAYS = 14;
const secret = () => process.env.SESSION_SECRET || '';
const sign = p => crypto.createHmac('sha256', secret()).update(p).digest('base64url');
const sha = s => crypto.createHash('sha256').update(String(s)).digest();

export function checkPassword(pw) {
  const real = process.env.ADMIN_PASSWORD || '';
  if (!real || !secret()) return false;
  return crypto.timingSafeEqual(sha(pw || ''), sha(real));
}
export function sessionCookie() {
  const p = Buffer.from(JSON.stringify({ exp: Date.now() + DAYS * 86400000 })).toString('base64url');
  return `${NAME}=${p}.${sign(p)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DAYS * 86400}`;
}
export const clearCookie = () => `${NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
export function isAdmin(req) {
  if (!secret()) return false;
  const m = String(req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(NAME + '='));
  if (!m) return false;
  const v = m.slice(NAME.length + 1), i = v.lastIndexOf('.');
  if (i < 0) return false;
  const p = v.slice(0, i), sg = v.slice(i + 1), ex = sign(p);
  if (sg.length !== ex.length || !crypto.timingSafeEqual(Buffer.from(sg), Buffer.from(ex))) return false;
  try { return JSON.parse(Buffer.from(p, 'base64url').toString()).exp > Date.now(); } catch { return false; }
}
export const SLUG_RE = /^[a-z0-9][a-z0-9-]{5,59}$/;
export function newSlug() { return 'show-' + crypto.randomBytes(5).toString('hex'); }
export function json(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}
