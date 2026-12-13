import { q, Row } from './db.js';
import type {
  BookedService,
  Booking,
  BookingStatus,
  BusyInterval,
  DayOverride,
  ScheduleSettings,
  Service,
  TimeBlock,
} from '../shared/types.js';
import { DEFAULT_SETTINGS, sanitizeWeekly } from '../shared/schedule.js';

const num = (v: unknown): number => Number(v);
const numOrNull = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
const json = <T>(v: unknown): T => (typeof v === 'string' ? JSON.parse(v) : v) as T;

export function mapService(r: Row): Service {
  return {
    id: num(r.id),
    slug: r.slug ?? null,
    nameRu: r.name_ru,
    nameKy: r.name_ky ?? '',
    nameEn: r.name_en ?? '',
    descriptionRu: r.description_ru ?? '',
    durationMin: num(r.duration_min),
    price: numOrNull(r.price),
    priceMax: numOrNull(r.price_max),
    image: r.image ?? '',
    sortOrder: num(r.sort_order),
    active: Boolean(r.active),
    isAddon: Boolean(r.is_addon),
  };
}

const SERVICE_COLS = `id, slug, name_ru, name_ky, name_en, description_ru, duration_min, price, price_max, image, sort_order, active, is_addon`;

export async function listServices(includeInactive: boolean): Promise<Service[]> {
  const rows = await q(
    `SELECT ${SERVICE_COLS} FROM services ${includeInactive ? '' : 'WHERE active'} ORDER BY sort_order, id`
  );
  return rows.map(mapService);
}

export async function servicesByIds(ids: number[]): Promise<Service[]> {
  if (ids.length === 0) return [];
  const rows = await q(`SELECT ${SERVICE_COLS} FROM services WHERE id = ANY($1::int[])`, [ids]);
  const map = new Map(rows.map((r) => [num(r.id), mapService(r)]));
  return ids.map((id) => map.get(id)).filter((s): s is Service => Boolean(s));
}

export async function getSettings(): Promise<ScheduleSettings> {
  const rows = await q(
    `SELECT weekly, slot_step_min, buffer_min, min_notice_min, horizon_days, cancel_notice_min FROM settings WHERE id = 1`
  );
  const r = rows[0];
  if (!r) return DEFAULT_SETTINGS;
  return {
    weekly: sanitizeWeekly(json(r.weekly)) ?? DEFAULT_SETTINGS.weekly,
    slotStepMin: num(r.slot_step_min),
    bufferMin: num(r.buffer_min),
    minNoticeMin: num(r.min_notice_min),
    horizonDays: num(r.horizon_days),
    cancelNoticeMin: r.cancel_notice_min === undefined || r.cancel_notice_min === null ? DEFAULT_SETTINGS.cancelNoticeMin : num(r.cancel_notice_min),
  };
}

export async function listOverrides(fromDay: string, toDay: string): Promise<DayOverride[]> {
  const rows = await q(
    `SELECT day::text AS day, closed, start_time, end_time, note FROM day_overrides
     WHERE day BETWEEN $1::date AND $2::date ORDER BY day`,
    [fromDay, toDay]
  );
  return rows.map((r) => ({
    day: String(r.day),
    closed: Boolean(r.closed),
    start: r.start_time ?? null,
    end: r.end_time ?? null,
    note: r.note ?? null,
  }));
}

export async function busyBetween(fromMs: number, toMs: number, excludeId?: number): Promise<BusyInterval[]> {
  const rows = await q(
    `SELECT (extract(epoch from starts_at) * 1000)::bigint AS s, (extract(epoch from block_end) * 1000)::bigint AS e
     FROM bookings
     WHERE status <> 'cancelled'
       AND starts_at < to_timestamp($2::double precision / 1000)
       AND block_end > to_timestamp($1::double precision / 1000)
       AND ($3::int IS NULL OR id <> $3::int)
     UNION ALL
     SELECT (extract(epoch from starts_at) * 1000)::bigint, (extract(epoch from ends_at) * 1000)::bigint
     FROM time_blocks
     WHERE starts_at < to_timestamp($2::double precision / 1000)
       AND ends_at > to_timestamp($1::double precision / 1000)`,
    [fromMs, toMs, excludeId ?? null]
  );
  return rows.map((r) => ({ startMs: num(r.s), endMs: num(r.e) }));
}

