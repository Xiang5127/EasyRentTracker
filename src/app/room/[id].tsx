import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScoreBadge } from '@/components/RoomListItem';
import { PrimaryButton } from '@/components/form/Fields';
import { Fonts, Spacing } from '@/constants/theme';
import { getRoom } from '@/db/rooms';
import { VIEWING_STATUS_LABELS, type Room } from '@/db/types';
import { useTheme } from '@/hooks/use-theme';
import { callPhone, openFacebook, openWhatsApp } from '@/lib/contact';
import { formatDistance, formatDuration, formatMoney, yesNo } from '@/lib/format';
import { useRoomTravel } from '@/lib/travel';

export default function RoomDetailsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const roomId = Number(id);

  const [room, setRoom] = React.useState<Room | null>(null);
  const [loading, setLoading] = React.useState(true);

  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      (async () => {
        setLoading(true);
        const r = await getRoom(db, roomId);
        if (!active) return;
        setRoom(r);
        setLoading(false);
      })();
      return () => {
        active = false;
      };
    }, [db, roomId])
  );

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!room) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Room not found.</Text>
      </View>
    );
  }

  const parkingText = !room.parkingAvailable
    ? 'Not available'
    : room.parkingIncluded
      ? 'Included (free)'
      : `${formatMoney(room.parkingFee)} / mo`;

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: theme.text }]}>{room.title}</Text>
          <Text style={{ color: theme.textSecondary }}>
            {[room.type, room.condoName].filter(Boolean).join(' · ') || 'No type set'}
          </Text>
          <Text style={[styles.status, { color: theme.accent }]}>
            {VIEWING_STATUS_LABELS[room.viewingStatus]}
            {room.viewingDate ? ` · ${room.viewingDate}` : ''}
          </Text>
        </View>
        <ScoreBadge score={room.score} size={56} />
      </View>

      <QuickActions room={room} />

      <Section title="Travel">
        <TravelRow room={room} />
      </Section>

      <Section title="Location">
        <Row label="Address" value={room.address} />
        <Row
          label="Coordinates"
          value={room.lat != null && room.lng != null ? `${room.lat.toFixed(5)}, ${room.lng.toFixed(5)}` : null}
        />
      </Section>

      <Section title="Fees">
        <Row label="Rent" value={`${formatMoney(room.rentalFee)} / mo`} />
        <Row label="Utilities included" value={yesNo(room.utilityIncluded)} />
        <Row label="WiFi" value={yesNo(room.wifi)} />
        <Row label="Utility notes" value={room.utilityNotes} />
        <Row label="Parking" value={parkingText} />
      </Section>

      <Section title="Room">
        <Row label="Bed size" value={room.bedSize} />
        <Row label="Air-conditioning" value={yesNo(room.aircond)} />
        <Row label="Furniture" value={room.furniture} />
      </Section>

      <Section title="Unit">
        <Row label="Rooms in unit" value={room.numRooms?.toString() ?? null} />
        <Row label="Toilets in unit" value={room.numToilets?.toString() ?? null} />
        <Row label="Floor level" value={room.floorLevel} />
        <Row label="Lift" value={yesNo(room.hasLift)} />
        <Row label="Facilities" value={room.facilities} />
      </Section>

      <Section title="Tenants & sharing">
        <Row label="Other tenants" value={room.numTenants?.toString() ?? null} />
        <Row label="Tenants info" value={room.tenantsInfo} />
        <Row label="Sharing toilet with" value={room.toiletSharePeople != null ? `${room.toiletSharePeople} people` : null} />
        <Row label="Share layout" value={room.shareLayout} />
      </Section>

      <Section title="Contact">
        <Row label="Name" value={room.contactName} />
        <Row label="Phone" value={room.contactPhone} />
        <Row label="Facebook" value={room.contactFb} />
        <Row label="Source" value={room.source} />
      </Section>

      {room.notes ? (
        <Section title="Notes">
          <Text style={{ color: theme.text }}>{room.notes}</Text>
        </Section>
      ) : null}

      <PrimaryButton
        title="Edit room"
        onPress={() => router.push({ pathname: '/room/edit/[id]', params: { id: String(room.id) } })}
      />
    </ScrollView>
  );
}

function QuickActions({ room }: { room: Room }) {
  const theme = useTheme();
  const actions: { label: string; onPress: () => void }[] = [];
  if (room.contactPhone) {
    actions.push({ label: 'Call', onPress: () => callPhone(room.contactPhone as string) });
    actions.push({ label: 'WhatsApp', onPress: () => openWhatsApp(room.contactPhone as string) });
  }
  if (room.contactFb) {
    actions.push({ label: 'Facebook', onPress: () => openFacebook(room.contactFb as string) });
  }
  if (actions.length === 0) return null;
  return (
    <View style={styles.actionsRow}>
      {actions.map((a) => (
        <Pressable
          key={a.label}
          onPress={a.onPress}
          style={[styles.actionBtn, { borderColor: theme.accent }]}>
          <Text style={{ color: theme.accent, fontWeight: '600', fontFamily: Fonts?.mono }}>{a.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.section, { borderColor: theme.border }]}>
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  const theme = useTheme();
  if (!value) return null;
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

function TravelRow({ room }: { room: Room }) {
  const db = useSQLiteContext();
  const theme = useTheme();
  const travel = useRoomTravel(db, room);

  if (travel.status === 'no-coords') {
    return <Text style={{ color: theme.textSecondary }}>Set coordinates to calculate travel.</Text>;
  }
  if (travel.status === 'no-workplace') {
    return <Text style={{ color: theme.textSecondary }}>Set your workplace in Settings to calculate travel.</Text>;
  }
  if (travel.status === 'loading' && travel.distanceKm == null) {
    return (
      <View style={styles.travelRow}>
        <ActivityIndicator />
        <Text style={{ color: theme.textSecondary }}>Calculating travel…</Text>
      </View>
    );
  }
  return (
    <View>
      <Text style={{ color: theme.text, fontSize: 16 }}>
        {formatDistance(travel.distanceKm)} · {formatDuration(travel.timeMin)} drive
        {travel.status === 'loading' ? ' (updating…)' : ''}
      </Text>
      {travel.status === 'error' ? (
        <Text style={{ color: theme.danger, fontSize: 12 }}>
          {travel.error}
          {travel.stale ? ' Showing last saved value.' : ''}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.three },
  title: { fontSize: 24, fontWeight: '800' },
  status: { fontSize: 13, fontWeight: '600', marginTop: Spacing.one, fontFamily: Fonts?.mono, letterSpacing: 0.5 },
  actionsRow: { flexDirection: 'row', gap: Spacing.two },
  actionBtn: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  section: { borderWidth: 1, borderRadius: 14, padding: Spacing.three, gap: Spacing.one },
  sectionTitle: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: Fonts?.mono },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three, paddingVertical: 2 },
  rowLabel: { fontSize: 14, flexShrink: 0 },
  rowValue: { fontSize: 14, flex: 1, textAlign: 'right' },
  travelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
});
