import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarDays, Check, Loader2, MessageCircle, Phone, X } from 'lucide-react';
import type { ClientBooking } from '../../shared/types';
import { msToDateKey, msToHm } from '../../shared/time';
import { loadLanguage, loadStudioConfig, saveLanguage } from '../data/studioData';
import type { Language } from '../data/translations';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { ApiError, publicApi } from './api';
import { BOOKING_STRINGS, type BookingStrings } from './i18n';
import { bookingTotalLabel, formatDateLong } from './format';
import { forgetMyBooking, loadMyBookings } from './myBookings';
import { onInternalLinkClick } from './router';

const LOGO = '/src/assets/images/logo_elit_lash.png';

interface Item {
  id: number;
  t: string;
  booking: ClientBooking | null;
  error: string | null;
}

/** Страница «Моя запись»: клиент сам смотрит и отменяет свою запись по секретной ссылке */
export function CancelPage() {
  const [language, setLanguage] = useState<Language>(() => loadLanguage());
  const t = BOOKING_STRINGS[language];
  const c = t.cancel;
  const config = useMemo(() => loadStudioConfig(language), [language]);
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    document.title = `${c.pageTitle} — Elit_lash Studio`;
    document.documentElement.lang = language;
  }, [c.pageTitle, language]);

  // Из ссылки (?id=&t=) — одна запись; без параметров — все записи, сохранённые в этом браузере
  const targets = useMemo(() => {
    const qs = new URLSearchParams(window.location.search);
    const id = Number(qs.get('id'));
    const tok = qs.get('t');
    if (id && tok) return [{ id, t: tok }];
    return loadMyBookings()
      .filter((b) => b.startMs > Date.now() - 86_400_000)
      .sort((a, b) => a.startMs - b.startMs)
      .map((b) => ({ id: b.id, t: b.t }));
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all(
      targets.map(async ({ id, t: tok }) => {
        try {
          const { booking } = await publicApi.myBooking(id, tok);
          if (booking.status === 'cancelled' || booking.status === 'completed') forgetMyBooking(id);
          return { id, t: tok, booking, error: null };
        } catch (err) {
          return { id, t: tok, booking: null, error: err instanceof ApiError && err.code === 'not_found' ? 'not_found' : 'failed' };
        }
      })
    ).then((list) => alive && setItems(list));
    return () => {
      alive = false;
    };
  }, [targets]);

  const update = useCallback((id: number, booking: ClientBooking) => {
    setItems((list) => (list ?? []).map((x) => (x.id === id ? { ...x, booking, error: null } : x)));
  }, []);

  const waLink = `${config.contacts.whatsappUrl}?text=${encodeURIComponent(
    language === 'en'
      ? 'Hello! I need help with my booking.'
      : language === 'ky'
        ? 'Саламатсызбы! Жазылуум боюнча жардам керек.'
        : 'Здравствуйте! Мне нужна помощь с записью.'
  )}`;
  const telLink = `tel:${config.contacts.phoneDisplay.replace(/[^\d+]/g, '')}`;

  return (
    <div className="min-h-screen bg-ivory text-espresso">
      <header className="sticky top-0 z-40 bg-ivory/92 backdrop-blur-md border-b border-gold/20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="/booking"
            onClick={(e) => onInternalLinkClick(e, '/booking')}
            className="inline-flex items-center gap-2 text-sm font-medium text-taupe hover:text-espresso transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{t.heading}</span>
          </a>
          <a
            href="/"
            onClick={(e) => onInternalLinkClick(e, '/')}
            className="inline-flex items-center gap-2 font-display text-xl sm:text-2xl font-semibold tracking-tight whitespace-nowrap"
          >
            <img src={LOGO} alt="" width={36} height={36} className="w-9 h-9 rounded-full" />
            {config.contacts.studioName}
          </a>
          <LanguageSwitcher
            language={language}
            onChange={(next) => {
              setLanguage(next);
              saveLanguage(next);
            }}
            variant="compact"
          />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
        <h1 className="font-display text-4xl sm:text-5xl font-medium leading-tight">
          {targets.length > 1 ? c.myBookings : c.pageTitle}
        </h1>

        {items === null ? (
          <div className="py-16 flex justify-center text-taupe">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="bg-porcelain border border-gold/25 rounded-3xl p-6 sm:p-8 space-y-5">
            <p className="text-sm text-espresso/90 leading-relaxed">{c.noSaved}</p>
            <ContactButtons t={t} waLink={waLink} telLink={telLink} />
          </div>
        ) : (
          items.map((it) => (
            <BookingItem key={it.id} item={it} t={t} language={language} waLink={waLink} telLink={telLink} onUpdate={update} />
          ))
        )}

        <div className="pt-2">
          <a
            href="/booking"
            onClick={(e) => onInternalLinkClick(e, '/booking')}
            className="inline-flex items-center gap-2 text-sm underline underline-offset-4 text-taupe hover:text-espresso"
          >
            <CalendarDays className="w-4 h-4" />
            {c.bookAgain}
          </a>
        </div>
      </main>
    </div>
  );
}

