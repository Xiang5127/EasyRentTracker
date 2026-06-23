import React from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    type TextInputProps,
    View,
} from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Field({
  label,
  hint,
  children,
}: {
  label?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      {label ? <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text> : null}
      {children}
      {hint ? <Text style={[styles.hint, { color: theme.textSecondary }]}>{hint}</Text> : null}
    </View>
  );
}

export function TextField({
  label,
  hint,
  value,
  onChangeText,
  ...rest
}: {
  label?: string;
  hint?: string;
  value: string;
  onChangeText: (t: string) => void;
} & Omit<TextInputProps, 'value' | 'onChangeText'>) {
  const theme = useTheme();
  return (
    <Field label={label} hint={hint}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.input,
          { color: theme.text, borderColor: theme.border, backgroundColor: theme.background },
        ]}
        {...rest}
      />
    </Field>
  );
}

export function NumberField({
  label,
  hint,
  value,
  onChangeValue,
  placeholder,
}: {
  label?: string;
  hint?: string;
  value: number | null;
  onChangeValue: (v: number | null) => void;
  placeholder?: string;
}) {
  const theme = useTheme();
  const [text, setText] = React.useState(value === null ? '' : String(value));

  React.useEffect(() => {
    const next = value === null ? '' : String(value);
    setText((prev) => (parseLocal(prev) === value ? prev : next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function handle(t: string) {
    setText(t);
    const cleaned = t.replace(/[^0-9.]/g, '');
    if (cleaned === '') return onChangeValue(null);
    const n = Number(cleaned);
    onChangeValue(Number.isFinite(n) ? n : null);
  }

  return (
    <Field label={label} hint={hint}>
      <TextInput
        value={text}
        onChangeText={handle}
        keyboardType="numeric"
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.input,
          { color: theme.text, borderColor: theme.border, backgroundColor: theme.background },
        ]}
      />
    </Field>
  );
}

function parseLocal(t: string): number | null {
  const cleaned = t.replace(/[^0-9.]/g, '');
  if (cleaned === '') return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function Toggle({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.toggleRow}>
      <Text style={[styles.toggleLabel, { color: theme.text }]}>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ true: theme.accent }} />
    </View>
  );
}

export function ChipSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  getLabel,
  allowDeselect,
}: {
  label?: string;
  options: readonly T[];
  value: T | null;
  onChange: (v: T | null) => void;
  getLabel?: (v: T) => string;
  allowDeselect?: boolean;
}) {
  const theme = useTheme();
  return (
    <Field label={label}>
      <View style={styles.chipWrap}>
        {options.map((opt) => {
          const selected = opt === value;
          return (
            <Pressable
              key={opt}
              onPress={() => onChange(selected && allowDeselect ? null : opt)}
              style={[
                styles.chip,
                {
                  borderColor: selected ? theme.tint : theme.border,
                  backgroundColor: selected ? theme.tint : theme.background,
                },
              ]}>
              <Text style={{ color: selected ? theme.accent : theme.text, fontSize: 14, fontFamily: Fonts?.mono }}>
                {getLabel ? getLabel(opt) : opt}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Field>
  );
}

export function PrimaryButton({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  const theme = useTheme();
  const bg =
    variant === 'primary' ? theme.tint : variant === 'danger' ? theme.danger : 'transparent';
  const fg = variant === 'secondary' ? theme.text : '#fff';
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.button,
        {
          backgroundColor: bg,
          borderColor: variant === 'secondary' ? theme.border : bg,
          opacity: isDisabled ? 0.5 : 1,
        },
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.one, marginBottom: Spacing.three },
  label: { fontSize: 13, fontWeight: '600' },
  hint: { fontSize: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
    minHeight: 44,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.three,
  },
  toggleLabel: { fontSize: 16 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
  },
  button: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
