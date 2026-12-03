import { SLUG_RE, json } from '../lib/auth.js';
import { getMeta } from '../lib/store.js';
// 公開API：生徒の画面が「今の公演データはどれか」を聞きに来る
export default async function handler(req, res) {
  const slug = String((req.query && req.query.slug) || '');
  if (!SLUG_RE.test(slug)) return json(res, 400, { error: 'bad slug' });
  try {
    const m = await getMeta(slug);
    if (!m) return json(res, 404, { error: 'not found' });
    json(res, 200, { name: m.name, version: m.version || 0, file: m.file || null });
  } catch (e) { json(res, 500, { error: 'server' }); }
}