function ContactButtons({ t, waLink, telLink }: { t: BookingStrings; waLink: string; telLink: string }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-espresso text-porcelain text-sm font-semibold hover:bg-gold-deep transition-colors"
      >
        <MessageCircle className="w-4 h-4" /> {t.contactStudio}
      </a>
      <a
        href={telLink}
        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border border-gold/40 text-sm font-semibold hover:bg-powder transition-colors"
      >
        <Phone className="w-4 h-4" /> {t.callStudio}
      </a>
    </div>
  );
}

function BookingItem({
  item,
  t,
  language,
  waLink,
  telLink,
  onUpdate,
}: {
  item: Item;
  t: BookingStrings;
  language: Language;
  waLink: string;
  telLink: string;
  onUpdate: (id: number, b: ClientBooking) => void;
}) {
  const c = t.cancel;
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justCancelled, setJustCancelled] = useState(false);
  const b = item.booking;

  if (!b) {
    return (
      <div className="bg-porcelain border border-gold/25 rounded-3xl p-6 sm:p-8 space-y-5">
        <p className="text-sm text-espresso/90">{item.error === 'not_found' ? c.notFound : t.errors.loadFailed}</p>
        <ContactButtons t={t} waLink={waLink} telLink={telLink} />
      </div>
    );
  }

  const doCancel = async () => {
    setBusy(true);
    setError(null);
    try {
      const { booking } = await publicApi.cancel(item.id, item.t);
      forgetMyBooking(item.id);
      onUpdate(item.id, booking);
      setJustCancelled(true);
      setConfirming(false);
    } catch (err) {
      setError(err instanceof ApiError && err.code === 'too_late' ? c.tooLate : err instanceof ApiError && err.code === 'network' ? t.errors.network : t.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  const active = b.status === 'new' || b.status === 'confirmed';
  const statusText = active
    ? c.statusActive
    : b.status === 'completed'
      ? c.statusCompleted
      : b.cancelledBy === 'admin'
        ? c.statusCancelledStudio
        : c.statusCancelledClient;
  const deadline = `${formatDateLong(msToDateKey(b.cancelDeadlineMs), language)}, ${msToHm(b.cancelDeadlineMs)}`;

  return (
    <section className="bg-porcelain border border-gold/25 rounded-3xl p-6 sm:p-8 space-y-5">
      {justCancelled ? (
        <div className="flex gap-3 items-start">
          <span className="w-10 h-10 shrink-0 rounded-full bg-espresso text-porcelain flex items-center justify-center">
            <Check className="w-5 h-5" />
          </span>
          <div>
            <div className="font-display text-2xl font-semibold">{c.doneTitle}</div>
            <p className="text-sm text-taupe">{c.doneText}</p>
          </div>
        </div>
      ) : (
        <div
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
            active ? 'bg-[#E4EEE4] text-[#2F5A36] border-[#BFD6C1]' : 'bg-powder text-taupe border-gold/20'
          }`}
        >
          {statusText}
        </div>
      )}

      <dl className="text-sm divide-y divide-gold/15 border-y border-gold/15">
        <Row label={t.bookingNumber} value={`#${b.id}`} />
        <Row label={t.nameLabel} value={b.clientName} />
        <Row label={t.summaryServices} value={b.services.map((s) => s.name).join(', ')} />
        <Row label={t.summaryDate} value={formatDateLong(msToDateKey(b.startMs), language)} />
        <Row label={t.summaryTime} value={`${msToHm(b.startMs)} – ${msToHm(b.endMs)}`} />
        <Row label={t.summaryTotal} value={bookingTotalLabel(b, language)} />
        <Row label={t.summaryMaster} value={t.master.name} />
      </dl>

      {error && (
        <div role="alert" className="px-4 py-3 rounded-xl bg-[#F6E3DD] text-sm text-[#7A2E1F]">
          {error}
        </div>
      )}

      {active && b.canCancel && !confirming && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[50px] px-6 rounded-xl border border-[#E8C3B8] text-[#7A2E1F] text-sm font-semibold hover:bg-[#F6E3DD] transition-colors"
          >
            <X className="w-4 h-4" /> {c.cancelButton}
          </button>
          <p className="text-xs text-taupe">
            {c.until} {deadline}
          </p>
        </div>
      )}

      {active && b.canCancel && confirming && (
        <div className="rounded-2xl bg-[#F6E3DD]/60 border border-[#E8C3B8] p-4 sm:p-5 space-y-4">
          <p className="text-sm text-espresso">{c.confirmQuestion}</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => void doCancel()}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-[#7A2E1F] text-porcelain text-sm font-semibold disabled:opacity-60"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
              {busy ? c.cancelling : c.confirmYes}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={busy}
              className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-xl border border-gold/40 text-sm font-semibold hover:bg-powder"
            >
              {c.confirmNo}
            </button>
          </div>
        </div>
      )}

      {active && !b.canCancel && (
        <div className="space-y-4">
          <p className="text-sm text-espresso/90">{c.tooLate}</p>
          <ContactButtons t={t} waLink={waLink} telLink={telLink} />
        </div>
      )}

    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-taupe shrink-0">{label}</dt>
      <dd className="font-medium text-right first-letter:uppercase">{value}</dd>
    </div>
  );
}

export default CancelPage;
