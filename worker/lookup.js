// Cleeroy's Cock Fight Club: X profile lookup.
// A Cloudflare Worker that keeps your X API key off the public game. The game calls
//   GET https://<this worker>/?u=handle
// and gets back { handle, followers, following, posts, joined, bio }, or 404 if there's no such account.
//
// Settings (Cloudflare dashboard: Worker > Settings > Variables and Secrets, and Bindings):
//   X_BEARER_TOKEN   secret: the Bearer Token of your X developer app
//   ALLOWED_ORIGINS  text: the sites allowed to call this, comma separated,
//                    e.g. https://cleeroysfightclub.victorianuestra.com
//   PROFILES         KV namespace binding: remembers each profile for a day, so a rematch,
//                    or anyone else fighting the same account, costs nothing more

const DAY = 60 * 60 * 24;
const HANDLE = /^[A-Za-z0-9_]{1,15}$/;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : (allowed[0] || 'null'),
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Vary': 'Origin',
    };
    const reply = (body, status = 200, extra = {}) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', ...extra } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'GET') return reply({ error: 'GET only' }, 405);
    // only your game may spend your credits
    if (!okOrigin) return reply({ error: 'This site is not allowed to use the lookup.' }, 403);

    const u = (new URL(request.url).searchParams.get('u') || '').replace(/^@+/, '');
    if (!HANDLE.test(u)) return reply({ error: 'Handles are letters, numbers and _ only, up to 15.' }, 400);
    const key = 'u:' + u.toLowerCase();

    // seen in the last day: answer from memory, free
    if (env.PROFILES) {
      const hit = await env.PROFILES.get(key);
      if (hit === 'missing') return reply({ error: 'No such account.' }, 404, { 'X-Cache': 'HIT' });
      if (hit) return new Response(hit, { headers: { ...cors, 'Content-Type': 'application/json', 'X-Cache': 'HIT' } });
    }

    const res = await fetch(
      `https://api.x.com/2/users/by/username/${u}?user.fields=public_metrics,created_at,description`,
      { headers: { Authorization: `Bearer ${env.X_BEARER_TOKEN}` } },
    );
    if (res.status === 429) return reply({ error: 'X is busy, try again in a minute.' }, 429);
    if (res.status === 401 || res.status === 403) return reply({ error: 'The X key is missing, wrong, or out of credits.' }, 502);
    const data = await res.json().catch(() => ({}));
    const user = data && data.data;
    if (!user) {
      // not found or suspended: remember that for an hour so typos don't cost twice
      if (env.PROFILES && res.ok) await env.PROFILES.put(key, 'missing', { expirationTtl: 3600 });
      return res.ok ? reply({ error: 'No such account.' }, 404) : reply({ error: 'Lookup failed.' }, 502);
    }

    const m = user.public_metrics || {};
    const body = JSON.stringify({
      handle: user.username,
      followers: m.followers_count ?? 0,
      following: m.following_count ?? 0,
      posts: m.tweet_count ?? 0,
      joined: user.created_at ? new Date(user.created_at).getUTCFullYear() : undefined,
      bio: user.description || '',
    });
    if (env.PROFILES) await env.PROFILES.put(key, body, { expirationTtl: DAY });
    return new Response(body, { headers: { ...cors, 'Content-Type': 'application/json', 'X-Cache': 'MISS' } });
  },
};
