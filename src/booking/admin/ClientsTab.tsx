import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Phone, Search } from 'lucide-react';
import { msToDateKey, msToHm } from '../../../shared/time';
import { adminApi, ApiError, type ClientSummary } from '../api';
import { formatDateShort, formatMoney, formatPhone } from '../format';
import { Card, ErrorLine, inputCls } from './ui';

export function ClientsTab({ onAuthError }: { onAuthError: () => void }) {
  const [clients, setClients] = useState<ClientSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    adminApi
      .clients()
      .then((r) => setClients(r.clients))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) onAuthError();
        else setError(err instanceof Error ? err.message : 'Ошибка');
      });
  }, [onAuthError]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    if (!clients) return [];
    if (!q) return clients;
    return clients.filter((c) => c.name.toLowerCase().includes(q) || (digits.length >= 3 && c.phone.includes(digits)));
  }, [clients, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.16em] text-gold-deep">База клиентов</div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">Клиенты {clients ? `· ${clients.length}` : ''}</h2>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-taupe absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск по имени или телефону" className={`${inputCls} pl-9`} />
        </div>
      </div>
      <ErrorLine message={error} />
      {!clients ? (
        <Card className="p-10 text-center text-sm text-taupe">Загрузка…</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center text-sm text-taupe">{clients.length ? 'Ничего не найдено.' : 'Клиентов пока нет — они появятся после первых записей.'}</Card>
      ) : (
        <Card className="divide-y divide-gold/15 overflow-hidden">
          {filtered.map((c) => (
            <div key={c.phone} className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center">
              <div className="sm:col-span-4 min-w-0">
                <div className="font-semibold truncate">{c.name}</div>
                <div className="flex flex-wrap gap-x-3 text-sm">
                  <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1 text-taupe hover:text-espresso tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-gold" /> {formatPhone(c.phone)}
                  </a>
                  <a href={`https://wa.me/${c.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-taupe hover:text-espresso">
                    <MessageCircle className="w-3.5 h-3.5 text-gold" /> WhatsApp
                  </a>
                </div>
              </div>
              <div className="sm:col-span-3 text-sm">
                <span className="text-taupe">Визитов: </span>
                <span className="font-semibold tabular-nums">{c.completed}</span>
                <span className="text-taupe"> из {c.total}</span>
                {c.cancelled > 0 && <span className="text-taupe"> · отмен {c.cancelled}</span>}
              </div>
              <div className="sm:col-span-3 text-sm">
                {c.nextMs ? (
                  <>
                    <span className="text-taupe">Следующая: </span>
                    <span className="font-medium">{formatDateShort(msToDateKey(c.nextMs))}, {msToHm(c.nextMs)}</span>
                  </>
                ) : c.lastMs ? (
                  <>
                    <span className="text-taupe">Последняя: </span>
                    <span>{formatDateShort(msToDateKey(c.lastMs))}</span>
                  </>
                ) : null}
              </div>
              <div className="sm:col-span-2 sm:text-right text-sm font-semibold text-gold-deep tabular-nums">
                {c.spent > 0 ? formatMoney(c.spent, 'ru') : ''}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
