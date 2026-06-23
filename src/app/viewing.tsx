import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MapView, type MapMarker } from '@/components/MapView';
import { PrimaryButton } from '@/components/form/Fields';
import { Fonts, Spacing } from '@/constants/theme';
import { listRooms } from '@/db/rooms';
import type { Room } from '@/db/types';
import { useTheme } from '@/hooks/use-theme';
import { formatDistance, formatDuration } from '@/lib/format';
import { NetworkError } from '@/services/http';
import { getTrip } from '@/services/routing';

interface RouteData {
  orderedRooms: Room[];
  markers: MapMarker[];
  geometry: [number, number][];
  distanceKm: number;
  timeMin: number;
}

export default function ViewingScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();

  const [rooms, setRooms] = React.useState<Room[]>([]);
  const [selected, setSelected] = React.useState<number[]>([]);
  const [startId, setStartId] = React.useState<number | null>(null);
  const [endId, setEndId] = React.useState<number | null>(null);
  const [route, setRoute] = React.useState<RouteData | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      (async () => {
        const all = await listRooms(db, { sortBy: 'score', sortDir: 'DESC' });
        if (!active) return;
        setRooms(all.filter((r) => r.lat != null && r.lng != null));
      })();
      return () => {
        active = false;
      };
    }, [db])
  );

  function toggle(id: number) {
    setRoute(null);
    setError(null);
    setSelected((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      // Keep start/end valid.
      setStartId((s) => (s != null && next.includes(s) ? s : next[0] ?? null));
      setEndId((e) => (e != null && next.includes(e) ? e : next[next.length - 1] ?? null));
      return next;
    });
  }

  async function calculate() {
    setError(null);
    if (selected.length < 2 || startId == null || endId == null || startId === endId) {
      setError('Select at least 2 rooms with different start and end points.');
      return;
    }
    const byId = new Map(rooms.map((r) => [r.id, r]));
    const middle = selected.filter((id) => id !== startId && id !== endId);
    const orderedIds = [startId, ...middle, endId];
    const points = orderedIds.map((id) => {
      const r = byId.get(id)!;
      return { lat: r.lat as number, lng: r.lng as number };
    });

    setLoading(true);
    try {
      const trip = await getTrip(points);
      const orderedRooms = trip.orderedIndices.map((i) => byId.get(orderedIds[i])!);
      const markers: MapMarker[] = orderedRooms.map((r, idx) => ({
        lat: r.lat as number,
        lng: r.lng as number,
        label: r.title,
        order: idx + 1,
        kind: idx === 0 ? 'start' : idx === orderedRooms.length - 1 ? 'end' : 'stop',
      }));
      setRoute({
        orderedRooms,
        markers,
        geometry: trip.geometry,
        distanceKm: trip.distanceKm,
        timeMin: trip.timeMin,
      });
    } catch (e) {
      setError(e instanceof NetworkError ? e.message : 'Could not calculate the route. Try again.');
    } finally {
      setLoading(false);
    }
  }

  if (route) {
    return (
      <View style={[styles.flex, { backgroundColor: theme.background }]}>
        <View style={styles.mapWrap}>
          <MapView markers={route.markers} route={route.geometry} />
        </View>
        <View style={styles.summary}>
          <Text style={[styles.summaryText, { color: theme.text }]}>
            {formatDistance(route.distanceKm)} · {formatDuration(route.timeMin)} · {route.orderedRooms.length} stops
          </Text>
          <ScrollView style={styles.orderList}>
            {route.orderedRooms.map((r, idx) => (
              <Text key={r.id} style={{ color: theme.text, paddingVertical: 2 }}>
                {idx + 1}. {r.title}
                {idx === 0 ? '  (start)' : idx === route.orderedRooms.length - 1 ? '  (end)' : ''}
              </Text>
            ))}
          </ScrollView>
          <PrimaryButton title="Edit selection" variant="secondary" onPress={() => setRoute(null)} />
        </View>
      </View>
    );
  }

  if (rooms.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>
          No rooms with coordinates yet. Add rooms and set their location to plan a viewing route.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.hint, { color: theme.textSecondary }]}>
        Select rooms to visit, choose a start and end, then optimize the route.
      </Text>

      {rooms.map((r) => {
        const isSel = selected.includes(r.id);
        return (
          <Pressable
            key={r.id}
            onPress={() => toggle(r.id)}
            style={[
              styles.item,
              { borderColor: isSel ? theme.accent : theme.border, backgroundColor: isSel ? theme.backgroundElement : theme.background },
            ]}>
            <View style={[styles.checkbox, { borderColor: isSel ? theme.accent : theme.border, backgroundColor: isSel ? theme.accent : 'transparent' }]}>
              {isSel ? <Text style={styles.check}>✓</Text> : null}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '600' }} numberOfLines={1}>
                {r.title}
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: 12 }} numberOfLines={1}>
                {[r.type, r.condoName].filter(Boolean).join(' · ') || '—'}
              </Text>
            </View>
          </Pressable>
        );
      })}

      {selected.length >= 2 ? (
        <View style={styles.endpoints}>
          <EndpointPicker
            title="Start"
            rooms={rooms.filter((r) => selected.includes(r.id))}
            value={startId}
            onChange={setStartId}
          />
          <EndpointPicker
            title="End"
            rooms={rooms.filter((r) => selected.includes(r.id))}
            value={endId}
            onChange={setEndId}
          />
        </View>
      ) : null}

      {error ? <Text style={{ color: theme.danger }}>{error}</Text> : null}

      <PrimaryButton
        title={loading ? 'Optimizing…' : `Optimize route (${selected.length})`}
        onPress={calculate}
        loading={loading}
        disabled={selected.length < 2}
      />
    </ScrollView>
  );
}

function EndpointPicker({
  title,
  rooms,
  value,
  onChange,
}: {
  title: string;
  rooms: Room[];
  value: number | null;
  onChange: (id: number) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ gap: Spacing.one }}>
      <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '600' }}>{title}</Text>
      <View style={styles.chipWrap}>
        {rooms.map((r) => {
          const sel = r.id === value;
          return (
            <Pressable
              key={r.id}
              onPress={() => onChange(r.id)}
              style={[styles.chip, { borderColor: sel ? theme.tint : theme.border, backgroundColor: sel ? theme.tint : 'transparent' }]}>
              <Text style={{ color: sel ? theme.accent : theme.text, fontSize: 13, fontFamily: Fonts?.mono }} numberOfLines={1}>
                {r.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
  container: { padding: Spacing.three, gap: Spacing.two, paddingBottom: Spacing.six },
  hint: { fontSize: 13, marginBottom: Spacing.one },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.three,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: { color: '#fff', fontWeight: '800' },
  endpoints: { gap: Spacing.three, marginTop: Spacing.two },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: { borderWidth: 1, borderRadius: 16, paddingHorizontal: Spacing.three, paddingVertical: 6, maxWidth: 200 },
  mapWrap: { flex: 1 },
  summary: { padding: Spacing.three, gap: Spacing.two, maxHeight: 260 },
  summaryText: { fontSize: 15, fontWeight: '700' },
  orderList: { maxHeight: 120 },
});
