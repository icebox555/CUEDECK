import { isAdmin, SLUG_RE, newSlug, json } from '../lib/auth.js';
import { getMeta, writeMeta, listPerfs, deletePerf, deleteUrl } from '../lib/store.js';

const okUrl = (u, slug) => {
  try { const x = new URL(u); return x.protocol === 'https:' && x.hostname.endsWith('.public.blob.vercel-storage.com') && x.pathname.startsWith(`/perfs/${slug}/`); }
  catch { return false; }
};
export default async function handler(req, res) {
  if (!isAdmin(req)) return json(res, 401, { error: 'login' });
  try {
    if (req.method === 'GET') return json(res, 200, { perfs: await listPerfs() });
    const b = req.body || {};
    if (req.method === 'POST') {
      const name = String(b.name || '').trim().slice(0, 80);
      if (b.action === 'new') {
        if (!name) return json(res, 400, { error: '公演名を入力してください' });
        const slug = newSlug(), now = Date.now();
        const meta = { slug, name, version: 0, file: null, size: 0, createdAt: now, updatedAt: now };
        await writeMeta(slug, meta);
        return json(res, 200, { meta });
      }
      if (!SLUG_RE.test(String(b.slug || ''))) return json(res, 400, { error: 'bad slug' });
      const cur = await getMeta(b.slug);
      if (!cur) return json(res, 404, { error: '公演が見つかりません' });
      if (b.action === 'rename') {
        if (!name) return json(res, 400, { error: '公演名を入力してください' });
        const meta = { ...cur, name, updatedAt: Date.now() };
        await writeMeta(b.slug, meta);
        return json(res, 200, { meta });
      }
      if (b.action === 'publish') {
        if (!okUrl(b.fileUrl, b.slug)) return json(res, 400, { error: 'ファイルの場所が不正です' });
        const now = Date.now();
        const meta = { ...cur, file: b.fileUrl, size: Number(b.size) || 0, version: now, updatedAt: now };
        await writeMeta(b.slug, meta);
        if (cur.file && cur.file !== b.fileUrl) { try { await deleteUrl(cur.file); } catch {} }
        return json(res, 200, { meta });
      }
      return json(res, 400, { error: 'bad action' });
    }
    if (req.method === 'DELETE') {
      const slug = String((req.query && req.query.slug) || '');
      if (!SLUG_RE.test(slug)) return json(res, 400, { error: 'bad slug' });
      await deletePerf(slug);
      return json(res, 200, { ok: true });
    }
    json(res, 405, { error: 'method' });
  } catch (e) { json(res, 500, { error: 'server: ' + (e && e.message || e) }); }
}
