// Data the home page needs, read on the server so it is already in the HTML (no browser round trip).
import { cacheLife } from 'next/cache';
import type { Obj } from '@/lib/types';

const API = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4010/api').replace(/\/+$/, '');

async function read(path: string): Promise<Obj | null> {
  try {
    const res = await fetch(`${API}${path}`);
    return res.ok ? ((await res.json()) as Obj) : null;
  } catch {
    return null; // the components then fetch it in the browser instead
  }
}

export async function homeData(): Promise<{ universities: Obj[] | null; universitiesTotal: number | null; available: number | null }> {
  'use cache';
  cacheLife('minutes');
  const [u, a] = await Promise.all([read('/universities?limit=100'), read('/programs?limit=1&availability=Available')]);
  return { universities: u?.data ?? null, universitiesTotal: u?.total ?? null, available: a?.total ?? null };
}
