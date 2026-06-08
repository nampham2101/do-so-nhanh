const TZ = 'Asia/Ho_Chi_Minh';

/** PostgreSQL DOW: 0=Sunday … 6=Saturday */
export function getDayOfWeek(date: string): number {
  const utc = new Date(`${date}T12:00:00Z`);
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(utc);
  const map: Record<string, number> = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
  };
  return map[weekday] ?? 0;
}

export function isProvinceScheduled(
  provinceSlug: string,
  date: string,
  schedule: ReadonlyMap<string, ReadonlySet<number>>,
): boolean {
  const days = schedule.get(provinceSlug);
  if (!days) return false;
  return days.has(getDayOfWeek(date));
}

/** Miền Nam ~16:10–16:45 */
export function isDrawingWindow(now = new Date()): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const total = hour * 60 + minute;
  return total >= 16 * 60 + 10 && total <= 16 * 60 + 45;
}

export function todayInVietnam(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
}
