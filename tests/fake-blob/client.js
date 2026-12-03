export async function handleUpload({body,request,onBeforeGenerateToken}){ const t=await onBeforeGenerateToken(body.pathname); return {type:'ok',token:t}; }
