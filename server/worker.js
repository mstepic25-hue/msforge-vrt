// MS Forge Dom – posrednik za realističnu sliku (Cloudflare Worker).
// Tajne (postavlja samo vlasnik u Cloudflareu): GEMINI_KEY, ACCESS_CODE. KV veza: LIMIT. Varijabla: DAILY (npr. 20).
// Tijelo zahtjeva se ne čita, samo se prosljeđuje Googleu (malo procesorskog vremena).
const ORIGINS = ['https://mstepic25-hue.github.io', 'http://localhost:8765'];
const MODELS = { flash: 'gemini-3.1-flash-image-preview', pro: 'gemini-3-pro-image-preview' };
function cors(origin) {
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Access-Code',
    'Access-Control-Max-Age': '86400',
  };
}
const json = (o, s, h) => new Response(JSON.stringify(o), { status: s, headers: { ...h, 'Content-Type': 'application/json' } });
export default {
  async fetch(req, env) {
    const h = cors(req.headers.get('Origin') || '');
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    const url = new URL(req.url);
    if (!env.ACCESS_CODE || req.headers.get('X-Access-Code') !== env.ACCESS_CODE) return json({ error: 'pristup' }, 401, h);
    const day = new Date().toISOString().slice(0, 10), key = 'n:' + day, max = parseInt(env.DAILY || '20', 10);
    const used = env.LIMIT ? parseInt((await env.LIMIT.get(key)) || '0', 10) : 0;
    if (url.pathname === '/status') return json({ used, max }, 200, h);
    if (req.method !== 'POST' || url.pathname !== '/render') return json({ error: 'ruta' }, 404, h);
    if (used >= max) return json({ error: 'limit', used, max }, 429, h);
    const model = MODELS[url.searchParams.get('m')] || MODELS.flash;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY }, body: req.body,
    });
    if (r.ok && env.LIMIT) await env.LIMIT.put(key, String(used + 1), { expirationTtl: 60 * 60 * 48 });
    return new Response(r.body, { status: r.status, headers: { ...h, 'Content-Type': 'application/json' } });
  },
};
