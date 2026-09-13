import { getApiUrl } from './config';

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(`API request failed (${status})`);
    this.name = 'ApiError';
  }
}

// Domain services must validate responses before using them.
export async function apiRequest(path: string, options: RequestInit = {}): Promise<unknown> {
  if (!path.startsWith('/') || path.startsWith('//')) {
    throw new Error('API paths must begin with a single slash.');
  }
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  const response = await fetch(`${getApiUrl()}${path}`, { ...options, headers });
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  return response.status === 204 ? undefined : response.json();
}
