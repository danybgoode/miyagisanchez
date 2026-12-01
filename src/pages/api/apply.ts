// Socios Bonsai (/socios) and The Bonsai Portfolio (/portfolio) applications. The browser posts the form here; the worker
// checks it and keeps it in KV (SOCIOS_APPLICATIONS), 1 year. Nothing else is stored: no IP, no cookies.
// Read them: npx wrangler kv key list --binding SOCIOS_APPLICATIONS --remote, then kv key get <key> --remote.
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;
const ONE_YEAR = 60 * 60 * 24 * 365;
const str = (v: unknown, n: number) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const list = (v: unknown, n: number) => (Array.isArray(v) ? v : []).slice(0, n).map(x => str(x, 40)).filter(Boolean);

export const POST: APIRoute = async ({ request }) => {
  let b: Record<string, unknown>;
  try { b = await request.json() as Record<string, unknown>; } catch { return Response.json({ ok: false, error: 'json' }, { status: 400 }); }
  if (str(b.hp, 10)) return Response.json({ ok: true });                       // honeypot: bots fill every field
  const lang = b.lang === 'en' ? 'en' : 'es';
  const app = {
    lang,
    at: new Date().toISOString(),
    variant: str(b.variant, 16),
    giro: str(b.giro, 40), otro: str(b.otro, 80), anos: str(b.anos, 10), sucursales: Math.max(1, Math.min(50, Number(b.sucursales) || 1)),
    ventas: str(b.ventas, 16), canales: list(b.canales, 8), dolor: list(b.dolor, 3),
    nombre: str(b.nombre, 80), negocio: str(b.negocio, 120), phone: str(b.phone, 30), email: str(b.email, 120).toLowerCase(),
    treinta: b.treinta !== false,
    utm: Object.fromEntries(Object.entries((b.utm && typeof b.utm === 'object') ? b.utm as Record<string, unknown> : {}).slice(0, 6).map(([k, v]) => [str(k, 20), str(v, 100)])),
  };
  const phoneOk = app.phone.replace(/\D/g, '').length >= 10;
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(app.email);
  const contactOk = lang === 'es' ? phoneOk : emailOk;
  if (!app.giro || !app.anos || !app.ventas || !app.nombre || !contactOk) return Response.json({ ok: false, error: 'fields' }, { status: 422 });
  const kv = (env as unknown as { SOCIOS_APPLICATIONS?: { put(k: string, v: string, o?: object): Promise<void> } }).SOCIOS_APPLICATIONS;
  if (!kv) return Response.json({ ok: false, error: 'store' }, { status: 503 });
  const id = `${lang}:${app.at}:${crypto.randomUUID().slice(0, 8)}`;
  await kv.put(id, JSON.stringify(app), { expirationTtl: ONE_YEAR, metadata: { giro: app.giro, ventas: app.ventas, negocio: app.negocio.slice(0, 60) } });
  return Response.json({ ok: true, id: id.split(':').pop() });
};
