import { REQUEST_TIMEOUT_MS } from '@/config';

export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

/** fetch JSON with an abort-based timeout and consistent error typing. */
export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) {
      throw new NetworkError(`Request failed (${res.status})`);
    }
    return (await res.json()) as T;
  } catch (e) {
    if (e instanceof NetworkError) throw e;
    if (e instanceof Error && e.name === 'AbortError') {
      throw new NetworkError('Request timed out. Check your connection and try again.');
    }
    throw new NetworkError('Network request failed. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }
}
