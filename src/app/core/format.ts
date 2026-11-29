/** Small display helpers shared by the pages. */

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

export function money(v: number | null | undefined): string { return inr.format(v ?? 0); }

export function isoDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return isoDate(new Date(y, m - 1, d + days));
}

export function today(): string { return isoDate(new Date()); }

export function niceDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = iso.length === 10 ? new Date(iso + 'T00:00:00') : new Date(iso);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Joins a yyyy-mm-dd date and an hh:mm time into the API's local date-time format. */
export function localDateTime(date: string, time: string): string { return `${date}T${time}:00`; }

/** Hours from now until a local date-time (negative if it is in the past). */
export function hoursUntil(local: string): number { return (new Date(local).getTime() - Date.now()) / 3_600_000; }

/** 24-hour "10:00" time of a local date-time. */
export function niceTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function niceDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

const LABELS: Record<string, string> = { UPI: 'UPI', NET_BANKING: 'Net banking', IN_FLIGHT: 'In flight', MIDSIZE_JET: 'Midsize jet', LIGHT_JET: 'Light jet', HEAVY_JET: 'Heavy jet' };

export function label(v: string | null | undefined): string {
  if (!v) return '';
  if (LABELS[v]) return LABELS[v];
  return v.replace(/_/g, ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase());
}

export function newKey(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
