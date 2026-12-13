import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  Check,
  CheckCheck,
  Ban,
  Clock,
  List,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import type { Booking, BookingStatus, DayOverride, Service, TimeBlock } from '../../../shared/types';
import { daysInMonth, msToDateKey, msToHm, todayKey } from '../../../shared/time';
import { adminApi, ApiError } from '../api';
import { bookingTotalLabel, formatDateLong, formatDuration, formatPhone, servicePriceLabel } from '../format';
import { MonthCalendar } from '../MonthCalendar';
import { Btn, Card, ErrorLine, Field, inputCls, Modal, STATUS_LABEL, StatusBadge } from './ui';

type Filter = 'all' | BookingStatus;

export function BookingsTab({ onAuthError }: { onAuthError: () => void }) {
  const today = todayKey();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [day, setDay] = useState<string>(today);
  const [view, setView] = useState<'day' | 'month'>('day');
  const [filter, setFilter] = useState<Filter>('all');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [blocking, setBlocking] = useState(false);
  const [overrides, setOverrides] = useState<DayOverride[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [moving, setMoving] = useState<Booking | null>(null);
  const [details, setDetails] = useState<Booking | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const handleErr = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) onAuthError();
      else setError(err instanceof Error ? err.message : 'Ошибка');
    },
    [onAuthError]
  );

  const load = useCallback(
    async (silent = false) => {
      const days = daysInMonth(month);
      if (!silent) setLoading(true);
      try {
        const [b, s] = await Promise.all([adminApi.bookings(days[0], days[days.length - 1]), adminApi.schedule()]);
        setBookings(b.bookings);
        setBlocks(b.blocks ?? []);
        setOverrides(s.overrides);
        setError(null);
      } catch (err) {
        if (!silent) handleErr(err);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [month, handleErr]
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    adminApi
      .services()
      .then((r) => setServices(r.services))
      .catch(() => undefined);
  }, []);

  // Новые онлайн-записи появляются без перезагрузки страницы
  useEffect(() => {
    const id = window.setInterval(() => void load(true), 45_000);
    return () => window.clearInterval(id);
  }, [load]);

  const byDay = useMemo(() => {
    const m = new Map<string, Booking[]>();
    for (const b of bookings) {
      const k = msToDateKey(b.startMs);
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(b);
    }
    return m;
  }, [bookings]);

  const dayBlocks = view === 'day' ? blocks.filter((b) => msToDateKey(b.startMs) === day) : [];

  const removeBlock = async (id: number) => {
    try {
      await adminApi.deleteBlock(id);
      setBlocks((list) => list.filter((b) => b.id !== id));
    } catch (err) {
      handleErr(err);
    }
  };

  const overrideMap = useMemo(() => new Map(overrides.map((o) => [o.day, o])), [overrides]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: bookings.length, new: 0, confirmed: 0, completed: 0, cancelled: 0 };
    for (const b of bookings) c[b.status]++;
    return c;
  }, [bookings]);

  const visible = (view === 'day' ? byDay.get(day) ?? [] : bookings).filter((b) => filter === 'all' || b.status === filter);

  const setStatus = async (b: Booking, status: BookingStatus) => {
    if (status === 'cancelled' && !window.confirm(`Отменить запись ${b.clientName} на ${msToHm(b.startMs)}?`)) return;
    setBusyId(b.id);
    try {
      const { booking } = await adminApi.updateBooking(b.id, { status });
      setBookings((list) => list.map((x) => (x.id === b.id ? booking : x)));
      setError(null);
    } catch (err) {
      handleErr(err);
    } finally {
      setBusyId(null);
    }
  };

  const replace = (updated: Booking) => {
    // запись могла переехать в другой месяц
    if (msToDateKey(updated.startMs).slice(0, 7) !== month) {
      setBookings((list) => list.filter((x) => x.id !== updated.id));
    } else {
      setBookings((list) =>
        list.some((x) => x.id === updated.id)
          ? list.map((x) => (x.id === updated.id ? updated : x)).sort((a, b) => a.startMs - b.startMs)
          : [...list, updated].sort((a, b) => a.startMs - b.startMs)
      );
    }
  };

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Все' },
    { id: 'new', label: STATUS_LABEL.new },
    { id: 'confirmed', label: STATUS_LABEL.confirmed },
    { id: 'completed', label: STATUS_LABEL.completed },
    { id: 'cancelled', label: STATUS_LABEL.cancelled },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-24">
        <Card className="p-4 sm:p-5">
          <MonthCalendar
            month={month}
            onMonthChange={(m) => {
              setMonth(m);
              setDay(m === today.slice(0, 7) ? today : `${m}-01`);
            }}
            canPrev
            canNext
            selected={view === 'day' ? day : null}
            onSelect={(d) => {
              setDay(d);
              setView('day');
            }}
            dayMeta={(d) => {
              const list = (byDay.get(d) ?? []).filter((b) => b.status !== 'cancelled');
              const ov = overrideMap.get(d);
              return {
                badge: list.length ? String(list.length) : ov?.closed ? '—' : undefined,
                tone: list.some((b) => b.status === 'new') ? 'attention' : ov?.closed ? 'closed' : list.length ? 'default' : 'muted',
              };
            }}
            today={today}
            language="ru"
            loading={loading}
          />
          <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-taupe">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#F3E6D2]" /> есть новые
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded border border-gold/40 bg-porcelain" /> есть записи
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[repeating-linear-gradient(135deg,#EFE6DD,#EFE6DD_2px,#F5EFE8_2px,#F5EFE8_4px)]" /> закрыт
            </span>
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <div className="text-xs text-taupe">Новые в этом месяце</div>
            <div className="font-display text-3xl font-semibold tabular-nums">{counts.new}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-taupe">Всего записей</div>
            <div className="font-display text-3xl font-semibold tabular-nums">{counts.all - counts.cancelled}</div>
          </Card>
        </div>
      </div>

      <div className="lg:col-span-7 xl:col-span-8 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-[0.16em] text-gold-deep">
              {view === 'day' ? 'Записи на день' : 'Записи за месяц'}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold first-letter:uppercase">
              {view === 'day' ? formatDateLong(day, 'ru') : new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-15T12:00:00Z`))}
            </h2>
            {view === 'day' && overrideMap.get(day)?.closed && (
              <div className="text-xs text-[#7A2E1F] mt-1">День закрыт для онлайн-записи</div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex p-1 rounded-xl bg-powder">
              <button
                type="button"
                onClick={() => setView('day')}
                className={`px-3 min-h-[34px] rounded-lg text-sm ${view === 'day' ? 'bg-porcelain shadow-sm font-medium' : 'text-taupe'}`}
              >
                День
              </button>
              <button
                type="button"
                onClick={() => setView('month')}
                className={`px-3 min-h-[34px] rounded-lg text-sm inline-flex items-center gap-1 ${view === 'month' ? 'bg-porcelain shadow-sm font-medium' : 'text-taupe'}`}
              >
                <List className="w-3.5 h-3.5" /> Месяц
              </button>
            </div>
            <Btn variant="ghost" onClick={() => void load()} aria-label="Обновить" loading={loading}>
              {!loading && <RefreshCw className="w-4 h-4" />}
            </Btn>
            <Btn onClick={() => setBlocking(true)}>
              <Ban className="w-4 h-4" /> Заблокировать время
            </Btn>
            <Btn variant="primary" onClick={() => setCreating(true)}>
              <Plus className="w-4 h-4" /> Новая запись
            </Btn>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`shrink-0 px-3 min-h-[34px] rounded-full text-xs font-medium border transition-colors ${
                filter === f.id ? 'bg-espresso text-porcelain border-espresso' : 'bg-porcelain text-taupe border-gold/25 hover:text-espresso'
              }`}
            >
              {f.label} <span className="tabular-nums opacity-70">{counts[f.id]}</span>
            </button>
          ))}
        </div>

        <ErrorLine message={error} />

        {dayBlocks.map((bl) => (
          <div
            key={`block-${bl.id}`}
            className="flex items-center gap-4 px-4 sm:px-5 py-3 rounded-2xl border border-dashed border-gold/40 bg-[repeating-linear-gradient(135deg,#F5EFE8,#F5EFE8_6px,#FAF6F1_6px,#FAF6F1_12px)]"
          >
            <Ban className="w-4 h-4 text-taupe shrink-0" />
            <div className="flex-1 min-w-0 text-sm">
              <span className="font-semibold tabular-nums">
                {msToHm(bl.startMs)} – {msToHm(bl.endMs)}
              </span>
              <span className="text-taupe"> · время заблокировано{bl.note ? ` · ${bl.note}` : ''}</span>
            </div>
            <Btn variant="ghost" onClick={() => void removeBlock(bl.id)} aria-label="Снять блокировку">
              <Trash2 className="w-4 h-4" /> <span className="hidden sm:inline">Снять</span>
            </Btn>
          </div>
        ))}

        {visible.length === 0 ? (
          <Card className="p-10 text-center text-sm text-taupe">
            {loading ? 'Загрузка…' : view === 'day' ? 'На этот день записей нет.' : 'Записей нет.'}
          </Card>
        ) : (
          <div className="space-y-3">
            {visible.map((b, i) => {
              const showDay = view === 'month' && (i === 0 || msToDateKey(visible[i - 1].startMs) !== msToDateKey(b.startMs));
              return (
                <div key={b.id}>
                  {showDay && (
                    <div className="pt-3 pb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep first-letter:uppercase">
                      {formatDateLong(msToDateKey(b.startMs), 'ru')}
                    </div>
                  )}
                  <BookingCard
                    b={b}
                    busy={busyId === b.id}
                    onStatus={(s) => void setStatus(b, s)}
                    onMove={() => setMoving(b)}
                    onDetails={() => setDetails(b)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CreateBookingModal
        open={creating}
        onClose={() => setCreating(false)}
        services={services}
        defaultDate={day}
        onCreated={(b) => {
          replace(b);
          setDay(msToDateKey(b.startMs));
          setView('day');
          setCreating(false);
        }}
        onAuthError={onAuthError}
      />
      <BlockModal
        open={blocking}
        defaultDate={day}
        onClose={() => setBlocking(false)}
        onCreated={(bl) => {
          if (msToDateKey(bl.startMs).slice(0, 7) === month) setBlocks((list) => [...list, bl].sort((a, b) => a.startMs - b.startMs));
          setDay(msToDateKey(bl.startMs));
          setView('day');
          setBlocking(false);
        }}
        onAuthError={onAuthError}
      />
      <MoveModal
        booking={moving}
        onClose={() => setMoving(null)}
        onMoved={(b) => {
          replace(b);
          setMoving(null);
        }}
        onAuthError={onAuthError}
      />
      <DetailsModal
        booking={details}
        onClose={() => setDetails(null)}
        onSaved={(b) => {
          replace(b);
          setDetails(null);
        }}
        onAuthError={onAuthError}
      />
    </div>
  );
}

function waLink(phone: string, b: Booking): string {
  const text = `Здравствуйте, ${b.clientName}! Это Elit_lash Studio. Напоминаем о записи ${formatDateLong(
    msToDateKey(b.startMs),
    'ru'
  )} в ${msToHm(b.startMs)} (${b.services.map((s) => s.name).join(', ')}).`;
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}

function BookingCard({
  b,
  busy,
  onStatus,
  onMove,
  onDetails,
}: {
  b: Booking;
  busy: boolean;
  onStatus: (s: BookingStatus) => void;
  onMove: () => void;
  onDetails: () => void;
}) {
  const muted = b.status === 'cancelled' || b.status === 'completed';
  return (
    <Card className={`p-4 sm:p-5 ${b.status === 'new' ? 'border-[#E2C79E] shadow-[0_10px_30px_-22px_rgba(150,112,59,0.9)]' : ''}`}>
      <div className="flex gap-4">
        <div className={`shrink-0 w-16 text-center ${muted ? 'opacity-60' : ''}`}>
          <div className="font-display text-2xl font-semibold tabular-nums leading-none">{msToHm(b.startMs)}</div>
          <div className="text-[11px] text-taupe tabular-nums mt-1">до {msToHm(b.endMs)}</div>
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-semibold text-base ${b.status === 'cancelled' ? 'line-through text-taupe' : ''}`}>{b.clientName}</span>
            <StatusBadge status={b.status} />
            {b.status === 'cancelled' && b.cancelledBy === 'client' && (
              <span className="text-[11px] font-medium text-[#7A2E1F]">отменена клиентом</span>
            )}
            {b.source === 'admin' && <span className="text-[11px] text-taupe">добавлена вручную</span>}
            <span className="text-[11px] text-taupe ml-auto">#{b.id}</span>
          </div>
          <div className="text-sm text-espresso/90">{b.services.map((s) => s.name).join(' · ')}</div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <a href={`tel:${b.clientPhone}`} className="inline-flex items-center gap-1.5 text-espresso hover:text-gold-deep tabular-nums">
              <Phone className="w-3.5 h-3.5 text-gold" />
              {formatPhone(b.clientPhone)}
            </a>
            <a
              href={waLink(b.clientPhone, b)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-taupe hover:text-espresso"
            >
              <MessageCircle className="w-3.5 h-3.5 text-gold" /> WhatsApp
            </a>
            <span className="inline-flex items-center gap-1.5 text-taupe">
              <Clock className="w-3.5 h-3.5 text-gold" />
              {formatDuration(Math.round((b.endMs - b.startMs) / 60000), 'ru')}
            </span>
            <span className="font-semibold text-gold-deep tabular-nums">{bookingTotalLabel(b, 'ru')}</span>
          </div>
          {(b.comment || b.adminNote) && (
            <div className="text-xs text-taupe space-y-0.5">
              {b.comment && <div>Комментарий клиента: «{b.comment}»</div>}
              {b.adminNote && <div>Заметка: {b.adminNote}</div>}
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            {b.status === 'new' && (
              <Btn variant="primary" loading={busy} onClick={() => onStatus('confirmed')}>
                <Check className="w-4 h-4" /> Подтвердить
              </Btn>
            )}
            {(b.status === 'new' || b.status === 'confirmed') && (
              <>
                {b.status === 'confirmed' && (
                  <Btn variant="primary" loading={busy} onClick={() => onStatus('completed')}>
                    <CheckCheck className="w-4 h-4" /> Завершена
                  </Btn>
                )}
                <Btn onClick={onMove} disabled={busy}>
                  <CalendarClock className="w-4 h-4" /> Перенести
                </Btn>
                <Btn variant="danger" onClick={() => onStatus('cancelled')} disabled={busy}>
                  <X className="w-4 h-4" /> Отменить
                </Btn>
              </>
            )}
            {(b.status === 'cancelled' || b.status === 'completed') && (
              <Btn variant="ghost" loading={busy} onClick={() => onStatus('confirmed')}>
                <RotateCcw className="w-4 h-4" /> Вернуть в подтверждённые
              </Btn>
            )}
            <Btn variant="ghost" onClick={onDetails}>
              <StickyNote className="w-4 h-4" /> Подробнее
            </Btn>
          </div>
        </div>
      </div>
    </Card>
  );
}

function SlotPicker({
  date,
  duration,
  exclude,
  value,
  onChange,
}: {
  date: string;
  duration: number;
  exclude?: number;
  value: string;
  onChange: (t: string) => void;
}) {
  const [slots, setSlots] = useState<string[] | null>(null);
  useEffect(() => {
    if (!date || duration <= 0) {
      setSlots(null);
      return;
    }
    let alive = true;
    setSlots(null);
    adminApi
      .slots(date, duration, exclude)
      .then((r) => alive && setSlots(r.slots))
      .catch(() => alive && setSlots([]));
    return () => {
      alive = false;
    };
  }, [date, duration, exclude]);

  return (
    <div className="space-y-2">
      <div className="text-xs font-medium text-taupe">Свободное время по графику</div>
      {slots === null ? (
        <div className="text-sm text-taupe">Загрузка…</div>
      ) : slots.length === 0 ? (
        <div className="text-sm text-taupe">По графику свободного времени нет — можно указать время вручную.</div>
      ) : (
        <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
          {slots.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange(s)}
              className={`px-2.5 min-h-[34px] rounded-lg text-sm tabular-nums border ${
                value === s ? 'bg-espresso text-porcelain border-espresso' : 'bg-porcelain border-gold/25 hover:border-gold'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <Field label="Или укажите время вручную">
        <input type="time" step={300} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} max-w-[160px]`} />
      </Field>
    </div>
  );
}

function MoveModal({
  booking,
  onClose,
  onMoved,
  onAuthError,
}: {
  booking: Booking | null;
  onClose: () => void;
  onMoved: (b: Booking) => void;
  onAuthError: () => void;
}) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (booking) {
      setDate(msToDateKey(booking.startMs));
      setTime('');
      setError(null);
    }
  }, [booking]);

  const save = async () => {
    if (!booking || !date || !time) return;
    setSaving(true);
    setError(null);
    try {
      const { booking: b } = await adminApi.updateBooking(booking.id, { date, time });
      onMoved(b);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onAuthError();
      else setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setSaving(false);
    }
  };

  const duration = booking ? Math.round((booking.endMs - booking.startMs) / 60000) : 0;
  return (
    <Modal open={Boolean(booking)} onClose={onClose} title="Перенос записи">
      {booking && (
        <div className="space-y-4">
          <div className="text-sm text-taupe">
            {booking.clientName} · {booking.services.map((s) => s.name).join(', ')} · {formatDuration(duration, 'ru')}
            <br />
            Сейчас: {formatDateLong(msToDateKey(booking.startMs), 'ru')}, {msToHm(booking.startMs)}
          </div>
          <Field label="Новая дата">
            <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }} className={inputCls} />
          </Field>
          {date && <SlotPicker date={date} duration={duration} exclude={booking.id} value={time} onChange={setTime} />}
          <ErrorLine message={error} />
          <div className="flex justify-end gap-2 pt-2">
            <Btn variant="ghost" onClick={onClose}>
              Отмена
            </Btn>
            <Btn variant="primary" onClick={() => void save()} loading={saving} disabled={!date || !time}>
              Перенести
            </Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

function DetailsModal({
  booking,
  onClose,
  onSaved,
  onAuthError,
}: {
  booking: Booking | null;
  onClose: () => void;
  onSaved: (b: Booking) => void;
  onAuthError: () => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (booking) {
      setName(booking.clientName);
      setPhone(booking.clientPhone);
      setNote(booking.adminNote ?? '');
      setError(null);
    }
  }, [booking]);

  const save = async () => {
    if (!booking) return;
    setSaving(true);
    setError(null);
    try {
      const { booking: b } = await adminApi.updateBooking(booking.id, { clientName: name, clientPhone: phone, adminNote: note });
      onSaved(b);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onAuthError();
      else setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={Boolean(booking)} onClose={onClose} title={booking ? `Запись #${booking.id}` : 'Запись'}>
      {booking && (
        <div className="space-y-4">
          <dl className="text-sm divide-y divide-gold/15 border-y border-gold/15">
            {[
              ['Дата', formatDateLong(msToDateKey(booking.startMs), 'ru')],
              ['Время', `${msToHm(booking.startMs)} – ${msToHm(booking.endMs)}`],
              ['Услуги', booking.services.map((s) => `${s.name} (${servicePriceLabel(s, 'ru')})`).join(', ')],
              ['Стоимость', bookingTotalLabel(booking, 'ru')],
              ['Статус', STATUS_LABEL[booking.status]],
              ['Мастер', 'Аэлита'],
              ['Создана', `${formatDateLong(msToDateKey(booking.createdMs), 'ru')}, ${msToHm(booking.createdMs)} · ${booking.source === 'admin' ? 'вручную' : 'онлайн'}`],
              ...(booking.comment ? [['Комментарий клиента', booking.comment]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2">
                <dt className="text-taupe shrink-0">{k}</dt>
                <dd className="text-right first-letter:uppercase">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Имя клиента">
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Телефон">
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
            </Field>
          </div>
          <Field label="Заметка (видна только вам)">
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputCls} resize-none`} />
          </Field>
          <ErrorLine message={error} />
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={onClose}>
              Закрыть
            </Btn>
            <Btn variant="primary" onClick={() => void save()} loading={saving}>
              Сохранить
            </Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

function CreateBookingModal({
  open,
  onClose,
  services,
  defaultDate,
  onCreated,
  onAuthError,
}: {
  open: boolean;
  onClose: () => void;
  services: Service[];
  defaultDate: string;
  onCreated: (b: Booking) => void;
  onAuthError: () => void;
}) {
  const [ids, setIds] = useState<number[]>([]);
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+996 ');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<BookingStatus>('confirmed');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setIds([]);
      setDate(defaultDate < todayKey() ? todayKey() : defaultDate);
      setTime('');
      setName('');
      setPhone('+996 ');
      setComment('');
      setStatus('confirmed');
      setError(null);
    }
  }, [open, defaultDate]);

  const duration = ids.reduce((sum, id) => sum + (services.find((s) => s.id === id)?.durationMin ?? 0), 0);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const { booking } = await adminApi.createBooking({
        serviceIds: ids,
        date,
        time,
        name,
        phone,
        comment: comment || undefined,
        status,
      });
      onCreated(booking);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onAuthError();
      else setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Новая запись">
      <div className="space-y-4">
        <div>
          <div className="text-xs font-medium text-taupe mb-1.5">Услуги</div>
          <div className="flex flex-wrap gap-1.5">
            {services.map((s) => {
              const on = ids.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setIds((p) => (on ? p.filter((x) => x !== s.id) : [...p, s.id]));
                    setTime('');
                  }}
                  className={`px-3 min-h-[34px] rounded-full text-xs border ${
                    on ? 'bg-espresso text-porcelain border-espresso' : 'bg-porcelain border-gold/25 hover:border-gold'
                  } ${s.active ? '' : 'opacity-60'}`}
                >
                  {s.nameRu}
                </button>
              );
            })}
          </div>
          {duration > 0 && <div className="text-xs text-taupe mt-1.5">Продолжительность: {formatDuration(duration, 'ru')}</div>}
        </div>
        <Field label="Дата">
          <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }} className={inputCls} />
        </Field>
        {date && duration > 0 && <SlotPicker date={date} duration={duration} value={time} onChange={setTime} />}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Имя клиента">
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Телефон">
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
          </Field>
        </div>
        <Field label="Комментарий">
          <input value={comment} onChange={(e) => setComment(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Статус">
          <select value={status} onChange={(e) => setStatus(e.target.value as BookingStatus)} className={inputCls}>
            <option value="new">Новая</option>
            <option value="confirmed">Подтверждена</option>
          </select>
        </Field>
        <ErrorLine message={error} />
        <div className="flex justify-end gap-2">
          <Btn variant="ghost" onClick={onClose}>
            Отмена
          </Btn>
          <Btn variant="primary" onClick={() => void save()} loading={saving} disabled={!ids.length || !date || !time || name.trim().length < 2}>
            Создать запись
          </Btn>
        </div>
      </div>
    </Modal>
  );
}


export function BlockModal({
  open,
  defaultDate,
  onClose,
  onCreated,
  onAuthError,
}: {
  open: boolean;
  defaultDate: string;
  onClose: () => void;
  onCreated: (b: TimeBlock) => void;
  onAuthError: () => void;
}) {
  const [date, setDate] = useState(defaultDate);
  const [start, setStart] = useState('13:00');
  const [end, setEnd] = useState('14:00');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDate(defaultDate < todayKey() ? todayKey() : defaultDate);
      setNote('');
      setError(null);
    }
  }, [open, defaultDate]);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const { block } = await adminApi.createBlock({ date, start, end, note: note || undefined });
      onCreated(block);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onAuthError();
      else setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Заблокировать время">
      <div className="space-y-4">
        <p className="text-sm text-taupe">В это время клиенты не смогут записаться онлайн. Чтобы закрыть весь день, используйте раздел «График».</p>
        <Field label="Дата">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
        </Field>
        <div className="flex items-end gap-2">
          <Field label="С">
            <input type="time" step={900} value={start} onChange={(e) => setStart(e.target.value)} className={`${inputCls} w-[130px]`} />
          </Field>
          <span className="pb-3 text-taupe">—</span>
          <Field label="До">
            <input type="time" step={900} value={end} onChange={(e) => setEnd(e.target.value)} className={`${inputCls} w-[130px]`} />
          </Field>
        </div>
        <Field label="Причина (видна только вам)">
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Например: обед, учёба" className={inputCls} />
        </Field>
        <ErrorLine message={error} />
        <div className="flex justify-end gap-2">
          <Btn variant="ghost" onClick={onClose}>
            Отмена
          </Btn>
          <Btn variant="primary" onClick={() => void save()} loading={saving} disabled={!date || !start || !end}>
            Заблокировать
          </Btn>
        </div>
      </div>
    </Modal>
  );
}
