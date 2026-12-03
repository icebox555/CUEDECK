import { clearCookie, json } from '../lib/auth.js';
export default async function handler(req, res) {
  res.setHeader('Set-Cookie', clearCookie());
  json(res, 200, { ok: true });
}
