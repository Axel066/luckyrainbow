/**
 * RAINBOW'S END FIGHTER — Leaderboard Proxy (Cloudflare Worker)
 * =============================================================
 * Keeps the JSONBin master key OFF the client. The game talks only
 * to this worker; only this worker talks to JSONBin.
 *
 * DEPLOY (free tier is plenty):
 *   1. https://dash.cloudflare.com → Workers & Pages → Create Worker
 *   2. Paste this file as the worker code.
 *   3. Settings → Variables → add two SECRETS:
 *        JSONBIN_KEY     = your jsonbin.io master key
 *                          (⚠ ROTATE it first — the old one shipped
 *                           in the game client and is public!)
 *        JSONBIN_BIN_ID  = your bin id
 *   4. Copy the worker URL into LB_PROXY_URL in game.js.
 *
 * Endpoints:
 *   GET  /scores  → { scores: [...top10] }
 *   POST /submit  → { entered: bool, scores: [...top10] }
 *                   body: { name, score, stages, hash }
 */

const MAX_SCORE_PER_STAGE = 120000; // mirrors the in-game AH ceiling
const MAX_STAGES = 12;
const MAX_NAME = 18;

// Very light per-IP throttle (per worker isolate — resets on cold start;
// good enough to stop casual spam, not a hard guarantee).
const recent = new Map();
const SUBMIT_COOLDOWN_MS = 15000;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });
}

async function readBin(env) {
  const r = await fetch(`https://api.jsonbin.io/v3/b/${env.JSONBIN_BIN_ID}/latest`, {
    headers: { 'X-Master-Key': env.JSONBIN_KEY, 'X-Bin-Meta': 'false' },
  });
  if (!r.ok) throw new Error('bin read failed');
  const data = await r.json();
  return Array.isArray(data.scores) ? data.scores : [];
}

async function writeBin(env, scores) {
  const r = await fetch(`https://api.jsonbin.io/v3/b/${env.JSONBIN_BIN_ID}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Master-Key': env.JSONBIN_KEY,
    },
    body: JSON.stringify({ scores }),
  });
  if (!r.ok) throw new Error('bin write failed');
}

function sanitizeName(name) {
  return String(name || 'Anonymous')
    .replace(/[<>&"'`]/g, '')
    .trim()
    .substring(0, MAX_NAME) || 'Anonymous';
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }

    try {
      // ── GET /scores ────────────────────────────────────────────
      if (request.method === 'GET' && url.pathname === '/scores') {
        const scores = (await readBin(env)).slice(0, 10);
        return json({ scores });
      }

      // ── POST /submit ───────────────────────────────────────────
      if (request.method === 'POST' && url.pathname === '/submit') {
        // Throttle
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        const last = recent.get(ip) || 0;
        const now = Date.now();
        if (now - last < SUBMIT_COOLDOWN_MS) {
          return json({ entered: false, error: 'rate_limited' }, 429);
        }
        recent.set(ip, now);
        if (recent.size > 5000) recent.clear(); // bound memory

        let body;
        try { body = await request.json(); }
        catch { return json({ entered: false, error: 'bad_json' }, 400); }

        const name = sanitizeName(body.name);
        const score = Math.floor(Number(body.score));
        const stages = Math.floor(Number(body.stages));
        const hash = String(body.hash || '').replace(/[^0-9a-f]/gi, '').substring(0, 8);

        // ── Server-side validation: the client can NOT be trusted ──
        if (!Number.isFinite(score) || score <= 0) {
          return json({ entered: false, error: 'bad_score' }, 400);
        }
        if (!Number.isFinite(stages) || stages < 1 || stages > MAX_STAGES) {
          return json({ entered: false, error: 'bad_stages' }, 400);
        }
        if (score > MAX_SCORE_PER_STAGE * stages) {
          return json({ entered: false, error: 'score_ceiling' }, 400);
        }
        if (!hash) {
          return json({ entered: false, error: 'missing_hash' }, 400);
        }

        const scores = await readBin(env);
        const wouldEnter =
          scores.length < 10 || score > (scores[scores.length - 1]?.score || 0);
        if (!wouldEnter) {
          return json({ entered: false, scores: scores.slice(0, 10) });
        }

        scores.push({
          name,
          score,
          stages,
          hash,
          ts: new Date().toLocaleDateString('en-GB', {
            day: '2-digit', month: 'short', year: '2-digit',
          }),
        });
        scores.sort((a, b) => b.score - a.score);
        const top10 = scores.slice(0, 10);
        await writeBin(env, top10);
        return json({ entered: true, scores: top10 });
      }

      return json({ error: 'not_found' }, 404);
    } catch (err) {
      return json({ error: 'server_error' }, 500);
    }
  },
};