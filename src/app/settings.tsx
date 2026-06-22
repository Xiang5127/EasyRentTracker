import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';

import { LocationPicker } from '@/components/LocationPicker';
import { PrimaryButton } from '@/components/form/Fields';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getWorkplace, setWorkplace } from '@/db/settings';

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();

  const [label, setLabel] = React.useState<string | null>(null);
  const [lat, setLat] = React.useState<number | null>(null);
  const [lng, setLng] = React.useState<number | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    (async () => {
      const wp = await getWorkplace(db);
      if (!active || !wp) return;
      setLabel(wp.label);
      setLat(wp.lat);
      setLng(wp.lng);
    })();
    return () => {
      active = false;
    };
  }, [db]);

  async function handleSave() {
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      Alert.alert('Coordinates required', 'Set the workplace coordinates before saving.');
      return;
    }
    setSaving(true);
    try {
      await setWorkplace(db, { label: label?.trim() || 'Workplace', lat, lng });
      Alert.alert('Saved', 'Workplace updated. Travel times recalculate when you edit a room.');
      router.back();
    } catch (e) {
      console.error(e);
      Alert.alert('Save failed', 'Could not save the workplace location.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled">
      <Text style={[styles.title, { color: theme.text }]}>Workplace location</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Travel distance &amp; time for each room are measured from the room to this point.
      </Text>
      <LocationPicker
        address={label}
        lat={lat}
        lng={lng}
        onChange={(loc) => {
          setLabel(loc.address);
          setLat(loc.lat);
          setLng(loc.lng);
        }}
      />
      <PrimaryButton title="Save workplace" onPress={handleSave} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.three, paddingBottom: Spacing.six, gap: Spacing.two },
  title: { fontSize: 20, fontWeight: '700' },
  subtitle: { fontSize: 13, marginBottom: Spacing.two },
});
