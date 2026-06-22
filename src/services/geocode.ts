import { APP_USER_AGENT, NOMINATIM_BASE_URL } from '@/config';
import { fetchJson } from '@/services/http';

export interface GeocodeResult {
  displayName: string;
  lat: number;
  lng: number;
}

interface NominatimItem {
  display_name: string;
  lat: string;
  lon: string;
}

/**
 * Geocode a free-text query via Nominatim. Call only on an explicit user action
 * (e.g. pressing Search) — never as you-type autocomplete, per Nominatim policy.
 */
export async function geocodeSearch(query: string): Promise<GeocodeResult[]> {
  const q = query.trim();
  if (!q) return [];

  const url =
    `${NOMINATIM_BASE_URL}/search?` +
    new URLSearchParams({
      q,
      format: 'jsonv2',
      limit: '6',
      addressdetails: '0',
    }).toString();

  const items = await fetchJson<NominatimItem[]>(url, {
    headers: {
      'User-Agent': APP_USER_AGENT,
      Referer: 'https://localhost',
      Accept: 'application/json',
    },
  });

  return items
    .map((it) => ({
      displayName: it.display_name,
      lat: Number(it.lat),
      lng: Number(it.lon),
    }))
    .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng));
}
