import type { SQLiteDatabase } from 'expo-sqlite';
import React from 'react';

import { updateRoomTravel } from '@/db/rooms';
import { getWorkplace, type Workplace } from '@/db/settings';
import type { Room } from '@/db/types';
import { NetworkError } from '@/services/http';
import { getRoute } from '@/services/routing';

const EPS = 1e-6;

function sameCoord(a: number | null, b: number | null): boolean {
  return a != null && b != null && Math.abs(a - b) < EPS;
}

export function hasCoords(room: Pick<Room, 'lat' | 'lng'>): boolean {
  return typeof room.lat === 'number' && typeof room.lng === 'number';
}

/** True when the cached travel was computed from the room's current coords + workplace. */
export function travelInputsUnchanged(room: Room, wp: Workplace): boolean {
  return (
    room.travelDistanceKm != null &&
    room.travelTimeMin != null &&
    sameCoord(room.travelSrcLat, room.lat) &&
    sameCoord(room.travelSrcLng, room.lng) &&
    sameCoord(room.travelWorkLat, wp.lat) &&
    sameCoord(room.travelWorkLng, wp.lng)
  );
}

export type TravelStatus =
  | 'no-coords'
  | 'no-workplace'
  | 'loading'
  | 'ready'
  | 'error';

export interface TravelState {
  status: TravelStatus;
  distanceKm: number | null;
  timeMin: number | null;
  error: string | null;
  /** True when showing a cached value because a fresh fetch failed. */
  stale: boolean;
}

/**
 * Resolves a room's travel distance/time to the workplace.
 * - Uses the SQLite cache when room/workplace coords are unchanged (offline-friendly).
 * - Recomputes via OSRM only when coords change or no cache exists.
 * - On network failure, falls back to any cached value and flags it stale.
 */
export function useRoomTravel(db: SQLiteDatabase, room: Room | null): TravelState {
  const [state, setState] = React.useState<TravelState>({
    status: 'loading',
    distanceKm: null,
    timeMin: null,
    error: null,
    stale: false,
  });

  React.useEffect(() => {
    let active = true;
    (async () => {
      if (!room || !hasCoords(room)) {
        if (active) setState({ status: 'no-coords', distanceKm: null, timeMin: null, error: null, stale: false });
        return;
      }

      const wp = await getWorkplace(db);
      if (!active) return;

      if (!wp) {
        setState({
          status: 'no-workplace',
          distanceKm: room.travelDistanceKm,
          timeMin: room.travelTimeMin,
          error: null,
          stale: false,
        });
        return;
      }

      if (travelInputsUnchanged(room, wp)) {
        setState({
          status: 'ready',
          distanceKm: room.travelDistanceKm,
          timeMin: room.travelTimeMin,
          error: null,
          stale: false,
        });
        return;
      }

      // Inputs changed or never computed -> fetch fresh.
      setState({
        status: 'loading',
        distanceKm: room.travelDistanceKm,
        timeMin: room.travelTimeMin,
        error: null,
        stale: false,
      });

      try {
        const res = await getRoute(
          { lat: room.lat as number, lng: room.lng as number },
          { lat: wp.lat, lng: wp.lng }
        );
        await updateRoomTravel(db, room.id, {
          distanceKm: res.distanceKm,
          timeMin: res.timeMin,
          srcLat: room.lat as number,
          srcLng: room.lng as number,
          workLat: wp.lat,
          workLng: wp.lng,
        });
        if (!active) return;
        setState({
          status: 'ready',
          distanceKm: res.distanceKm,
          timeMin: res.timeMin,
          error: null,
          stale: false,
        });
      } catch (e) {
        if (!active) return;
        const msg = e instanceof NetworkError ? e.message : 'Could not calculate travel time.';
        setState({
          status: 'error',
          distanceKm: room.travelDistanceKm,
          timeMin: room.travelTimeMin,
          error: msg,
          stale: room.travelDistanceKm != null,
        });
      }
    })();

    return () => {
      active = false;
    };
    // Re-run when identity of the room or its coords change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, room?.id, room?.lat, room?.lng, room?.updatedAt]);

  return state;
}
