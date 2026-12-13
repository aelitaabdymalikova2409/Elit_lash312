import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { ConfigError, pgErrorCode, q } from './db.js';
import { adminPassword, bearer, checkPassword, issueToken, verifyToken } from './auth.js';
import {
  activeFutureCountByPhone,
  busyBetween,
  getBooking,
  getSettings,
  insertBooking,
  listBlocks,
  listBookings,
  listOverrides,
  listServices,
  mapService,
  servicesByIds,
} from './repo.js';
import { slotsForDay, slotsForMonth, sanitizeWeekly, workingHoursFor } from '../shared/schedule.js';
import {
  addDays,
  dayStartMs,
  daysInMonth,
  hmToMin,
  isDateKey,
  isMonthKey,
  isTimeStr,
  studioToMs,
  todayKey,
} from '../shared/time.js';
import type { BookedService, BookingStatus, ClientBooking, DayOverride, DayStatus, Service } from '../shared/types.js';
import { BOOKING_STATUSES } from '../shared/types.js';

const DAY_MS = 86_400_000;

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message);
  }
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > 20_000) throw new HttpError(413, 'Слишком большой запрос.');
  if (!text) return {};
  try {
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch {
    // ниже
  }
  throw new HttpError(400, 'Некорректные данные запроса.');
}

function cleanText(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function cleanMultiline(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim().slice(0, max);
}

/** Нормализация телефона. Местные номера (0XXX XXX XXX / XXX XXX XXX) приводятся к +996. */
export function normalizePhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('0')) digits = `996${digits.slice(1)}`;
  else if (digits.length === 9) digits = `996${digits}`;
  if (digits.length < 10 || digits.length > 15) return null;
  if (digits.startsWith('996') && digits.length !== 12) return null;
  return `+${digits}`;
}

function parseIds(v: unknown): number[] {
  const list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : [];
  const ids = list.map((x) => Number(x)).filter((n) => Number.isInteger(n) && n > 0);
  return Array.from(new Set(ids)).slice(0, 10);
}

function summarize(services: Service[]) {
  const booked: BookedService[] = services.map((s) => ({
    id: s.id,
    name: s.nameRu,
    durationMin: s.durationMin,
    price: s.price,
    priceMax: s.priceMax,
    isAddon: s.isAddon,
  }));
  const durationMin = services.reduce((sum, s) => sum + s.durationMin, 0);
  const priceIncomplete = services.some((s) => s.price === null);
  const totalPrice = services.reduce((sum, s) => sum + (s.price ?? 0), 0);
  const hasRange = services.some((s) => s.priceMax !== null && s.price !== null && s.priceMax > s.price);
  const totalPriceMax = hasRange
    ? services.reduce((sum, s) => sum + (s.priceMax ?? s.price ?? 0), 0)
    : null;
  return { booked, durationMin, totalPrice, totalPriceMax, priceIncomplete };
}

async function loadScheduleContext(fromDay: string, toDay: string, excludeId?: number) {
  const [settings, overrides] = await Promise.all([getSettings(), listOverrides(fromDay, toDay)]);
  const busy = await busyBetween(dayStartMs(fromDay) - DAY_MS, dayStartMs(toDay) + 2 * DAY_MS, excludeId);
  return { settings, overrides: new Map(overrides.map((o) => [o.day, o])), busy };
}

function requireMainService(services: Service[]): void {
  if (!services.some((s) => !s.isAddon)) {
    throw new HttpError(400, 'Доплату нужно выбрать вместе с основной услугой.', 'need_main');
  }
}

function conflict(): HttpError {
  return new HttpError(409, 'К сожалению, это время только что заняли. Пожалуйста, выберите другое.', 'slot_taken');
}

// ───────────────────────── Публичные маршруты ─────────────────────────

async function getServicesPublic(): Promise<Response> {
  const services = await listServices(false);
  return json({ services });
}

