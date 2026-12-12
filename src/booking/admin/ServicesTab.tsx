import { useEffect, useState } from 'react';
import { AlertCircle, ChevronDown, Clock, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react';
import type { Service } from '../../../shared/types';
import { adminApi, ApiError, type ServiceInput } from '../api';
import { formatDuration, servicePriceLabel } from '../format';
import { ResilientImage } from '../../components/ResilientImage';
import { Btn, Card, ErrorLine, Field, inputCls } from './ui';

const EMPTY: ServiceInput = {
  nameRu: '',
  nameKy: '',
  nameEn: '',
  descriptionRu: '',
  durationMin: 60,
  price: null,
  priceMax: null,
  image: '',
  sortOrder: 200,
  active: true,
  isAddon: false,
};

export function ServicesTab({ onAuthError }: { onAuthError: () => void }) {
  const [services, setServices] = useState<Service[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<number | 'new' | null>(null);

  const handleErr = (err: unknown) => {
    if (err instanceof ApiError && err.status === 401) onAuthError();
    else setError(err instanceof Error ? err.message : 'Ошибка');
  };

  useEffect(() => {
    adminApi
      .services()
      .then((r) => setServices(r.services))
      .catch(handleErr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const noPrice = services?.filter((s) => s.active && s.price === null) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.16em] text-gold-deep">Каталог</div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">Услуги и цены</h2>
          <p className="text-sm text-taupe">Изменения сразу видны клиентам на странице онлайн-записи.</p>
        </div>
        <Btn variant="primary" onClick={() => setOpenId('new')}>
          <Plus className="w-4 h-4" /> Добавить услугу
        </Btn>
      </div>

      {noPrice.length > 0 && (
        <div className="flex gap-2.5 px-4 py-3 rounded-xl bg-[#F3E6D2] text-sm text-espresso">
          <AlertCircle className="w-4 h-4 text-gold-deep shrink-0 mt-0.5" />
          <div>
            Не указана цена: <b>{noPrice.map((s) => s.nameRu).join(', ')}</b>. Клиенты видят «Цена уточняется» — откройте услугу и
            впишите стоимость.
          </div>
        </div>
      )}

      <ErrorLine message={error} />

      {openId === 'new' && (
        <ServiceEditor
          initial={EMPTY}
          isNew
          onCancel={() => setOpenId(null)}
          onSaved={(s) => {
            setServices((list) => [...(list ?? []), s].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id));
            setOpenId(null);
          }}
          onError={handleErr}
        />
      )}

      {!services ? (
        <Card className="p-10 text-center text-sm text-taupe">Загрузка…</Card>
      ) : (
        <div className="space-y-3">
          {services.map((s) => (
            <Card key={s.id} className={`overflow-hidden ${s.active ? '' : 'opacity-70'}`}>
              <button
                type="button"
                onClick={() => setOpenId(openId === s.id ? null : s.id)}
                className="w-full flex items-center gap-4 p-3 sm:p-4 text-left hover:bg-ivory/60 transition-colors"
              >
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-powder shrink-0">
                  <ResilientImage src={s.image} alt={s.nameRu} fallbackTitle="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">
                    {s.nameRu} {s.isAddon && <span className="text-xs font-normal text-gold-deep">· доплата</span>}{' '}
                    {!s.active && <span className="text-xs font-normal text-taupe">(скрыта)</span>}
                  </div>
                  <div className="text-sm text-taupe flex flex-wrap gap-x-3">
                    {s.durationMin > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gold" /> {formatDuration(s.durationMin, 'ru')}
                      </span>
                    )}
                    <span className={s.price === null ? 'text-[#7A5524] font-medium' : 'text-gold-deep font-semibold'}>
                      {servicePriceLabel(s, 'ru')}
                    </span>
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-taupe transition-transform ${openId === s.id ? 'rotate-180' : ''}`} />
              </button>
              {openId === s.id && (
                <div className="border-t border-gold/15">
                  <ServiceEditor
                    initial={s}
                    id={s.id}
                    onCancel={() => setOpenId(null)}
                    onSaved={(u) => {
                      setServices((list) => (list ?? []).map((x) => (x.id === u.id ? u : x)).sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id));
                      setOpenId(null);
                    }}
                    onDeleted={() => {
                      setServices((list) => (list ?? []).filter((x) => x.id !== s.id));
                      setOpenId(null);
                    }}
                    onError={handleErr}
                    embedded
                  />
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ServiceEditor({
  initial,
  id,
  isNew,
  embedded,
  onCancel,
  onSaved,
  onDeleted,
  onError,
}: {
  initial: ServiceInput;
  id?: number;
  isNew?: boolean;
  embedded?: boolean;
  onCancel: () => void;
  onSaved: (s: Service) => void;
  onDeleted?: () => void;
  onError: (err: unknown) => void;
}) {
  const [f, setF] = useState<ServiceInput>(initial);
  const [priceStr, setPriceStr] = useState(initial.price === null ? '' : String(initial.price));
  const [priceMaxStr, setPriceMaxStr] = useState(initial.priceMax === null ? '' : String(initial.priceMax));
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showLang, setShowLang] = useState(false);

  const set = <K extends keyof ServiceInput>(k: K, v: ServiceInput[K]) => setF((p) => ({ ...p, [k]: v }));

  const save = async () => {
    setSaving(true);
    setLocalError(null);
    const body: ServiceInput = {
      ...f,
      price: priceStr.trim() === '' ? null : Number(priceStr.replace(/\s/g, '')),
      priceMax: priceMaxStr.trim() === '' ? null : Number(priceMaxStr.replace(/\s/g, '')),
    };
    try {
      const { service } = isNew ? await adminApi.createService(body) : await adminApi.updateService(id!, body);
      onSaved(service);
    } catch (err) {
      if (err instanceof ApiError && err.status !== 401) setLocalError(err.message);
      else onError(err);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!id || !window.confirm(`Удалить услугу «${f.nameRu}»? Прошлые записи сохранятся. Можно вместо удаления просто скрыть её.`)) return;
    setSaving(true);
    try {
      await adminApi.deleteService(id);
      onDeleted?.();
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  const body = (
    <div className="p-4 sm:p-5 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Название" className="sm:col-span-2">
          <input value={f.nameRu} onChange={(e) => set('nameRu', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Продолжительность, мин">
          <input
            type="number"
            min={0}
            max={720}
            step={5}
            value={f.durationMin}
            onChange={(e) => set('durationMin', Number(e.target.value))}
            className={inputCls}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Цена, сом">
            <input inputMode="numeric" value={priceStr} onChange={(e) => setPriceStr(e.target.value.replace(/[^\d]/g, ''))} placeholder="уточняется" className={inputCls} />
          </Field>
          <Field label="Цена до (необяз.)">
            <input inputMode="numeric" value={priceMaxStr} onChange={(e) => setPriceMaxStr(e.target.value.replace(/[^\d]/g, ''))} placeholder="—" className={inputCls} />
          </Field>
        </div>
        <Field label="Описание" className="sm:col-span-2">
          <textarea rows={2} value={f.descriptionRu} onChange={(e) => set('descriptionRu', e.target.value)} className={`${inputCls} resize-none`} />
        </Field>
        <Field label="Фото (ссылка https://… или путь /src/assets/…)" className="sm:col-span-2">
          <input value={f.image} onChange={(e) => set('image', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Порядок в списке">
          <input type="number" value={f.sortOrder} onChange={(e) => set('sortOrder', Number(e.target.value))} className={inputCls} />
        </Field>
        <label className="sm:col-span-2 flex items-start gap-2.5 cursor-pointer text-sm">
          <input
            type="checkbox"
            checked={f.isAddon}
            onChange={(e) => set('isAddon', e.target.checked)}
            className="mt-0.5 w-5 h-5 accent-[#2A211C]"
          />
          <span>
            Доплата к основной услуге (показывается как «+цена», отдельно не бронируется; например LED или снятие чужого
            наращивания)
          </span>
        </label>
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => set('active', !f.active)}
            className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-xl border text-sm ${f.active ? 'border-[#BFD6C1] bg-[#E4EEE4] text-[#2F5A36]' : 'border-gold/25 bg-powder text-taupe'}`}
          >
            {f.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {f.active ? 'Показывается клиентам' : 'Скрыта от клиентов'}
          </button>
        </div>
      </div>

      <button type="button" onClick={() => setShowLang((v) => !v)} className="text-xs text-gold-deep underline underline-offset-4">
        {showLang ? 'Скрыть переводы' : 'Названия на кыргызском и английском'}
      </button>
      {showLang && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Название (кыргызча)">
            <input value={f.nameKy} onChange={(e) => set('nameKy', e.target.value)} className={inputCls} />
          </Field>
          <Field label="Название (English)">
            <input value={f.nameEn} onChange={(e) => set('nameEn', e.target.value)} className={inputCls} />
          </Field>
        </div>
      )}

      <ErrorLine message={localError} />
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          {!isNew && (
            <Btn variant="danger" onClick={() => void remove()} disabled={saving}>
              <Trash2 className="w-4 h-4" /> Удалить
            </Btn>
          )}
        </div>
        <div className="flex gap-2">
          <Btn variant="ghost" onClick={onCancel}>
            Отмена
          </Btn>
          <Btn variant="primary" onClick={() => void save()} loading={saving}>
            <Save className="w-4 h-4" /> Сохранить
          </Btn>
        </div>
      </div>
    </div>
  );

  return embedded ? body : <Card className="border-espresso/40">{body}</Card>;
}
