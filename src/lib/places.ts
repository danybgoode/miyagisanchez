// "N of 5 places left", from the applications table: a place is taken when that business signs (status = 'partner').
// Kept five minutes per isolate. If the database doesn't answer we show the last number we had, or all five.
import { env } from 'cloudflare:workers';
import { PLACES, PROGRAM, type Market } from '../data/apply';

type DB = { prepare(q: string): { bind(...v: unknown[]): { first(): Promise<{ n?: number } | null> } } };
const kept: Partial<Record<Market, { at: number; left: number }>> = {};

export async function placesLeft(market: Market): Promise<number> {
  const k = kept[market];
  if (k && Date.now() - k.at < 300_000) return k.left;
  const db = (env as unknown as { DB?: DB }).DB;
  try {
    const r = await db?.prepare("SELECT COUNT(*) AS n FROM applications WHERE program = ? AND status = 'partner'").bind(PROGRAM[market]).first();
    const left = Math.max(0, PLACES - Number(r?.n ?? 0));
    kept[market] = { at: Date.now(), left };
    return left;
  } catch (e) {
    console.error('places:', String(e).slice(0, 120));
    return k?.left ?? PLACES;
  }
}
