import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { RoomListItem } from '@/components/RoomListItem';
import { ChipSelect } from '@/components/form/Fields';
import { Fonts, Spacing } from '@/constants/theme';
import { listRooms, type ListOptions } from '@/db/rooms';
import { ROOM_TYPES, VIEWING_STATUS_LABELS, VIEWING_STATUSES, type Room } from '@/db/types';
import { useTheme } from '@/hooks/use-theme';

type SortKey = NonNullable<ListOptions['sortBy']>;
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'score', label: 'Score' },
  { key: 'rental_fee', label: 'Rent' },
  { key: 'travel_time_min', label: 'Travel' },
  { key: 'created_at', label: 'Newest' },
];

export default function RoomsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();

  const [rooms, setRooms] = React.useState<Room[]>([]);
  const [options, setOptions] = React.useState<ListOptions>({ sortBy: 'score', sortDir: 'DESC' });
  const [showFilters, setShowFilters] = React.useState(false);

  const load = React.useCallback(async () => {
    const data = await listRooms(db, options);
    setRooms(data);
  }, [db, options]);

  useFocusEffect(
    React.useCallback(() => {
      load();
    }, [load])
  );

  function patch(p: Partial<ListOptions>) {
    setOptions((prev) => ({ ...prev, ...p }));
  }

  function toggleSort(key: SortKey) {
    // Rent/travel default ascending (cheaper/closer first); score/newest descending.
    const defaultDir: ListOptions['sortDir'] = key === 'rental_fee' || key === 'travel_time_min' ? 'ASC' : 'DESC';
    setOptions((prev) =>
      prev.sortBy === key
        ? { ...prev, sortDir: prev.sortDir === 'ASC' ? 'DESC' : 'ASC' }
        : { ...prev, sortBy: key, sortDir: defaultDir }
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search title / condo / address"
          placeholderTextColor={theme.textSecondary}
          defaultValue={options.search ?? ''}
          onSubmitEditing={(e) => patch({ search: e.nativeEvent.text || undefined })}
          returnKeyType="search"
          style={[styles.search, { color: theme.text, borderColor: theme.border }]}
        />
        <Pressable
          onPress={() => setShowFilters((s) => !s)}
          style={[styles.filterBtn, { borderColor: theme.border }]}>
          <Text style={{ color: theme.accent, fontWeight: '600' }}>{showFilters ? 'Hide' : 'Filters'}</Text>
        </Pressable>
      </View>

      <View style={styles.sortRow}>
        {SORTS.map((s) => {
          const active = options.sortBy === s.key;
          return (
            <Pressable
              key={s.key}
              onPress={() => toggleSort(s.key)}
              style={[
                styles.sortChip,
                { borderColor: active ? theme.tint : theme.border, backgroundColor: active ? theme.tint : 'transparent' },
              ]}>
              <Text style={{ color: active ? theme.accent : theme.text, fontSize: 13, fontFamily: Fonts?.mono }}>
                {s.label}
                {active ? (options.sortDir === 'ASC' ? ' ↑' : ' ↓') : ''}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {showFilters ? (
        <View style={styles.filters}>
          <ChipSelect
            label="Type"
            options={ROOM_TYPES}
            value={options.type ?? null}
            onChange={(v) => patch({ type: v ?? undefined })}
            allowDeselect
          />
          <ChipSelect
            label="Status"
            options={VIEWING_STATUSES}
            value={options.status ?? null}
            onChange={(v) => patch({ status: v ?? undefined })}
            getLabel={(v) => VIEWING_STATUS_LABELS[v]}
            allowDeselect
          />
          <View style={styles.toggleChips}>
            <FilterToggle
              label="Aircond"
              active={!!options.aircond}
              onPress={() => patch({ aircond: options.aircond ? undefined : true })}
            />
            <FilterToggle
              label="Parking"
              active={!!options.parkingAvailable}
              onPress={() => patch({ parkingAvailable: options.parkingAvailable ? undefined : true })}
            />
          </View>
        </View>
      ) : null}

      <FlatList
        data={rooms}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <RoomListItem room={item} rank={options.sortBy === 'score' ? index + 1 : undefined} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ color: theme.textSecondary, marginBottom: Spacing.two }}>No rooms match.</Text>
            <Pressable onPress={() => router.push('/room/new')}>
              <Text style={{ color: theme.accent, fontWeight: '600' }}>+ Add a room</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

function FilterToggle({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.sortChip,
        { borderColor: active ? theme.tint : theme.border, backgroundColor: active ? theme.tint : 'transparent' },
      ]}>
      <Text style={{ color: active ? theme.accent : theme.text, fontSize: 13, fontFamily: Fonts?.mono }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.three },
  searchRow: { flexDirection: 'row', gap: Spacing.two, marginBottom: Spacing.two },
  search: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    minHeight: 42,
  },
  filterBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    justifyContent: 'center',
  },
  sortRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginBottom: Spacing.two },
  sortChip: { borderWidth: 1, borderRadius: 16, paddingHorizontal: Spacing.three, paddingVertical: 6 },
  filters: { marginBottom: Spacing.two },
  toggleChips: { flexDirection: 'row', gap: Spacing.two },
  list: { gap: Spacing.two, paddingBottom: Spacing.six },
  empty: { alignItems: 'center', paddingVertical: Spacing.six },
});
