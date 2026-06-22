import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { LocationPicker } from '@/components/LocationPicker';
import {
  ChipSelect,
  NumberField,
  PrimaryButton,
  TextField,
  Toggle,
} from '@/components/form/Fields';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  CONTACT_SOURCES,
  ROOM_TYPES,
  VIEWING_STATUS_LABELS,
  VIEWING_STATUSES,
  type RoomInput,
} from '@/db/types';

function SectionTitle({ children }: { children: string }) {
  const theme = useTheme();
  return <Text style={[styles.section, { color: theme.text }]}>{children}</Text>;
}

export function RoomForm({
  initial,
  submitLabel,
  onSubmit,
  onDelete,
  submitting,
}: {
  initial: RoomInput;
  submitLabel: string;
  onSubmit: (input: RoomInput) => void;
  onDelete?: () => void;
  submitting?: boolean;
}) {
  const theme = useTheme();
  const [form, setForm] = React.useState<RoomInput>(initial);

  function update<K extends keyof RoomInput>(key: K, value: RoomInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function setType(type: RoomInput['type']) {
    setForm((prev) => {
      // Landed property -> parking auto available + free.
      if (type === 'landed') {
        return { ...prev, type, parkingAvailable: true, parkingIncluded: true, parkingFee: 0 };
      }
      return { ...prev, type };
    });
  }

  function handleSubmit() {
    const score = Math.max(0, Math.min(100, Math.round(form.score || 0)));
    onSubmit({ ...form, title: form.title.trim(), score });
  }

  const isLanded = form.type === 'landed';
  const canSubmit = form.title.trim().length > 0;

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled">
      <SectionTitle>Basics</SectionTitle>
      <TextField
        label="Title *"
        value={form.title}
        onChangeText={(t) => update('title', t)}
        placeholder="e.g. Master room @ Sunway condo"
      />
      <ChipSelect
        label="Type"
        options={ROOM_TYPES}
        value={form.type}
        onChange={setType}
        allowDeselect
      />
      <TextField
        label="Condo / building name"
        value={form.condoName ?? ''}
        onChangeText={(t) => update('condoName', t || null)}
      />

      <SectionTitle>Location</SectionTitle>
      <LocationPicker
        address={form.address}
        lat={form.lat}
        lng={form.lng}
        onChange={(loc) => setForm((prev) => ({ ...prev, ...loc }))}
      />

      <SectionTitle>Contact</SectionTitle>
      <ChipSelect
        label="Source"
        options={CONTACT_SOURCES}
        value={form.source}
        onChange={(v) => update('source', v)}
        allowDeselect
      />
      <TextField
        label="Contact name"
        value={form.contactName ?? ''}
        onChangeText={(t) => update('contactName', t || null)}
      />
      <TextField
        label="Phone"
        value={form.contactPhone ?? ''}
        onChangeText={(t) => update('contactPhone', t || null)}
        keyboardType="phone-pad"
        placeholder="e.g. 0123456789"
      />
      <TextField
        label="Facebook handle / link"
        value={form.contactFb ?? ''}
        onChangeText={(t) => update('contactFb', t || null)}
        autoCapitalize="none"
      />

      <SectionTitle>Room details</SectionTitle>
      <TextField
        label="Bed size"
        value={form.bedSize ?? ''}
        onChangeText={(t) => update('bedSize', t || null)}
        placeholder="single / queen / king"
      />
      <Toggle label="Air-conditioning" value={form.aircond} onValueChange={(v) => update('aircond', v)} />
      <TextField
        label="Furniture"
        value={form.furniture ?? ''}
        onChangeText={(t) => update('furniture', t || null)}
        placeholder="wardrobe, study table, ..."
        multiline
      />

      <SectionTitle>Unit details</SectionTitle>
      <NumberField label="Total rooms in unit" value={form.numRooms} onChangeValue={(v) => update('numRooms', v)} />
      <NumberField label="Total toilets in unit" value={form.numToilets} onChangeValue={(v) => update('numToilets', v)} />
      <TextField
        label="Floor level"
        value={form.floorLevel ?? ''}
        onChangeText={(t) => update('floorLevel', t || null)}
        placeholder="e.g. 12th"
      />
      <Toggle label="Lift available" value={form.hasLift} onValueChange={(v) => update('hasLift', v)} />
      <TextField
        label="Facilities"
        value={form.facilities ?? ''}
        onChangeText={(t) => update('facilities', t || null)}
        placeholder="pool, gym, security, ..."
        multiline
      />

      <SectionTitle>Fees</SectionTitle>
      <NumberField label="Rental fee (per month)" value={form.rentalFee} onChangeValue={(v) => update('rentalFee', v)} />
      <Toggle
        label="Utilities included"
        value={form.utilityIncluded}
        onValueChange={(v) => update('utilityIncluded', v)}
      />
      <Toggle label="WiFi" value={form.wifi} onValueChange={(v) => update('wifi', v)} />
      <TextField
        label="Utility notes"
        value={form.utilityNotes ?? ''}
        onChangeText={(t) => update('utilityNotes', t || null)}
        placeholder="shared bill? aircond self-meter?"
        multiline
      />

      <SectionTitle>Parking</SectionTitle>
      {isLanded ? (
        <Text style={[styles.note, { color: theme.textSecondary }]}>
          Landed property — parking auto-set to available &amp; free. Adjust below if needed.
        </Text>
      ) : null}
      <Toggle
        label="Parking available"
        value={form.parkingAvailable}
        onValueChange={(v) => update('parkingAvailable', v)}
      />
      <Toggle
        label="Parking included (free)"
        value={form.parkingIncluded}
        onValueChange={(v) => update('parkingIncluded', v)}
      />
      {!form.parkingIncluded && form.parkingAvailable ? (
        <NumberField
          label="Parking fee (per month)"
          value={form.parkingFee}
          onChangeValue={(v) => update('parkingFee', v)}
        />
      ) : null}

      <SectionTitle>Tenants &amp; sharing</SectionTitle>
      <NumberField label="Other tenants count" value={form.numTenants} onChangeValue={(v) => update('numTenants', v)} />
      <TextField
        label="Tenants info"
        value={form.tenantsInfo ?? ''}
        onChangeText={(t) => update('tenantsInfo', t || null)}
        placeholder="race? couple? foreigner?"
        multiline
      />
      <NumberField
        label="People sharing your toilet"
        value={form.toiletSharePeople}
        onChangeValue={(v) => update('toiletSharePeople', v)}
      />
      <TextField
        label="Share layout"
        value={form.shareLayout ?? ''}
        onChangeText={(t) => update('shareLayout', t || null)}
        placeholder="e.g. 3 rooms share 2 toilets"
      />

      <SectionTitle>Tracking</SectionTitle>
      <ChipSelect
        label="Viewing status"
        options={VIEWING_STATUSES}
        value={form.viewingStatus}
        onChange={(v) => update('viewingStatus', v ?? 'not_contacted')}
        getLabel={(v) => VIEWING_STATUS_LABELS[v]}
      />
      <TextField
        label="Viewing appointment"
        value={form.viewingDate ?? ''}
        onChangeText={(t) => update('viewingDate', t || null)}
        placeholder="YYYY-MM-DD HH:mm"
        autoCapitalize="none"
      />
      <NumberField
        label="Score (0-100)"
        hint="Your manual priority — higher ranks higher on the leaderboard."
        value={form.score}
        onChangeValue={(v) => update('score', v ?? 0)}
      />

      <SectionTitle>Notes</SectionTitle>
      <TextField
        label="Other notes"
        value={form.notes ?? ''}
        onChangeText={(t) => update('notes', t || null)}
        multiline
        style={{ minHeight: 96 }}
      />

      <View style={styles.actions}>
        <PrimaryButton
          title={submitLabel}
          onPress={handleSubmit}
          loading={submitting}
          disabled={!canSubmit}
        />
        {onDelete ? (
          <PrimaryButton title="Delete room" variant="danger" onPress={onDelete} />
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.three, paddingBottom: Spacing.six },
  section: { fontSize: 18, fontWeight: '700', marginTop: Spacing.three, marginBottom: Spacing.two },
  note: { fontSize: 13, marginBottom: Spacing.two },
  actions: { gap: Spacing.two, marginTop: Spacing.four },
});
