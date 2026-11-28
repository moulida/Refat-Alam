const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

export class ApiUnavailableError extends Error {
  constructor(message = 'Backend API server is not configured.') {
    super(message);
    this.name = 'ApiUnavailableError';
  }
}

export function hasExternalApi(): boolean {
  return RAW_API_BASE.length > 0;
}

export function getApiBaseUrl(): string {
  return RAW_API_BASE;
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return RAW_API_BASE ? `${RAW_API_BASE}${normalized}` : normalized;
}

export async function fetchApiJson<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiUrl(path), init);
  } catch {
    throw new ApiUnavailableError(
      'Unable to reach the backend API server. Check VITE_API_BASE_URL.'
    );
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new ApiUnavailableError(
      'Backend API is not connected (static frontend mode).'
    );
  }

  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    const err = new Error(
      typeof data?.error === 'string' && data.error
        ? data.error
        : `Request failed (${res.status})`
    ) as Error & { status?: number; payload?: unknown };
    err.status = res.status;
    err.payload = data;
    throw err;
  }

  return data;
}
