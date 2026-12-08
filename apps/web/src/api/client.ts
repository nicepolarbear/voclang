import type { components } from './schema';

export type SafeUser = components['schemas']['SafeUser'];
export type AuthResponse = components['schemas']['AuthResponse'];
export type PublicWordList = components['schemas']['PublicWordList'];
export type UserWordList = components['schemas']['UserWordList'];
export type WordItem = components['schemas']['WordItem'];
export type RecentTestItem = components['schemas']['RecentTestItem'];
export type DailyStat = components['schemas']['DailyStat'];
export type HourlyStat = components['schemas']['HourlyStat'];
export type MasteryResponse = components['schemas']['MasteryResponse'];
export type LeaderboardEntry = components['schemas']['LeaderboardEntry'];
export type ErrorResponse = components['schemas']['ErrorResponse'];

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

export class ApiClientError extends Error {
  status: number;
  code: string;
  listId?: number;

  constructor(status: number, code: string, message: string, listId?: number) {
    super(message);
    this.status = status;
    this.code = code;
    this.listId = listId;
  }
}

let onUnauthorizedCallback: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorizedCallback = handler;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem('voclang_token');
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
    onUnauthorizedCallback?.();
  }

  if (!response.ok) {
    let code = 'HTTP_ERROR';
    let message = `Request failed with status ${response.status}`;
    let listId: number | undefined;

    try {
      const payload = (await response.json()) as Partial<ErrorResponse>;
      if (payload.error) {
        code = payload.error.code;
        message = payload.error.message;
      }
      if (typeof payload.listId === 'number') {
        listId = payload.listId;
      }
    } catch {
      // Fallback to default status error message when body is not JSON
    }

    throw new ApiClientError(response.status, code, message, listId);
  }

  return (await response.json()) as T;
}