async function getAvailability(url: URL, nowMs: number): Promise<Response> {
  const month = url.searchParams.get('month') || '';
  if (!isMonthKey(month)) throw new HttpError(400, 'Неверный месяц.');
  const ids = parseIds(url.searchParams.get('services') || '');
  const services = await servicesByIds(ids);
  const active = services.filter((s) => s.active);
  if (active.length === 0) throw new HttpError(400, 'Выберите хотя бы одну услугу.');
  requireMainService(active);
  const { durationMin } = summarize(active);

  const days = daysInMonth(month);
  const ctx = await loadScheduleContext(days[0], days[days.length - 1]);
  const slots = slotsForMonth(month, { ...ctx, durationMin, nowMs });
  const today = todayKey(nowMs);
  const horizonEnd = addDays(today, ctx.settings.horizonDays);
  const dayStatus: Record<string, DayStatus> = {};
  for (const day of days) {
    dayStatus[day] =
      day < today
        ? 'past'
        : day > horizonEnd
          ? 'beyond'
          : !workingHoursFor(day, ctx.settings, ctx.overrides)
            ? 'off'
            : slots[day].length === 0
              ? 'full'
              : 'open';
  }
  return json({ month, durationMin, today, horizonEnd, days: slots, dayStatus });
}

async function createBooking(request: Request, nowMs: number, asAdmin: boolean): Promise<Response> {
  const body = await readBody(request);

  // Скрытое поле-ловушка для спам-ботов
  if (!asAdmin && typeof body.website === 'string' && body.website.trim() !== '') {
    throw new HttpError(400, 'Не удалось оформить запись.');
  }

  const name = cleanText(body.name, 80);
  if (name.length < 2) throw new HttpError(400, 'Укажите имя.', 'name');
  const phone = normalizePhone(body.phone);
  if (!phone) throw new HttpError(400, 'Укажите корректный номер телефона.', 'phone');
  const comment = cleanMultiline(body.comment, 500) || null;

  const date = body.date;
  const time = body.time;
  if (!isDateKey(date) || !isTimeStr(time)) throw new HttpError(400, 'Выберите дату и время.');

  const ids = parseIds(body.serviceIds);
  const services = (await servicesByIds(ids)).filter((s) => asAdmin || s.active);
  if (services.length === 0 || services.length !== ids.length) {
    throw new HttpError(400, 'Выберите услугу из списка.');
  }
  requireMainService(services);
  const sum = summarize(services);

  const ctx = await loadScheduleContext(date, date);
  const startMs = studioToMs(date, time);
  const endMs = startMs + sum.durationMin * 60_000;
  const blockEndMs = endMs + ctx.settings.bufferMin * 60_000;

  if (asAdmin) {
    if (ctx.busy.some((b) => startMs < b.endMs && b.startMs < blockEndMs)) throw conflict();
  } else {
    // Повторная проверка на сервере: время должно быть свободным и в рабочих часах.
    const free = slotsForDay(date, { ...ctx, durationMin: sum.durationMin, nowMs });
    if (!free.includes(time)) throw conflict();
    if ((await activeFutureCountByPhone(phone, nowMs)) >= 3) {
      throw new HttpError(
        429,
        'На этот номер уже есть несколько активных записей. Свяжитесь со студией в WhatsApp.',
        'too_many'
      );
    }
  }

  let status: BookingStatus = 'new';
  if (asAdmin && typeof body.status === 'string' && BOOKING_STATUSES.includes(body.status as BookingStatus)) {
    status = body.status as BookingStatus;
  }

  // Секретный ключ для самостоятельной отмены: клиент получает его один раз, в базе — только хэш
  const cancelToken = asAdmin ? null : randomBytes(24).toString('base64url');

  try {
    const booking = await insertBooking({
      clientName: name,
      clientPhone: phone,
      comment,
      services: sum.booked,
      startMs,
      endMs,
      blockEndMs,
      totalPrice: sum.totalPrice,
      totalPriceMax: sum.totalPriceMax,
      priceIncomplete: sum.priceIncomplete,
      status,
      source: asAdmin ? 'admin' : 'online',
      cancelTokenHash: cancelToken ? hashToken(cancelToken) : null,
    });
    if (asAdmin) return json({ booking }, 201);
    // Клиенту возвращаем только сведения о его записи
    return json(
      {
        booking: {
          id: booking.id,
          clientName: booking.clientName,
          clientPhone: booking.clientPhone,
          services: booking.services,
          startMs: booking.startMs,
          endMs: booking.endMs,
          totalPrice: booking.totalPrice,
          totalPriceMax: booking.totalPriceMax,
          priceIncomplete: booking.priceIncomplete,
          status: booking.status,
        },
        cancelToken,
        cancelDeadlineMs: booking.startMs - ctx.settings.cancelNoticeMin * 60_000,
      },
      201
    );
  } catch (err) {
    if (pgErrorCode(err) === '23P01') throw conflict(); // пересечение интервалов
    throw err;
  }
}

