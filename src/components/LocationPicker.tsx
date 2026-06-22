import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { NumberField } from '@/components/form/Fields';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { geocodeSearch, type GeocodeResult } from '@/services/geocode';
import { NetworkError } from '@/services/http';

export interface LocationValue {
  address: string | null;
  lat: number | null;
  lng: number | null;
}

export function LocationPicker({
  address,
  lat,
  lng,
  onChange,
}: {
  address: string | null;
  lat: number | null;
  lng: number | null;
  onChange: (loc: LocationValue) => void;
}) {
  const theme = useTheme();
  const hasCoords = typeof lat === 'number' && typeof lng === 'number';

  const [query, setQuery] = React.useState(address ?? '');
  const [results, setResults] = React.useState<GeocodeResult[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Nominatim runs ONLY on this explicit press — never as-you-type.
  async function handleSearch() {
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const found = await geocodeSearch(q);
      if (found.length === 0) setError('No matches found. Try a different search.');
      setResults(found);
    } catch (e) {
      setError(e instanceof NetworkError ? e.message : 'Search failed. Try again.');
    } finally {
      setLoading(false);
    }
  }

  function pick(r: GeocodeResult) {
    // Cache the selected coords into the form; persisted to SQLite on save.
    onChange({ address: r.displayName, lat: r.lat, lng: r.lng });
    setQuery(r.displayName);
    setResults([]);
    setError(null);
  }

  return (
    <View>
      <Text style={[styles.label, { color: theme.textSecondary }]}>Address search</Text>
      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Condo name / street / area"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          returnKeyType="search"
          onSubmitEditing={handleSearch}
          style={[
            styles.input,
            { color: theme.text, borderColor: theme.border, backgroundColor: theme.background },
          ]}
        />
        <Pressable
          onPress={handleSearch}
          disabled={loading}
          style={[styles.searchBtn, { backgroundColor: theme.tint, opacity: loading ? 0.6 : 1 }]}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.searchBtnText}>Search</Text>}
        </Pressable>
      </View>

      {error ? <Text style={[styles.error, { color: theme.danger }]}>{error}</Text> : null}

      {results.length > 0 ? (
        <View style={[styles.results, { borderColor: theme.border }]}>
          {results.map((r, idx) => (
            <Pressable
              key={`${r.lat},${r.lng},${idx}`}
              onPress={() => pick(r)}
              style={[styles.resultItem, idx > 0 && { borderTopColor: theme.border, borderTopWidth: 1 }]}>
              <Text style={{ color: theme.text }} numberOfLines={2}>
                {r.displayName}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.coordRow}>
        <View style={styles.coordCol}>
          <NumberField
            label="Latitude"
            value={lat}
            onChangeValue={(v) => onChange({ address, lat: v, lng })}
            placeholder="3.1390"
          />
        </View>
        <View style={styles.coordCol}>
          <NumberField
            label="Longitude"
            value={lng}
            onChangeValue={(v) => onChange({ address, lat, lng: v })}
            placeholder="101.6869"
          />
        </View>
      </View>
      <Text style={[styles.status, { color: hasCoords ? theme.success : theme.textSecondary }]}>
        {hasCoords
          ? `Coordinates set (${lat?.toFixed(5)}, ${lng?.toFixed(5)})`
          : 'No coordinates yet — search an address or enter them manually.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', marginBottom: Spacing.one },
  searchRow: { flexDirection: 'row', gap: Spacing.two, alignItems: 'flex-start' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
    minHeight: 44,
  },
  searchBtn: {
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtnText: { color: '#fff', fontWeight: '600' },
  error: { fontSize: 13, marginTop: Spacing.one },
  results: {
    borderWidth: 1,
    borderRadius: 10,
    marginTop: Spacing.two,
    overflow: 'hidden',
  },
  resultItem: { padding: Spacing.three },
  coordRow: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.three },
  coordCol: { flex: 1 },
  status: { fontSize: 12, marginBottom: Spacing.two },
});
