import { put, list, del } from '@vercel/blob';

// 公演ごとに perfs/<slug>/ 配下へ保存。
//  meta-<時刻>.json : 公演の情報（名前・バージョン・曲ファイルのURL）。上書きせず、新しい時刻のものが最新。
//  project-*.json   : 書き出した公演データ（曲入り）
const dir = slug => `perfs/${slug}/`;

async function listAll(prefix) {
  let cursor, out = [];
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out = out.concat(r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}
async function readJson(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error('read ' + r.status);
  return r.json();
}
export async function getMeta(slug) {
  const metas = (await listAll(dir(slug))).filter(b => /\/meta-\d+\.json$/.test(b.pathname));
  if (!metas.length) return null;
  metas.sort((a, b) => a.pathname < b.pathname ? 1 : -1);
  return readJson(metas[0].url);
}
export async function writeMeta(slug, meta) {
  const old = (await listAll(dir(slug))).filter(b => /\/meta-\d+\.json$/.test(b.pathname));
  const ts = String(Date.now()).padStart(15, '0');
  await put(`${dir(slug)}meta-${ts}.json`, JSON.stringify(meta), { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
  if (old.length) await del(old.map(b => b.url));
}
export async function listPerfs() {
  const all = await listAll('perfs/');
  const latest = {};
  for (const b of all) {
    const m = b.pathname.match(/^perfs\/([^/]+)\/meta-(\d+)\.json$/);
    if (m && (!latest[m[1]] || latest[m[1]].pathname < b.pathname)) latest[m[1]] = b;
  }
  const out = [];
  for (const slug of Object.keys(latest)) { try { out.push(await readJson(latest[slug].url)); } catch {} }
  return out.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}
export async function deleteUrl(url) { if (url) await del([url]); }
export async function deletePerf(slug) {
  const all = await listAll(dir(slug));
  if (all.length) await del(all.map(b => b.url));
}
export async function selfTest() {
  const key = `health/t-${Date.now()}.txt`;
  const w = await put(key, 'ok', { access: 'public', addRandomSuffix: false, contentType: 'text/plain' });
  const r = await fetch(w.url, { cache: 'no-store' });
  const body = await r.text();
  await del([w.url]);
  return body === 'ok';
}