// ───────────────────────── Отмена записи клиентом ─────────────────────────

function hashToken(token: string): string {
  return createHash('sha256').update(`elit-lash-cancel:${token}`).digest('hex');
}

/** Найти запись по номеру и секретному ключу из ссылки клиента */
async function bookingByToken(idRaw: unknown, tokenRaw: unknown) {
  const id = Number(idRaw);
  const token = typeof tokenRaw === 'string' ? tokenRaw.trim() : '';
  if (!Number.isInteger(id) || id <= 0 || token.length < 16 || token.length > 100) {
    throw new HttpError(404, 'Запись не найдена. Проверьте ссылку.', 'not_found');
  }
  const rows = await q(
    `SELECT id, client_name, services, status, cancelled_by, cancel_token_hash,
            total_price, total_price_max, price_incomplete,
            (extract(epoch from starts_at) * 1000)::bigint AS start_ms,
            (extract(epoch from ends_at) * 1000)::bigint AS end_ms
     FROM bookings WHERE id = $1`,
    [id]
  );
  const r = rows[0];
  const expected = Buffer.from(String(r?.cancel_token_hash ?? ''));
  const given = Buffer.from(hashToken(token));
  if (!r || expected.length !== given.length || !timingSafeEqual(expected, given)) {
    throw new HttpError(404, 'Запись не найдена. Проверьте ссылку.', 'not_found');
  }
  return r;
}

function toClientBooking(r: Record<string, any>, cancelNoticeMin: number, nowMs: number): ClientBooking {
  const startMs = Number(r.start_ms);
  const cancelDeadlineMs = startMs - cancelNoticeMin * 60_000;
  const status = r.status as BookingStatus;
  return {
    id: Number(r.id),
    clientName: r.client_name,
    services: typeof r.services === 'string' ? JSON.parse(r.services) : r.services,
    startMs,
    endMs: Number(r.end_ms),
    totalPrice: r.total_price === null ? null : Number(r.total_price),
    totalPriceMax: r.total_price_max === null ? null : Number(r.total_price_max),
    priceIncomplete: Boolean(r.price_incomplete),
    status,
    cancelledBy: r.cancelled_by === 'client' || r.cancelled_by === 'admin' ? r.cancelled_by : null,
    canCancel: (status === 'new' || status === 'confirmed') && nowMs <= cancelDeadlineMs,
    cancelDeadlineMs,
  };
}

async function getMyBooking(url: URL, nowMs: number): Promise<Response> {
  const r = await bookingByToken(url.searchParams.get('id'), url.searchParams.get('t'));
  const settings = await getSettings();
  return json({ booking: toClientBooking(r, settings.cancelNoticeMin, nowMs) });
}

async function cancelMyBooking(request: Request, nowMs: number): Promise<Response> {
  const body = await readBody(request);
  const r = await bookingByToken(body.id, body.t);
  const settings = await getSettings();
  const view = toClientBooking(r, settings.cancelNoticeMin, nowMs);
  if (view.status === 'cancelled') return json({ booking: view });
  if (view.status === 'completed') {
    throw new HttpError(409, 'Эта процедура уже завершена.', 'completed');
  }
  if (!view.canCancel) {
    throw new HttpError(409, 'Отменить онлайн уже нельзя — до записи осталось мало времени. Свяжитесь со студией.', 'too_late');
  }
  // Отменяем только активную запись; повторный запрос ничего не меняет
  await q(
    `UPDATE bookings SET status = 'cancelled', cancelled_by = 'client', cancelled_at = now(), updated_at = now()
     WHERE id = $1 AND status IN ('new','confirmed')`,
    [view.id]
  );
  const fresh = await bookingByToken(body.id, body.t);
  return json({ booking: toClientBooking(fresh, settings.cancelNoticeMin, nowMs) });
}

// ───────────────────────── Администратор ─────────────────────────

let lastFailedLogin = 0;

