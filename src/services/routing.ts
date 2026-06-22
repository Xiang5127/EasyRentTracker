import { OSRM_BASE_URL } from '@/config';
import { fetchJson } from '@/services/http';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface RouteResult {
  distanceKm: number;
  timeMin: number;
}

interface OsrmRouteResponse {
  code: string;
  routes: { distance: number; duration: number }[];
}

/** Driving distance/time between two points via OSRM /route. */
export async function getRoute(from: LatLng, to: LatLng): Promise<RouteResult> {
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const url = `${OSRM_BASE_URL}/route/v1/driving/${coords}?overview=false`;
  const data = await fetchJson<OsrmRouteResponse>(url);
  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error('No route found');
  }
  const r = data.routes[0];
  return { distanceKm: r.distance / 1000, timeMin: r.duration / 60 };
}

export interface TripResult {
  /** Original input indices in optimized visiting order. */
  orderedIndices: number[];
  /** Polyline as [lat, lng] pairs. */
  geometry: [number, number][];
  distanceKm: number;
  timeMin: number;
}

interface OsrmTripResponse {
  code: string;
  trips: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[];
  waypoints: { waypoint_index: number; trips_index: number }[];
}

/**
 * Optimized multi-stop route (TSP) via OSRM /trip with a fixed start (first point)
 * and end (last point). Returns the visiting order + polyline geometry.
 */
export async function getTrip(points: LatLng[]): Promise<TripResult> {
  if (points.length < 2) throw new Error('Need at least 2 points');
  const coordStr = points.map((p) => `${p.lng},${p.lat}`).join(';');
  const url =
    `${OSRM_BASE_URL}/trip/v1/driving/${coordStr}?` +
    new URLSearchParams({
      source: 'first',
      destination: 'last',
      roundtrip: 'false',
      overview: 'full',
      geometries: 'geojson',
    }).toString();

  const data = await fetchJson<OsrmTripResponse>(url);
  if (data.code !== 'Ok' || !data.trips?.length) {
    throw new Error('No trip route found');
  }

  const trip = data.trips[0];
  // waypoints[i].waypoint_index = position of input point i within the trip.
  const order = data.waypoints
    .map((w, inputIndex) => ({ inputIndex, pos: w.waypoint_index }))
    .sort((a, b) => a.pos - b.pos)
    .map((x) => x.inputIndex);

  const geometry: [number, number][] = trip.geometry.coordinates.map(([lng, lat]) => [lat, lng]);

  return {
    orderedIndices: order,
    geometry,
    distanceKm: trip.distance / 1000,
    timeMin: trip.duration / 60,
  };
}
