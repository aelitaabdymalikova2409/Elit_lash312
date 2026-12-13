import { useEffect, useState } from 'react';
import { Ban, CalendarOff, Save, Trash2 } from 'lucide-react';
import type { DayOverride, ScheduleSettings, TimeBlock, WeeklyDay } from '../../../shared/types';
import { msToDateKey, msToHm, todayKey } from '../../../shared/time';
import { adminApi, ApiError } from '../api';
import { formatDateLong } from '../format';
import { Btn, Card, ErrorLine, Field, inputCls } from './ui';
import { BlockModal } from './BookingsTab';

const DAY_NAMES = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export function ScheduleTab({ onAuthError }: { onAuthError: () => void }) {
  const [settings, setSettings] = useState<ScheduleSettings | null>(null);
  const [overrides, setOverrides] = useState<DayOverride[]>([]);
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [blockOpen, setBlockOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [ovDay, setOvDay] = useState(todayKey());
  const [ovClosed, setOvClosed] = useState(true);
  const [ovStart, setOvStart] = useState('10:00');
  const [ovEnd, setOvEnd] = useState('18:00');
  const [ovNote, setOvNote] = useState('');
  const [ovSaving, setOvSaving] = useState(false);
  const [ovError, setOvError] = useState<string | null>(null);

  const handleErr = (err: unknown, setter: (m: string) => void) => {
    if (err instanceof ApiError && err.status === 401) onAuthError();
    else setter(err instanceof Error ? err.message : 'Ошибка');
  };

  useEffect(() => {
    adminApi
      .schedule()
      .then((r) => {
        setSettings(r.settings);
        setOverrides(r.overrides);
        setBlocks(r.blocks ?? []);
      })
      .catch((err) => handleErr(err, setError));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!settings) {
    return (
      <div className="space-y-4">
        <ErrorLine message={error} />
        <Card className="p-10 text-center text-sm text-taupe">Загрузка…</Card>
      </div>
    );
  }

  const setDay = (day: number, patch: Partial<WeeklyDay>) => {
    setSaved(false);
    setSettings((s) => (s ? { ...s, weekly: s.weekly.map((w) => (w.day === day ? { ...w, ...patch } : w)) } : s));
  };
  const setNum = (k: 'slotStepMin' | 'bufferMin' | 'minNoticeMin' | 'horizonDays' | 'cancelNoticeMin', v: number) => {
    setSaved(false);
    setSettings((s) => (s ? { ...s, [k]: v } : s));
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const r = await adminApi.saveSettings(settings);
      setSettings(r.settings);
      setSaved(true);
    } catch (err) {
      handleErr(err, setError);
    } finally {
      setSaving(false);
    }
  };

  const addOverride = async () => {
    setOvSaving(true);
    setOvError(null);
    try {
      const { override } = await adminApi.putOverride({
        day: ovDay,
        closed: ovClosed,
        start: ovClosed ? null : ovStart,
        end: ovClosed ? null : ovEnd,
        note: ovNote || null,
      });
      setOverrides((list) => [...list.filter((o) => o.day !== override.day), override].sort((a, b) => a.day.localeCompare(b.day)));
      setOvNote('');
    } catch (err) {
      handleErr(err, setOvError);
    } finally {
      setOvSaving(false);
    }
  };

  const removeOverride = async (day: string) => {
    try {
      await adminApi.deleteOverride(day);
      setOverrides((list) => list.filter((o) => o.day !== day));
    } catch (err) {
      handleErr(err, setOvError);
    }
  };

  const upcoming = overrides.filter((o) => o.day >= todayKey());

  const removeBlock = async (id: number) => {
    try {
      await adminApi.deleteBlock(id);
      setBlocks((list) => list.filter((b) => b.id !== id));
    } catch (err) {
      handleErr(err, setOvError);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
      <Card className="p-5 sm:p-6 space-y-5">
        <div>
          <div className="text-xs uppercase tracking-[0.16em] text-gold-deep">Рабочий график</div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">Часы работы по дням недели</h2>
        </div>
        <div className="divide-y divide-gold/15 border-y border-gold/15">
          {ORDER.map((d) => {
            const w = settings.weekly.find((x) => x.day === d)!;
            return (
              <div key={d} className="py-3 flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2.5 w-40 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={w.open}
                    onChange={(e) => setDay(d, { open: e.target.checked })}
                    className="w-5 h-5 accent-[#2A211C]"
                  />
                  <span className={`text-sm font-medium ${w.open ? '' : 'text-taupe'}`}>{DAY_NAMES[d]}</span>
                </label>
                {w.open ? (
                  <div className="flex items-center gap-2">
                    <input type="time" step={900} value={w.start} onChange={(e) => setDay(d, { start: e.target.value })} className={`${inputCls} w-[118px]`} />
                    <span className="text-taupe">—</span>
                    <input type="time" step={900} value={w.end} onChange={(e) => setDay(d, { end: e.target.value })} className={`${inputCls} w-[118px]`} />
                  </div>
                ) : (
                  <span className="text-sm text-taupe">Выходной</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Шаг времени записи">
            <select value={settings.slotStepMin} onChange={(e) => setNum('slotStepMin', Number(e.target.value))} className={inputCls}>
              {[15, 30, 60, 90, 120].map((m) => (
                <option key={m} value={m}>
                  каждые {m} мин
                </option>
              ))}
            </select>
          </Field>
          <Field label="Перерыв между клиентами">
            <select value={settings.bufferMin} onChange={(e) => setNum('bufferMin', Number(e.target.value))} className={inputCls}>
              {[0, 10, 15, 20, 30, 45, 60].map((m) => (
                <option key={m} value={m}>
                  {m === 0 ? 'без перерыва' : `${m} мин`}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Запись не позднее чем за">
            <select value={settings.minNoticeMin} onChange={(e) => setNum('minNoticeMin', Number(e.target.value))} className={inputCls}>
              {[
                [0, 'в любой момент'],
                [60, '1 час'],
                [120, '2 часа'],
                [180, '3 часа'],
                [360, '6 часов'],
                [720, '12 часов'],
                [1440, '1 день'],
              ].map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Открыть запись вперёд на">
            <select value={settings.horizonDays} onChange={(e) => setNum('horizonDays', Number(e.target.value))} className={inputCls}>
              {[14, 30, 45, 60, 90, 120, 180].map((d) => (
                <option key={d} value={d}>
                  {d} дней
                </option>
              ))}
            </select>
          </Field>
          <Field label="Клиент может сам отменить запись не позднее чем за" className="sm:col-span-2">
            <select value={settings.cancelNoticeMin} onChange={(e) => setNum('cancelNoticeMin', Number(e.target.value))} className={inputCls}>
              {[
                [0, 'до начала процедуры'],
                [60, '1 час'],
                [120, '2 часа'],
                [180, '3 часа'],
                [360, '6 часов'],
                [720, '12 часов'],
                [1440, '1 день'],
                [2880, '2 дня'],
              ].map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <ErrorLine message={error} />
        <div className="flex items-center justify-end gap-3">
          {saved && <span className="text-sm text-[#2F5A36]">Сохранено</span>}
          <Btn variant="primary" onClick={() => void save()} loading={saving}>
            <Save className="w-4 h-4" /> Сохранить график
          </Btn>
        </div>
      </Card>

      <div className="space-y-6">
        <Card className="p-5 sm:p-6 space-y-4">
          <div>
            <div className="text-xs uppercase tracking-[0.16em] text-gold-deep">Отдельные даты</div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">Закрыть день или изменить часы</h2>
            <p className="text-sm text-taupe mt-1">
              Выходной, отпуск или короткий день. Уже существующие записи на этот день не отменяются автоматически.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Дата">
              <input type="date" value={ovDay} min={todayKey()} onChange={(e) => setOvDay(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Режим">
              <select value={ovClosed ? 'closed' : 'hours'} onChange={(e) => setOvClosed(e.target.value === 'closed')} className={inputCls}>
                <option value="closed">Закрыть день</option>
                <option value="hours">Особые часы работы</option>
              </select>
            </Field>
            {!ovClosed && (
              <div className="sm:col-span-2 flex items-center gap-2">
                <input type="time" step={900} value={ovStart} onChange={(e) => setOvStart(e.target.value)} className={`${inputCls} w-[118px]`} />
                <span className="text-taupe">—</span>
                <input type="time" step={900} value={ovEnd} onChange={(e) => setOvEnd(e.target.value)} className={`${inputCls} w-[118px]`} />
              </div>
            )}
            <Field label="Заметка (необязательно)" className="sm:col-span-2">
              <input value={ovNote} onChange={(e) => setOvNote(e.target.value)} placeholder="Например: отпуск" className={inputCls} />
            </Field>
          </div>
          <ErrorLine message={ovError} />
          <div className="flex justify-end">
            <Btn variant="primary" onClick={() => void addOverride()} loading={ovSaving} disabled={!ovDay}>
              <CalendarOff className="w-4 h-4" /> Применить
            </Btn>
          </div>
        </Card>

        <Card className="p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-[0.16em] text-gold-deep">Отдельные часы</div>
              <div className="font-display text-xl font-semibold">Заблокированное время</div>
            </div>
            <Btn variant="primary" onClick={() => setBlockOpen(true)}>
              <Ban className="w-4 h-4" /> Заблокировать время
            </Btn>
          </div>
          {blocks.length === 0 ? (
            <p className="text-sm text-taupe">Нет заблокированных часов.</p>
          ) : (
            <ul className="divide-y divide-gold/15">
              {blocks.map((b) => (
                <li key={b.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium first-letter:uppercase">
                      {formatDateLong(msToDateKey(b.startMs), 'ru')}, {msToHm(b.startMs)} – {msToHm(b.endMs)}
                    </div>
                    {b.note && <div className="text-xs text-taupe">{b.note}</div>}
                  </div>
                  <Btn variant="ghost" onClick={() => void removeBlock(b.id)} aria-label="Снять блокировку">
                    <Trash2 className="w-4 h-4" />
                  </Btn>
                </li>
              ))}
            </ul>
          )}
          <BlockModal
            open={blockOpen}
            defaultDate={todayKey()}
            onClose={() => setBlockOpen(false)}
            onCreated={(b) => {
              setBlocks((list) => [...list, b].sort((x, y) => x.startMs - y.startMs));
              setBlockOpen(false);
            }}
            onAuthError={onAuthError}
          />
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="font-display text-xl font-semibold mb-3">Ближайшие исключения</div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-taupe">Нет — работает обычный график.</p>
          ) : (
            <ul className="divide-y divide-gold/15">
              {upcoming.map((o) => (
                <li key={o.day} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium first-letter:uppercase">{formatDateLong(o.day, 'ru')}</div>
                    <div className="text-xs text-taupe">
                      {o.closed ? 'Закрыто' : `${o.start} – ${o.end}`}
                      {o.note ? ` · ${o.note}` : ''}
                    </div>
                  </div>
                  <Btn variant="ghost" onClick={() => void removeOverride(o.day)} aria-label="Удалить исключение">
                    <Trash2 className="w-4 h-4" />
                  </Btn>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
