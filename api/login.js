import { checkPassword, sessionCookie, json } from '../lib/auth.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });
  await new Promise(r => setTimeout(r, 400)); // 総当たり対策
  const pw = (req.body && req.body.password) || '';
  if (!checkPassword(pw)) return json(res, 401, { error: 'パスワードが違います' });
  res.setHeader('Set-Cookie', sessionCookie());
  json(res, 200, { ok: true });
}