async function adminLogin(request: Request): Promise<Response> {
  if (!adminPassword()) {
    throw new HttpError(503, 'Пароль администратора не настроен (переменная ADMIN_PASSWORD в Vercel).', 'no_admin');
  }
  const body = await readBody(request);
  if (!checkPassword(body.password)) {
    // Небольшая задержка затрудняет подбор пароля
    const wait = Date.now() - lastFailedLogin < 5000 ? 2000 : 800;
    lastFailedLogin = Date.now();
    await new Promise((r) => setTimeout(r, wait));
    throw new HttpError(401, 'Неверный пароль.');
  }
  return json(issueToken());
}

function requireAdmin(request: Request): void {
  if (!verifyToken(bearer(request))) throw new HttpError(401, 'Требуется вход администратора.', 'auth');
}

function rangeFromQuery(url: URL): { fromMs: number; toMs: number } {
  const from = url.searchParams.get('from') || '';
  const to = url.searchParams.get('to') || '';
  if (!isDateKey(from) || !isDateKey(to) || to < from) throw new HttpError(400, 'Неверный период.');
  if (dayStartMs(to) - dayStartMs(from) > 400 * DAY_MS) throw new HttpError(400, 'Слишком большой период.');
  return { fromMs: dayStartMs(from), toMs: dayStartMs(to) + DAY_MS };
}

async function adminBookings(url: URL): Promise<Response> {
  const { fromMs, toMs } = rangeFromQuery(url);
  const [bookings, blocks] = await Promise.all([listBookings(fromMs, toMs), listBlocks(fromMs, toMs)]);
  return json({ bookings, blocks });
}

async function adminUpdateBooking(request: Request, url: URL): Promise<Response> {
  const id = Number(url.searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Неверная запись.');
  const current = await getBooking(id);
  if (!current) throw new HttpError(404, 'Запись не найдена.');
  const body = await readBody(request);

  const sets: string[] = [];
  const params: unknown[] = [];
  const add = (sqlFrag: string, value: unknown) => {
    params.push(value);
    sets.push(sqlFrag.replace('?', `$${params.length}`));
  };

  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !BOOKING_STATUSES.includes(body.status as BookingStatus)) {
      throw new HttpError(400, 'Неверный статус.');
    }
    add('status = ?', body.status);
    if (body.status === 'cancelled') {
      sets.push(`cancelled_by = 'admin'`, 'cancelled_at = now()');
    } else {
      sets.push('cancelled_by = NULL', 'cancelled_at = NULL');
    }
  }
  if (body.adminNote !== undefined) add('admin_note = ?', cleanMultiline(body.adminNote, 1000) || null);
  if (body.clientName !== undefined) {
    const n = cleanText(body.clientName, 80);
    if (n.length < 2) throw new HttpError(400, 'Укажите имя.');
    add('client_name = ?', n);
  }
  if (body.clientPhone !== undefined) {
    const p = normalizePhone(body.clientPhone);
    if (!p) throw new HttpError(400, 'Некорректный телефон.');
    add('client_phone = ?', p);
  }
  if (body.date !== undefined || body.time !== undefined) {
    if (!isDateKey(body.date) || !isTimeStr(body.time)) throw new HttpError(400, 'Укажите дату и время.');
    const settings = await getSettings();
    const duration = current.endMs - current.startMs;
    const startMs = studioToMs(body.date, body.time);
    const blocked = await listBlocks(startMs, startMs + duration);
    if (blocked.length > 0) throw new HttpError(409, 'Это время заблокировано в графике.', 'blocked');
    add('starts_at = to_timestamp(?::double precision / 1000)', startMs);
    add('ends_at = to_timestamp(?::double precision / 1000)', startMs + duration);
    add('block_end = to_timestamp(?::double precision / 1000)', startMs + duration + settings.bufferMin * 60_000);
  }
  if (sets.length === 0) return json({ booking: current });
  sets.push('updated_at = now()');
  params.push(id);
  try {
    await q(`UPDATE bookings SET ${sets.join(', ')} WHERE id = $${params.length}`, params);
  } catch (err) {
    if (pgErrorCode(err) === '23P01') {
      throw new HttpError(409, 'Это время пересекается с другой записью.', 'slot_taken');
    }
    throw err;
  }
  return json({ booking: await getBooking(id) });
}

