import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import type { Room } from '@/db/types';
import { VIEWING_STATUS_LABELS } from '@/db/types';
import { useTheme } from '@/hooks/use-theme';
import { formatDistance, formatDuration, formatMoney } from '@/lib/format';

export function ScoreBadge({ score, size = 44 }: { score: number; size?: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  // Hue from red (0) to green (100).
  const hue = Math.round((clamped / 100) * 120);
  return (
    <View
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: `hsl(${hue}, 65%, 45%)` },
      ]}>
      <Text style={[styles.badgeText, { fontSize: size * 0.34 }]}>{clamped}</Text>
      <Text style={styles.badgeLabel}>pts</Text>
    </View>
  );
}

export function RoomListItem({ room, rank }: { room: Room; rank?: number }) {
  const theme = useTheme();
  return (
    <Link href={{ pathname: '/room/[id]', params: { id: String(room.id) } }} asChild>
      <Pressable
        style={[styles.row, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
        <ScoreBadge score={room.score} />
        <View style={styles.body}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {rank ? `#${rank}  ` : ''}
            {room.title}
          </Text>
          <Text style={[styles.meta, { color: theme.textSecondary }]} numberOfLines={1}>
            {[room.type, room.condoName].filter(Boolean).join(' · ') || 'No type'}
          </Text>
          <Text style={[styles.meta, { color: theme.textSecondary }]} numberOfLines={1}>
            {formatMoney(room.rentalFee)} / mo
            {room.travelTimeMin != null
              ? `  ·  ${formatDuration(room.travelTimeMin)} (${formatDistance(room.travelDistanceKm)})`
              : ''}
          </Text>
          <Text style={[styles.status, { color: theme.accent }]} numberOfLines={1}>
            {VIEWING_STATUS_LABELS[room.viewingStatus]}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1,
    borderRadius: 14,
    padding: Spacing.three,
  },
  body: { flex: 1, gap: 2 },
  title: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 13 },
  status: { fontSize: 12, fontWeight: '600', marginTop: 2, fontFamily: Fonts?.mono, letterSpacing: 0.5 },
  badge: { alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontWeight: '800' },
  badgeLabel: { color: '#fff', fontSize: 9, marginTop: -2, opacity: 0.9, fontFamily: Fonts?.mono },
});
