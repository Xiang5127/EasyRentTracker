export function formatDistance(km: number | null): string {
  if (km == null) return '—';
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

export function formatDuration(min: number | null): string {
  if (min == null) return '—';
  const total = Math.round(min);
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function formatMoney(amount: number | null): string {
  if (amount == null) return '—';
  return `RM ${amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

export function yesNo(v: boolean): string {
  return v ? 'Yes' : 'No';
}