async function adminSlots(url: URL, nowMs: number): Promise<Response> {
  const date = url.searchParams.get('date');
  const duration = Number(url.searchParams.get('duration'));
  const exclude = Number(url.searchParams.get('exclude')) || undefined;
  if (!isDateKey(date) || !Number.isInteger(duration) || duration <= 0 || duration > 720) {
    throw new HttpError(400, 'Неверные параметры.');
  }
  const ctx = await loadScheduleContext(date, date, exclude);
  const slots = slotsForDay(date, { ...ctx, durationMin: duration, nowMs, ignoreLimits: true });
  return json({ date, slots });
}

async function adminClients(): Promise<Response> {
  const rows = await q(
    `SELECT client_phone,
            (array_agg(client_name ORDER BY created_at DESC))[1] AS name,
            count(*)::int AS total,
            count(*) FILTER (WHERE status = 'completed')::int AS completed,
            count(*) FILTER (WHERE status = 'cancelled')::int AS cancelled,
            (extract(epoch from max(starts_at)) * 1000)::bigint AS last_ms,
            (extract(epoch from min(starts_at) FILTER (WHERE status IN ('new','confirmed') AND starts_at > now())) * 1000)::bigint AS next_ms,
            coalesce(sum(total_price) FILTER (WHERE status = 'completed'), 0)::int AS spent
     FROM bookings GROUP BY client_phone ORDER BY max(starts_at) DESC LIMIT 2000`
  );
  return json({
    clients: rows.map((r) => ({
      phone: r.client_phone,
      name: r.name,
      total: Number(r.total),
      completed: Number(r.completed),
      cancelled: Number(r.cancelled),
      lastMs: r.last_ms === null ? null : Number(r.last_ms),
      nextMs: r.next_ms === null ? null : Number(r.next_ms),
      spent: Number(r.spent),
    })),
  });
}

function parseServiceInput(body: Record<string, unknown>) {
  const nameRu = cleanText(body.nameRu, 120);
  if (nameRu.length < 2) throw new HttpError(400, 'Укажите название услуги.');
  const isAddon = Boolean(body.isAddon);
  const durationMin = Number(body.durationMin);
  const minDuration = isAddon ? 0 : 5;
  if (!Number.isInteger(durationMin) || durationMin < minDuration || durationMin > 720) {
    throw new HttpError(400, `Продолжительность — от ${minDuration} до 720 минут.`);
  }
  const priceOrNull = (v: unknown, label: string): number | null => {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0 || n > 10_000_000) throw new HttpError(400, `Неверная ${label}.`);
    return n;
  };
  const price = priceOrNull(body.price, 'цена');
  let priceMax = priceOrNull(body.priceMax, 'максимальная цена');
  if (price === null) priceMax = null;
  if (priceMax !== null && price !== null && priceMax <= price) priceMax = null;
  const image = cleanText(body.image, 500);
  if (image && !/^(\/|https:\/\/)/.test(image)) throw new HttpError(400, 'Ссылка на фото должна начинаться с https:// или /');
  const sortOrder = Number.isInteger(Number(body.sortOrder)) ? Number(body.sortOrder) : 0;
  return {
    nameRu,
    nameKy: cleanText(body.nameKy, 120),
    nameEn: cleanText(body.nameEn, 120),
    descriptionRu: cleanMultiline(body.descriptionRu, 600),
    durationMin,
    price,
    priceMax,
    image,
    sortOrder,
    active: body.active === undefined ? true : Boolean(body.active),
    isAddon,
  };
}

const SERVICE_RETURNING = `RETURNING id, slug, name_ru, name_ky, name_en, description_ru, duration_min, price, price_max, image, sort_order, active, is_addon`;

async function adminCreateService(request: Request): Promise<Response> {
  const s = parseServiceInput(await readBody(request));
  const rows = await q(
    `INSERT INTO services (name_ru, name_ky, name_en, description_ru, duration_min, price, price_max, image, sort_order, active, is_addon)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ${SERVICE_RETURNING}`,
    [s.nameRu, s.nameKy, s.nameEn, s.descriptionRu, s.durationMin, s.price, s.priceMax, s.image, s.sortOrder, s.active, s.isAddon]
  );
  return json({ service: mapService(rows[0]) }, 201);
}

