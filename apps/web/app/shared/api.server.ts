import { redirect } from 'react-router';
import type { ReportDetail, ReportSummary, User } from './types';

const API_BASE = process.env['API_URL'] ?? 'http://localhost:4000';

export { API_BASE };

export function cookieOf(request: Request): string {
  return request.headers.get('Cookie') ?? '';
}

export async function apiError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string | string[] };
    const msg = body.message;
    return Array.isArray(msg) ? msg.join(', ') : (msg ?? `Error ${res.status}`);
  } catch {
    return `Error ${res.status}`;
  }
}

export async function getUser(request: Request): Promise<User | null> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: { Cookie: cookieOf(request) },
    });
    if (!res.ok) return null;
    return res.json() as Promise<User>;
  } catch {
    return null;
  }
}

export async function requireUser(request: Request): Promise<User> {
  const user = await getUser(request);
  if (!user) throw redirect('/sign-in');
  return user;
}

export async function listReports(request: Request): Promise<ReportSummary[]> {
  const res = await fetch(`${API_BASE}/api/reports`, {
    headers: { Cookie: cookieOf(request) },
  });
  if (!res.ok) throw new Error('Failed to list reports');
  return res.json() as Promise<ReportSummary[]>;
}

export async function getReport(id: string, request: Request): Promise<ReportDetail> {
  const res = await fetch(`${API_BASE}/api/reports/${id}`, {
    headers: { Cookie: cookieOf(request) },
  });
  if (res.status === 403) throw new Response('Forbidden', { status: 403 });
  if (res.status === 404) throw new Response('Not Found', { status: 404 });
  if (!res.ok) throw new Error(`Failed to get report`);
  return res.json() as Promise<ReportDetail>;
}
