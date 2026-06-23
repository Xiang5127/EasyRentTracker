import { Link, router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScoreBadge } from '@/components/RoomListItem';
import { PrimaryButton } from '@/components/form/Fields';
import { Fonts, Spacing } from '@/constants/theme';
import { countRooms, listRooms } from '@/db/rooms';
import type { Room } from '@/db/types';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney } from '@/lib/format';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [top, setTop] = React.useState<Room[]>([]);
  const [total, setTotal] = React.useState(0);

  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      (async () => {
        const [rooms, count] = await Promise.all([listRooms(db, { limit: 3 }), countRooms(db)]);
        if (!active) return;
        setTop(rooms);
        setTotal(count);
      })();
      return () => {
        active = false;
      };
    }, [db])
  );

  const othersCount = Math.max(0, total - top.length);

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>Top rooms</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        {total === 0 ? 'No rooms yet — add your first one.' : `${total} room${total === 1 ? '' : 's'} saved`}
      </Text>

      <View style={styles.grid}>
        {[0, 1, 2].map((idx) => {
          const room = top[idx];
          if (!room) return <EmptyTile key={idx} />;
          return <TopTile key={room.id} room={room} rank={idx + 1} />;
        })}
        <OthersTile count={othersCount} />
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Start Physical Viewing" onPress={() => router.push('/viewing')} />
        <PrimaryButton title="Add a room" variant="secondary" onPress={() => router.push('/room/new')} />
        <PrimaryButton title="Set workplace" variant="secondary" onPress={() => router.push('/settings')} />
      </View>
    </ScrollView>
  );
}

function TopTile({ room, rank }: { room: Room; rank: number }) {
  const theme = useTheme();
  return (
    <Link href={{ pathname: '/room/[id]', params: { id: String(room.id) } }} asChild>
      <Pressable style={[styles.tile, { backgroundColor: theme.tint, borderColor: theme.tint }]}>
        <View style={styles.tileTop}>
          <Text style={[styles.rank, { color: theme.accent }]}>#{rank}</Text>
          <ScoreBadge score={room.score} size={36} />
        </View>
        <Text style={[styles.tileTitle, { color: '#fff' }]} numberOfLines={2}>
          {room.title}
        </Text>
        <Text style={[styles.tileMeta, { color: 'rgba(255,255,255,0.7)' }]} numberOfLines={1}>
          {formatMoney(room.rentalFee)} / mo
        </Text>
      </Pressable>
    </Link>
  );
}

function OthersTile({ count }: { count: number }) {
  const theme = useTheme();
  return (
    <Link href="/rooms" asChild>
      <Pressable style={[styles.tile, { backgroundColor: theme.tint, borderColor: theme.tint }]}>
        <Text style={styles.othersTitle}>Others</Text>
        <Text style={styles.othersMeta}>
          {count} more room{count === 1 ? '' : 's'}
        </Text>
        <Text style={styles.othersMeta}>View all →</Text>
      </Pressable>
    </Link>
  );
}

function EmptyTile() {
  const theme = useTheme();
  return (
    <Link href="/room/new" asChild>
      <Pressable
        style={[styles.tile, styles.emptyTile, { borderColor: theme.border, backgroundColor: theme.background }]}>
        <Text style={{ color: theme.textSecondary }}>+ Add room</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.three, gap: Spacing.two },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 14, marginBottom: Spacing.two },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  tile: {
    width: '48%',
    minHeight: 120,
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  emptyTile: { alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed' },
  tileTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rank: { fontSize: 14, fontWeight: '700', fontFamily: Fonts?.mono, letterSpacing: 0.5 },
  tileTitle: { fontSize: 15, fontWeight: '700', marginTop: Spacing.one },
  tileMeta: { fontSize: 13 },
  othersTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginTop: Spacing.three },
  othersMeta: { color: '#fff', fontSize: 13, opacity: 0.95 },
  actions: { gap: Spacing.two, marginTop: Spacing.four },
});
