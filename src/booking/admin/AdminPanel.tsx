import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CalendarDays, ExternalLink, Loader2, Lock, LogOut, Scissors, Settings2, Users } from 'lucide-react';
import { adminApi, ApiError, getAdminToken, setAdminToken } from '../api';
import { onInternalLinkClick } from '../router';
import { BookingsTab } from './BookingsTab';
import { ClientsTab } from './ClientsTab';
import { ServicesTab } from './ServicesTab';
import { ScheduleTab } from './ScheduleTab';
import { ErrorLine, inputCls } from './ui';

type Tab = 'bookings' | 'clients' | 'services' | 'schedule';

const TABS: { id: Tab; label: string; icon: typeof CalendarDays }[] = [
  { id: 'bookings', label: 'Записи', icon: CalendarDays },
  { id: 'clients', label: 'Клиенты', icon: Users },
  { id: 'services', label: 'Услуги', icon: Scissors },
  { id: 'schedule', label: 'График', icon: Settings2 },
];

export function AdminPanel() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>('bookings');

  useEffect(() => {
    document.title = 'Панель администратора — Elit_lash Studio';
    // Не индексировать панель в поисковиках
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
  }, []);

  useEffect(() => {
    if (!getAdminToken()) {
      setAuthed(false);
      return;
    }
    adminApi
      .session()
      .then(() => setAuthed(true))
      .catch(() => {
        setAdminToken(null);
        setAuthed(false);
      });
  }, []);

  const onAuthError = useCallback(() => {
    setAdminToken(null);
    setAuthed(false);
  }, []);

  if (authed === null) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center text-taupe">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    );
  }

  if (!authed) return <Login onSuccess={() => setAuthed(true)} />;

  return (
    <div className="min-h-screen bg-cream text-espresso">
      <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-gold/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="font-display text-xl sm:text-2xl font-semibold leading-none truncate">Elit_lash Studio</div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-gold-deep mt-1">Панель администратора</div>
          </div>
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-powder">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 min-h-[38px] rounded-lg text-sm transition-colors ${
                  tab === t.id ? 'bg-porcelain shadow-sm font-medium' : 'text-taupe hover:text-espresso'
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <a
              href="/booking"
              onClick={(e) => onInternalLinkClick(e, '/booking')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-sm text-taupe hover:text-espresso hover:bg-powder"
            >
              <ExternalLink className="w-4 h-4" /> Страница записи
            </a>
            <button
              type="button"
              onClick={onAuthError}
              className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-sm text-taupe hover:text-espresso hover:bg-powder"
            >
              <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-28 md:pb-10">
        {tab === 'bookings' && <BookingsTab onAuthError={onAuthError} />}
        {tab === 'clients' && <ClientsTab onAuthError={onAuthError} />}
        {tab === 'services' && <ServicesTab onAuthError={onAuthError} />}
        {tab === 'schedule' && <ScheduleTab onAuthError={onAuthError} />}
      </main>

      {/* Нижнее меню на телефоне */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-ivory/95 backdrop-blur-md border-t border-gold/20 grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              window.scrollTo({ top: 0 });
            }}
            className={`flex flex-col items-center justify-center gap-1 min-h-[60px] text-[11px] ${tab === t.id ? 'text-espresso font-semibold' : 'text-taupe'}`}
          >
            <t.icon className="w-5 h-5" />
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError(null);
    try {
      await adminApi.login(password);
      onSuccess();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ivory via-cream to-[#EFE2D0] flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-porcelain border border-gold/25 rounded-3xl p-7 sm:p-8 space-y-5 shadow-[0_30px_60px_-40px_rgba(42,33,28,0.6)]">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-espresso text-porcelain flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div className="font-display text-3xl font-semibold">Elit_lash Studio</div>
          <div className="text-sm text-taupe">Вход для владельца студии</div>
        </div>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-taupe">Пароль</span>
          <input
            type="password"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${inputCls} min-h-[48px] text-base`}
          />
        </label>
        <ErrorLine message={error} />
        <button
          type="submit"
          disabled={loading || !password}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] rounded-xl bg-espresso text-porcelain font-semibold hover:bg-gold-deep disabled:opacity-60 transition-colors"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Войти
        </button>
        <a href="/" onClick={(e) => onInternalLinkClick(e, '/')} className="block text-center text-xs text-taupe hover:text-espresso">
          ← На сайт
        </a>
      </form>
    </div>
  );
}