async function adminUpdateService(request: Request, url: URL): Promise<Response> {
  const id = Number(url.searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Неверная услуга.');
  const s = parseServiceInput(await readBody(request));
  const rows = await q(
    `UPDATE services SET name_ru=$1, name_ky=$2, name_en=$3, description_ru=$4, duration_min=$5,
       price=$6, price_max=$7, image=$8, sort_order=$9, active=$10, is_addon=$11 WHERE id=$12 ${SERVICE_RETURNING}`,
    [s.nameRu, s.nameKy, s.nameEn, s.descriptionRu, s.durationMin, s.price, s.priceMax, s.image, s.sortOrder, s.active, s.isAddon, id]
  );
  if (!rows[0]) throw new HttpError(404, 'Услуга не найдена.');
  return json({ service: mapService(rows[0]) });
}

async function adminDeleteService(url: URL): Promise<Response> {
  const id = Number(url.searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Неверная услуга.');
  // В записях хранится копия услуги, поэтому удаление не затрагивает историю.
  await q(`DELETE FROM services WHERE id = $1`, [id]);
  return json({ ok: true });
}

async function adminSchedule(nowMs: number): Promise<Response> {
  const today = todayKey(nowMs);
  const [settings, overrides, blocks] = await Promise.all([
    getSettings(),
    listOverrides(addDays(today, -1), addDays(today, 400)),
    listBlocks(dayStartMs(today), dayStartMs(addDays(today, 400))),
  ]);
  return json({ settings, overrides, blocks });
}

async function adminUpdateSettings(request: Request): Promise<Response> {
  const body = await readBody(request);
  const weekly = sanitizeWeekly(body.weekly);
  if (!weekly) throw new HttpError(400, 'Проверьте рабочие часы: время окончания должно быть позже начала.');
  const int = (v: unknown, min: number, max: number, label: string) => {
    const n = Number(v);
    if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, `${label}: от ${min} до ${max}.`);
    return n;
  };
  const slotStepMin = int(body.slotStepMin, 5, 240, 'Шаг записи (мин)');
  const bufferMin = int(body.bufferMin, 0, 240, 'Перерыв между клиентами (мин)');
  const minNoticeMin = int(body.minNoticeMin, 0, 20160, 'Минимум до записи (мин)');
  const horizonDays = int(body.horizonDays, 1, 366, 'Запись вперёд (дней)');
  const cancelNoticeMin =
    body.cancelNoticeMin === undefined ? 120 : int(body.cancelNoticeMin, 0, 20160, 'Отмена клиентом не позднее (мин)');
  await q(
    `UPDATE settings SET weekly=$1::jsonb, slot_step_min=$2, buffer_min=$3, min_notice_min=$4, horizon_days=$5,
       cancel_notice_min=$6, updated_at=now() WHERE id=1`,
    [JSON.stringify(weekly), slotStepMin, bufferMin, minNoticeMin, horizonDays, cancelNoticeMin]
  );
  return json({ settings: await getSettings() });
}

async function adminPutOverride(request: Request): Promise<Response> {
  const body = await readBody(request);
  const day = body.day;
  if (!isDateKey(day)) throw new HttpError(400, 'Неверная дата.');
  const closed = Boolean(body.closed);
  let start: string | null = null;
  let end: string | null = null;
  if (!closed) {
    if (!isTimeStr(body.start) || !isTimeStr(body.end) || hmToMin(body.end) <= hmToMin(body.start)) {
      throw new HttpError(400, 'Укажите время работы: окончание позже начала.');
    }
    start = body.start;
    end = body.end;
  }
  const note = cleanText(body.note, 200) || null;
  await q(
    `INSERT INTO day_overrides (day, closed, start_time, end_time, note) VALUES ($1::date,$2,$3,$4,$5)
     ON CONFLICT (day) DO UPDATE SET closed=EXCLUDED.closed, start_time=EXCLUDED.start_time, end_time=EXCLUDED.end_time, note=EXCLUDED.note`,
    [day, closed, start, end, note]
  );
  const override: DayOverride = { day, closed, start, end, note };
  return json({ override });
}

async function adminCreateBlock(request: Request): Promise<Response> {
  const body = await readBody(request);
  const { date, start, end } = body;
  if (!isDateKey(date) || !isTimeStr(start) || !isTimeStr(end) || hmToMin(end) <= hmToMin(start)) {
    throw new HttpError(400, 'Укажите дату и время: окончание позже начала.');
  }
  const startMs = studioToMs(date, start);
  const endMs = studioToMs(date, end);
  const clash = await q(
    `SELECT client_name, (extract(epoch from starts_at) * 1000)::bigint AS s FROM bookings
     WHERE status IN ('new','confirmed')
       AND starts_at < to_timestamp($2::double precision / 1000)
       AND block_end > to_timestamp($1::double precision / 1000)
     ORDER BY starts_at LIMIT 1`,
    [startMs, endMs]
  );
  if (clash[0]) {
    throw new HttpError(
      409,
      `На это время есть запись (${clash[0].client_name}) — сначала перенесите или отмените её.`,
      'has_booking'
    );
  }
  const note = cleanText(body.note, 200) || null;
  const rows = await q(
    `INSERT INTO time_blocks (starts_at, ends_at, note)
     VALUES (to_timestamp($1::double precision / 1000), to_timestamp($2::double precision / 1000), $3)
     RETURNING id`,
    [startMs, endMs, note]
  );
  return json({ block: { id: Number(rows[0].id), startMs, endMs, note } }, 201);
}

async function adminDeleteBlock(url: URL): Promise<Response> {
  const id = Number(url.searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Неверная блокировка.');
  await q(`DELETE FROM time_blocks WHERE id = $1`, [id]);
  return json({ ok: true });
}

async function adminDeleteOverride(url: URL): Promise<Response> {
  const day = url.searchParams.get('day');
  if (!isDateKey(day)) throw new HttpError(400, 'Неверная дата.');
  await q(`DELETE FROM day_overrides WHERE day = $1::date`, [day]);
  return json({ ok: true });
}

// ───────────────────────── Маршрутизация ─────────────────────────

export async function handle(request: Request, nowMs: number = Date.now()): Promise<Response> {
  const url = new URL(request.url);
  const route = url.searchParams.get('r') || '';
  const method = request.method.toUpperCase();
  const key = `${method} ${route}`;

  try {
    switch (key) {
      case 'GET health': {
        let db = false;
        try {
          await q('SELECT 1 AS ok');
          db = true;
        } catch {
          db = false;
        }
        return json({ db, admin: Boolean(adminPassword()) });
      }
      case 'GET services':
        return await getServicesPublic();
      case 'GET availability':
        return await getAvailability(url, nowMs);
      case 'POST book':
        return await createBooking(request, nowMs, false);
      case 'GET my-booking':
        return await getMyBooking(url, nowMs);
      case 'POST cancel':
        return await cancelMyBooking(request, nowMs);
      case 'POST admin-login':
        return await adminLogin(request);
    }

    if (route.startsWith('admin-')) {
      requireAdmin(request);
      switch (key) {
        case 'GET admin-session':
          return json({ ok: true });
        case 'GET admin-bookings':
          return await adminBookings(url);
        case 'POST admin-booking':
          return await createBooking(request, nowMs, true);
        case 'PATCH admin-booking':
          return await adminUpdateBooking(request, url);
        case 'GET admin-slots':
          return await adminSlots(url, nowMs);
        case 'GET admin-clients':
          return await adminClients();
        case 'GET admin-services':
          return json({ services: await listServices(true) });
        case 'POST admin-service':
          return await adminCreateService(request);
        case 'PUT admin-service':
          return await adminUpdateService(request, url);
        case 'DELETE admin-service':
          return await adminDeleteService(url);
        case 'GET admin-schedule':
          return await adminSchedule(nowMs);
        case 'PUT admin-settings':
          return await adminUpdateSettings(request);
        case 'PUT admin-override':
          return await adminPutOverride(request);
        case 'DELETE admin-override':
          return await adminDeleteOverride(url);
        case 'POST admin-block':
          return await adminCreateBlock(request);
        case 'DELETE admin-block':
          return await adminDeleteBlock(url);
      }
    }
    return json({ error: 'Не найдено.' }, 404);
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message, code: err.code }, err.status);
    if (err instanceof ConfigError) return json({ error: err.message, code: 'no_db' }, 503);
    console.error('[api] error', err);
    return json({ error: 'Ошибка сервера. Попробуйте ещё раз.' }, 500);
  }
}
