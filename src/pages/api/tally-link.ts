// "Mándamelo por correo" on the success screen: asks tally to email the owner a fresh link to their tally.
// Only ever emails the address the owner gave in their own application (tally looks it up), so knowing an application
// id lets you do nothing but send the owner their own link. Tally rate-limits it.
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let b: Record<string, unknown>;
  try { b = await request.json() as Record<string, unknown>; } catch { return Response.json({ ok: false }, { status: 400 }); }
  const id = String(b.application ?? '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);
  const e = env as unknown as { TALLY_TENANTS_KEY?: string; TALLY_URL?: string };
  if (id.length < 6 || !e.TALLY_TENANTS_KEY) return Response.json({ ok: false }, { status: 400 });
  try {
    const r = await fetch(`${e.TALLY_URL || 'https://tally.despachobonsai.com'}/api/tenants/link`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Tally-Key': e.TALLY_TENANTS_KEY },
      body: JSON.stringify({ tenant: id, send: 'email' }), signal: AbortSignal.timeout(9000),
    });
    return Response.json({ ok: r.ok }, { status: r.ok ? 200 : 502 });
  } catch {
    return Response.json({ ok: false }, { status: 502 });
  }
};
