// Время студии: Бишкек, UTC+6 (переход на летнее время в Кыргызстане не используется).
export const STUDIO_TZ_OFFSET_MIN = 360;
const OFFSET_MS = STUDIO_TZ_OFFSET_MIN * 60_000;
const DAY_MS = 86_400_000;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const MONTH_RE = /^(\d{4})-(\d{2})$/;

export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

export function isTimeStr(value: unknown): value is string {
  return typeof value === 'string' && TIME_RE.test(value);
}

export function isMonthKey(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const m = MONTH_RE.exec(value);
  return Boolean(m && +m[2] >= 1 && +m[2] <= 12);
}

/** 'HH:MM' -> минуты от полуночи */
export function hmToMin(hm: string): number {
  const [h, m] = hm.split(':').map(Number);
  return h * 60 + m;
}

export function minToHm(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Начало суток (в мс UTC) для даты по времени студии */
export function dayStartMs(dateKey: string): number {
  const [y, mo, d] = dateKey.split('-').map(Number);
  return Date.UTC(y, mo - 1, d) - OFFSET_MS;
}

/** Дата + 'HH:MM' по времени студии -> мс UTC */
export function studioToMs(dateKey: string, hm: string): number {
  return dayStartMs(dateKey) + hmToMin(hm) * 60_000;
}

/** мс UTC -> 'YYYY-MM-DD' по времени студии */
export function msToDateKey(ms: number): string {
  return new Date(ms + OFFSET_MS).toISOString().slice(0, 10);
}

/** мс UTC -> 'HH:MM' по времени студии */
export function msToHm(ms: number): string {
  return new Date(ms + OFFSET_MS).toISOString().slice(11, 16);
}

/** День недели (0 = воскресенье) для даты */
export function weekdayOf(dateKey: string): number {
  const [y, mo, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
}

export function addDays(dateKey: string, days: number): string {
  const [y, mo, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, d) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysInMonth(monthKey: string): string[] {
  const [y, mo] = monthKey.split('-').map(Number);
  const count = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const out: string[] = [];
  for (let d = 1; d <= count; d++) {
    out.push(`${monthKey}-${String(d).padStart(2, '0')}`);
  }
  return out;
}

export function todayKey(nowMs: number = Date.now()): string {
  return msToDateKey(nowMs);
}

export function shiftMonth(monthKey: string, delta: number): string {
  const [y, mo] = monthKey.split('-').map(Number);
  const d = new Date(Date.UTC(y, mo - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}
