import type { BusyInterval, DayOverride, ScheduleSettings, WeeklyDay } from './types.js';
import { addDays, daysInMonth, hmToMin, isTimeStr, studioToMs, todayKey, weekdayOf } from './time.js';

export const DEFAULT_WEEKLY: WeeklyDay[] = [0, 1, 2, 3, 4, 5, 6].map((day) => ({
  day,
  open: true,
  start: '09:00',
  end: '20:00',
}));

export const DEFAULT_SETTINGS: ScheduleSettings = {
  weekly: DEFAULT_WEEKLY,
  slotStepMin: 30,
  bufferMin: 0,
  minNoticeMin: 120,
  horizonDays: 60,
  cancelNoticeMin: 120,
};

/** Рабочие часы на конкретную дату (null — выходной) */
export function workingHoursFor(
  dateKey: string,
  settings: ScheduleSettings,
  overrides: Map<string, DayOverride>
): { start: string; end: string } | null {
  const ov = overrides.get(dateKey);
  if (ov) {
    if (ov.closed) return null;
    if (ov.start && ov.end && isTimeStr(ov.start) && isTimeStr(ov.end) && hmToMin(ov.end) > hmToMin(ov.start)) {
      return { start: ov.start, end: ov.end };
    }
  }
  const wd = settings.weekly.find((w) => w.day === weekdayOf(dateKey));
  if (!wd || !wd.open) return null;
  if (!isTimeStr(wd.start) || !isTimeStr(wd.end) || hmToMin(wd.end) <= hmToMin(wd.start)) return null;
  return { start: wd.start, end: wd.end };
}

export interface SlotQuery {
  settings: ScheduleSettings;
  overrides: Map<string, DayOverride>;
  busy: BusyInterval[];
  durationMin: number;
  nowMs: number;
  /** Для админа: игнорировать ограничения по горизонту и минимальному времени до записи */
  ignoreLimits?: boolean;
}

/** Свободные времена начала на одну дату */
export function slotsForDay(dateKey: string, q: SlotQuery): string[] {
  const { settings, overrides, busy, durationMin, nowMs } = q;
  if (durationMin <= 0) return [];

  const today = todayKey(nowMs);
  if (!q.ignoreLimits) {
    if (dateKey < today) return [];
    if (dateKey > addDays(today, settings.horizonDays)) return [];
  }

  const hours = workingHoursFor(dateKey, settings, overrides);
  if (!hours) return [];

  const openMin = hmToMin(hours.start);
  const closeMin = hmToMin(hours.end);
  const step = Math.max(5, settings.slotStepMin);
  const earliest = q.ignoreLimits ? -Infinity : nowMs + settings.minNoticeMin * 60_000;
  const durMs = durationMin * 60_000;
  const bufMs = Math.max(0, settings.bufferMin) * 60_000;

  const result: string[] = [];
  for (let m = openMin; m + durationMin <= closeMin; m += step) {
    const hm = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const start = studioToMs(dateKey, hm);
    if (start < earliest) continue;
    const blockEnd = start + durMs + bufMs;
    const clash = busy.some((b) => start < b.endMs && b.startMs < blockEnd);
    if (!clash) result.push(hm);
  }
  return result;
}

/** Свободные времена на каждый день месяца */
export function slotsForMonth(monthKey: string, q: SlotQuery): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const day of daysInMonth(monthKey)) {
    out[day] = slotsForDay(day, q);
  }
  return out;
}

export function sanitizeWeekly(input: unknown): WeeklyDay[] | null {
  if (!Array.isArray(input) || input.length !== 7) return null;
  const out: WeeklyDay[] = [];
  for (let day = 0; day < 7; day++) {
    const raw = input.find((x) => x && typeof x === 'object' && (x as WeeklyDay).day === day) as
      | WeeklyDay
      | undefined;
    if (!raw) return null;
    if (!isTimeStr(raw.start) || !isTimeStr(raw.end)) return null;
    if (raw.open && hmToMin(raw.end) <= hmToMin(raw.start)) return null;
    out.push({ day, open: Boolean(raw.open), start: raw.start, end: raw.end });
  }
  return out;
}
