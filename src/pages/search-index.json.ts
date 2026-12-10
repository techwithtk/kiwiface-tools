import type { APIRoute } from 'astro';
import { searchEntries } from '../tools';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(searchEntries()), { headers: { 'Content-Type': 'application/json' } });
