// Beacon for the A/B tests: the browser posts {"e": one of ALLOWED} here, and the worker
// forwards it to Golden Frijoles as the visitor (the httpOnly db_vid cookie set by the tested page). Nothing else is accepted.
import type { APIRoute } from 'astro';
import { growth, VID } from '../../lib/experiment';

export const prerender = false;
const ALLOWED = new Set(['contact_started', 'booking_completed', 'application_started', 'studio_engaged', 'fde_engaged']);

export const POST: APIRoute = async ({ request, cookies, locals }) => {
  const visitor = cookies.get(VID)?.value;
  let e = '', source = '';
  try { const b = await request.json() as { e?: unknown; s?: unknown }; e = String(b.e ?? ''); source = String(b.s ?? '').slice(0, 32); } catch { /* ignore */ }
  if (!visitor || !/^[0-9a-f-]{36}$/.test(visitor) || !ALLOWED.has(e)) return new Response(null, { status: 204 });
  const g = growth(visitor);
  if (g) locals.cfContext?.waitUntil(g.track(e, { tags: { source }, context: { version: 1, subject: { type: 'visitor', id: visitor } } }));
  return new Response(null, { status: 204 });
};
