export interface BannerSchedule {
  start_date?: string;
  start_time?: string;
  end_date?: string;
  end_time?: string;
}

interface ScheduledBanner {
  status?: string;
  schedule?: BannerSchedule | null;
}

// The admin enters dates and times in IST, regardless of a visitor's timezone.
const IST_OFFSET_MS = 330 * 60 * 1000;

function parseScheduleTime(date?: string, time?: string): number {
  if (typeof date !== "string" || typeof time !== "string") return NaN;
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const timeMatch = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time);
  if (!dateMatch || !timeMatch) return NaN;

  const [, year, month, day] = dateMatch.map(Number);
  const [, hour, minute, seconds = 0] = timeMatch.map((part) =>
    part === undefined ? 0 : Number(part),
  );
  const instant = new Date(Date.UTC(year, month - 1, day, hour, minute, seconds));
  if (
    instant.getUTCFullYear() !== year ||
    instant.getUTCMonth() !== month - 1 ||
    instant.getUTCDate() !== day ||
    instant.getUTCHours() !== hour ||
    instant.getUTCMinutes() !== minute ||
    instant.getUTCSeconds() !== seconds
  ) {
    return NaN;
  }
  return instant.getTime() - IST_OFFSET_MS;
}

function getScheduleWindow(schedule?: BannerSchedule | null) {
  if (
    !schedule ||
    ![schedule.start_date, schedule.start_time, schedule.end_date, schedule.end_time].some(Boolean)
  ) {
    return { start: -Infinity, end: Infinity };
  }

  const start = parseScheduleTime(schedule.start_date, schedule.start_time);
  const end = parseScheduleTime(schedule.end_date, schedule.end_time);
  return Number.isFinite(start) && Number.isFinite(end) && end > start
    ? { start, end }
    : null;
}

export function isBannerVisible(banner: ScheduledBanner, now: number): boolean {
  if (banner.status !== "Active") return false;
  const window = getScheduleWindow(banner.schedule);
  return window !== null && now >= window.start && now < window.end;
}

export function getNextBannerChangeAt(
  banners: ScheduledBanner[],
  now: number,
): number | null {
  let next = Infinity;
  for (const banner of banners) {
    if (banner.status !== "Active") continue;
    const window = getScheduleWindow(banner.schedule);
    if (!window) continue;
    if (window.start > now) next = Math.min(next, window.start);
    if (window.end > now) next = Math.min(next, window.end);
  }
  return Number.isFinite(next) ? next : null;
}
