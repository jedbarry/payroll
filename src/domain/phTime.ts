// Philippines time is a fixed UTC+8 (no DST), so shifting the clock and
// reading UTC fields gives PH calendar values regardless of device timezone.
const PH_OFFSET_MS = 8 * 60 * 60 * 1000;

function phDate(d: Date): Date {
  return new Date(d.getTime() + PH_OFFSET_MS);
}

/** PH calendar year of the given instant (defaults to now). */
export function phYear(d: Date = new Date()): number {
  return phDate(d).getUTCFullYear();
}

/** PH calendar month index (0-11) of the given instant (defaults to now). */
export function phMonthIdx(d: Date = new Date()): number {
  return phDate(d).getUTCMonth();
}

/** e.g. "Sep 19, 2026" in PH time. */
export function formatPhDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    timeZone: 'Asia/Manila',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** e.g. "9/19/2026, 4:29:24 PM" in PH time. */
export function formatPhDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', { timeZone: 'Asia/Manila' });
}

/** e.g. "2026-09-19T16-29-24" in PH time (filename-safe, no milliseconds). */
export function phFileTimestamp(d: Date = new Date()): string {
  return phDate(d).toISOString().replace(/:/g, '-').replace(/\..+/, '');
}

/** e.g. "2026-09-19T16:29:24+08:00" in PH time. */
export function phIsoString(d: Date = new Date()): string {
  return phDate(d).toISOString().replace(/\..+/, '+08:00');
}
