import type { StockConflict } from '../types';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'minishop_auth_token';

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;
  conflicts?: StockConflict[];

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string[]>,
    conflicts?: StockConflict[],
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.conflicts = conflicts;
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let payload: Record<string, unknown> = {};
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    payload = {};
  }

  if (!response.ok) {
    const message =
      typeof payload.message === 'string'
        ? payload.message
        : `Terjadi kesalahan (${response.status}).`;

    throw new ApiError(
      response.status,
      message,
      payload.errors as Record<string, string[]> | undefined,
      payload.conflicts as StockConflict[] | undefined,
    );
  }

  return payload as T;
}
