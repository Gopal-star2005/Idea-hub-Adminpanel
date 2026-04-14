// src/api/index.ts
// Dev: leave VITE_API_URL unset to use same-origin `/api` + Vite proxy → backend (default :4000).
// Production: set VITE_API_URL to your API origin (no trailing slash).

function trimBase(raw: string | undefined): string {
  return (raw ?? '').trim().replace(/\/$/, '')
}

function getApiBaseUrl(): string {
  const fromEnv = trimBase(import.meta.env.VITE_API_URL as string | undefined)
  if (fromEnv) return fromEnv
  if (import.meta.env.DEV) return ''
  return ''
}

const BASE_URL = getApiBaseUrl()
const TOKEN_KEY = 'hub_admin_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      message = data.error || data.message || message;
    } catch {
      // ignore parse error
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Auth ──────────────────────────────────────────────
export interface LoginResponse {
  token: string;
  user: { _id: string; name: string; email: string; role: string };
}

/** API returns Mongo-style `id`; normalize to `_id` for the admin UI. */
function normalizeUser(raw: { id?: unknown; _id?: unknown; name: string; email: string; role: string }) {
  const id = raw._id ?? raw.id;
  return {
    _id: String(id),
    name: raw.name,
    email: raw.email,
    role: raw.role,
  };
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const data = await api<{ token: string; user: { id?: unknown; _id?: unknown; name: string; email: string; role: string } }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  );
  return { token: data.token, user: normalizeUser(data.user) };
}

export async function getMe(): Promise<{ user: LoginResponse['user'] }> {
  const data = await api<{ id?: unknown; _id?: unknown; name: string; email: string; role: string }>('/api/auth/me');
  return { user: normalizeUser(data) };
}

// ── Stats ──────────────────────────────────────────────
export function fetchStats() {
  return api<import('../types').AdminStats>('/api/admin/stats');
}

// ── Ideas ──────────────────────────────────────────────
export function fetchIdeas(status: string = 'all') {
  return api<{ ideas: import('../types').Idea[] }>(`/api/admin/ideas?status=${status}`);
}

export function updateIdeaStatus(id: string, status: 'pending' | 'approved' | 'rejected') {
  return api<{ idea: import('../types').Idea }>(`/api/admin/ideas/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

// ── Users ──────────────────────────────────────────────
export function fetchUsers(params: { q?: string; role?: string; limit?: number; skip?: number }) {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.role) qs.set('role', params.role);
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.skip) qs.set('skip', String(params.skip));
  return api<{ users: import('../types').User[]; total: number }>(`/api/admin/users?${qs}`);
}

export function updateUserRole(id: string, role: 'admin' | 'user') {
  return api<{ user: import('../types').User }>(`/api/admin/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

// ── Transactions ──────────────────────────────────────
export function fetchTransactions(limit = 20, skip = 0) {
  return api<{ transactions: import('../types').Transaction[]; total: number; skip: number; limit: number }>(
    `/api/admin/transactions?limit=${limit}&skip=${skip}`
  );
}

// ── Withdrawals ────────────────────────────────────────
export function fetchWithdrawals() {
  return api<{ withdrawals: import('../types').Withdrawal[] }>('/api/admin/withdrawals');
}

export function approveWithdrawal(id: string) {
  return api<{ withdrawal: import('../types').Withdrawal }>(`/api/admin/withdrawals/${id}/approve`, { method: 'POST' });
}

export function rejectWithdrawal(id: string) {
  return api<{ withdrawal: import('../types').Withdrawal }>(`/api/admin/withdrawals/${id}/reject`, { method: 'POST' });
}

export function markWithdrawalPaid(id: string) {
  return api<{ withdrawal: import('../types').Withdrawal }>(`/api/admin/withdrawals/${id}/paid`, { method: 'POST' });
}
