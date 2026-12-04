// The LinkedIn ads' old address. Moved to /fde with everything after the "?", so the ad's headline and its UTMs survive.
import type { APIRoute } from 'astro';

export const prerender = false;
export const GET: APIRoute = ({ url, redirect }) => redirect('/fde' + url.search, 301);
