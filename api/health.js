import { selfTest } from '../lib/store.js';
import { json } from '../lib/auth.js';
// 動作チェック用：保存先に書いて・読んで・消せるかを確認する（秘密は返さない）
export default async function handler(req, res) {
  const env = { ADMIN_PASSWORD: !!process.env.ADMIN_PASSWORD, SESSION_SECRET: !!process.env.SESSION_SECRET, BLOB_READ_WRITE_TOKEN: !!process.env.BLOB_READ_WRITE_TOKEN };
  let blob = false, err = null;
  try { blob = await selfTest(); } catch (e) { err = String(e && e.message || e); }
  json(res, blob ? 200 : 500, { ok: blob && env.ADMIN_PASSWORD && env.SESSION_SECRET, blob, env, err });
}
