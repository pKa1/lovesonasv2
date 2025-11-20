// Utilities for working with IANA time zones without external deps
// Convert a local wall time in a given time zone to a UTC Date

export function getTimeZoneOffsetMinutes(atUtc: Date, timeZone: string): number {
  // Difference between the same UTC instant rendered in target tz vs UTC
  const utcParts = new Date(atUtc.toLocaleString("en-US", { timeZone: "UTC" }));
  const tzParts = new Date(atUtc.toLocaleString("en-US", { timeZone }));
  return Math.round((tzParts.getTime() - utcParts.getTime()) / 60000);
}

export function localDateTimeToUtc(year: number, monthZeroBased: number, day: number, hour: number, minute: number, timeZone: string): Date {
  // Start from wall time as if it were UTC, then subtract tz offset at that instant
  const naiveUtc = new Date(Date.UTC(year, monthZeroBased, day, hour, minute, 0, 0));
  const offset = getTimeZoneOffsetMinutes(naiveUtc, timeZone);
  return new Date(naiveUtc.getTime() - offset * 60000);
}

export function applyTimeOnDateInTz(baseLocalDate: Date, hour: number, minute: number, timeZone: string): Date {
  const y = baseLocalDate.getFullYear();
  const m = baseLocalDate.getMonth();
  const d = baseLocalDate.getDate();
  return localDateTimeToUtc(y, m, d, hour, minute, timeZone);
}

// Parse a local date-time string (e.g. "2025-10-21T19:00") in a specific IANA timezone
// and return the corresponding UTC Date. This avoids relying on the server's own TZ,
// which can differ between local dev and production.
export function parseLocalDateTimeString(value: string, timeZone: string): Date | null {
  if (!value) return null;
  const v = value.trim();

  // If the string already contains an explicit offset or Z, let the JS engine handle it.
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(v)) {
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }

  // Typical <input type="datetime-local"> format: "YYYY-MM-DDTHH:MM" (optionally with seconds)
  const m = v.match(
    /^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?$/
  );
  if (m) {
    const year = parseInt(m[1], 10);
    const monthZero = parseInt(m[2], 10) - 1;
    const day = parseInt(m[3], 10);
    const hour = parseInt(m[4], 10);
    const minute = parseInt(m[5], 10);
    const base = new Date(year, monthZero, day);
    return applyTimeOnDateInTz(base, hour, minute, timeZone);
  }

  // Fallback: last-resort parsing
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60000);
}

export function toYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}


