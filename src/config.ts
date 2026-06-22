/**
 * Central config. Swap these URLs for a self-hosted instance if you outgrow the
 * free public servers (see README — public Nominatim/OSRM are light-use only).
 */

export const DB_NAME = 'accommodation.db';

/** Free OpenStreetMap geocoder. Required header: a descriptive User-Agent / Referer. */
export const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

/** Free OSRM demo routing server (car profile). */
export const OSRM_BASE_URL = 'https://router.project-osrm.org';

/** Sent to Nominatim per its usage policy. */
export const APP_USER_AGENT = 'AccommodationTracker/1.0 (personal room-hunt app)';

/** OSM raster tiles for the Leaflet map. */
export const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

/** Network timeout for geocode/routing requests (ms). */
export const REQUEST_TIMEOUT_MS = 12000;