export async function listBlocks(fromMs: number, toMs: number): Promise<TimeBlock[]> {
  const rows = await q(
    `SELECT id, (extract(epoch from starts_at) * 1000)::bigint AS s, (extract(epoch from ends_at) * 1000)::bigint AS e, note
     FROM time_blocks
     WHERE starts_at < to_timestamp($2::double precision / 1000)
       AND ends_at > to_timestamp($1::double precision / 1000)
     ORDER BY starts_at`,
    [fromMs, toMs]
  );
  return rows.map((r) => ({ id: num(r.id), startMs: num(r.s), endMs: num(r.e), note: r.note ?? null }));
}

const BOOKING_COLS = `id, client_name, client_phone, comment, services,
  (extract(epoch from starts_at) * 1000)::bigint AS start_ms,
  (extract(epoch from ends_at) * 1000)::bigint AS end_ms,
  total_price, total_price_max, price_incomplete, status, admin_note, source, cancelled_by,
  (extract(epoch from created_at) * 1000)::bigint AS created_ms`;

export function mapBooking(r: Row): Booking {
  return {
    id: num(r.id),
    clientName: r.client_name,
    clientPhone: r.client_phone,
    comment: r.comment ?? null,
    services: json<BookedService[]>(r.services),
    startMs: num(r.start_ms),
    endMs: num(r.end_ms),
    totalPrice: numOrNull(r.total_price),
    totalPriceMax: numOrNull(r.total_price_max),
    priceIncomplete: Boolean(r.price_incomplete),
    status: r.status as BookingStatus,
    adminNote: r.admin_note ?? null,
    createdMs: num(r.created_ms),
    source: r.source === 'admin' ? 'admin' : 'online',
    cancelledBy: r.cancelled_by === 'client' || r.cancelled_by === 'admin' ? r.cancelled_by : null,
  };
}

export async function listBookings(fromMs: number, toMs: number): Promise<Booking[]> {
  const rows = await q(
    `SELECT ${BOOKING_COLS} FROM bookings
     WHERE starts_at >= to_timestamp($1::double precision / 1000)
       AND starts_at < to_timestamp($2::double precision / 1000)
     ORDER BY starts_at`,
    [fromMs, toMs]
  );
  return rows.map(mapBooking);
}

export async function getBooking(id: number): Promise<Booking | null> {
  const rows = await q(`SELECT ${BOOKING_COLS} FROM bookings WHERE id = $1`, [id]);
  return rows[0] ? mapBooking(rows[0]) : null;
}

export interface NewBooking {
  clientName: string;
  clientPhone: string;
  comment: string | null;
  services: BookedService[];
  startMs: number;
  endMs: number;
  blockEndMs: number;
  totalPrice: number | null;
  totalPriceMax: number | null;
  priceIncomplete: boolean;
  status: BookingStatus;
  source: 'online' | 'admin';
  cancelTokenHash?: string | null;
}

export async function insertBooking(b: NewBooking): Promise<Booking> {
  const rows = await q(
    `INSERT INTO bookings (client_name, client_phone, comment, services, starts_at, ends_at, block_end,
        total_price, total_price_max, price_incomplete, status, source, cancel_token_hash)
     VALUES ($1, $2, $3, $4::jsonb,
        to_timestamp($5::double precision / 1000), to_timestamp($6::double precision / 1000),
        to_timestamp($7::double precision / 1000), $8, $9, $10, $11, $12, $13)
     RETURNING ${BOOKING_COLS}`,
    [
      b.clientName,
      b.clientPhone,
      b.comment,
      JSON.stringify(b.services),
      b.startMs,
      b.endMs,
      b.blockEndMs,
      b.totalPrice,
      b.totalPriceMax,
      b.priceIncomplete,
      b.status,
      b.source,
      b.cancelTokenHash ?? null,
    ]
  );
  return mapBooking(rows[0]);
}

export async function activeFutureCountByPhone(phone: string, nowMs: number): Promise<number> {
  const rows = await q(
    `SELECT count(*)::int AS n FROM bookings
     WHERE client_phone = $1 AND status IN ('new','confirmed')
       AND starts_at > to_timestamp($2::double precision / 1000)`,
    [phone, nowMs]
  );
  return num(rows[0]?.n ?? 0);
}
