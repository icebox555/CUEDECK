import { handleUpload } from '@vercel/blob/client';
import { isAdmin, SLUG_RE, json } from '../lib/auth.js';
import { getMeta } from '../lib/store.js';
// 管理者だけが、既存の公演フォルダにだけアップロードできる
export default async function handler(req, res) {
  try {
    const result = await handleUpload({
      body: req.body, request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!isAdmin(req)) throw new Error('ログインが必要です');
        const m = pathname.match(/^perfs\/([^/]+)\/project\.cuedeck\.json$/);
        if (!m || !SLUG_RE.test(m[1]) || !(await getMeta(m[1]))) throw new Error('アップロード先が不正です');
        return { allowedContentTypes: ['application/json'], addRandomSuffix: true, maximumSizeInBytes: 2 * 1024 * 1024 * 1024 };
      },
      onUploadCompleted: async () => {}
    });
    json(res, 200, result);
  } catch (e) { json(res, 400, { error: String(e && e.message || e) }); }
}
