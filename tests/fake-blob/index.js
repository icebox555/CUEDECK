const store=globalThis.__blobs=globalThis.__blobs||new Map();
const H='https://x.public.blob.vercel-storage.com/';
export async function put(p,body,o){ store.set(p,String(body)); return {url:H+p,pathname:p}; }
export async function list({prefix='',cursor,limit}={}){ const blobs=[...store.keys()].filter(k=>k.startsWith(prefix)).sort().map(k=>({pathname:k,url:H+k})); return {blobs,hasMore:false}; }
export async function del(urls){ for(const u of [].concat(urls)) store.delete(u.slice(H.length)); }
const rf=globalThis.fetch; globalThis.fetch=async(u,o)=>{ const s=String(u); if(s.startsWith(H)){ const k=s.slice(H.length).split('?')[0]; return store.has(k)?new Response(store.get(k)):new Response('nf',{status:404}); } return rf(u,o); };
