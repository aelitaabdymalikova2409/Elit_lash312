import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Loader2,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react';
import type { Service } from '../../shared/types';
import { msToDateKey, msToHm, shiftMonth, todayKey } from '../../shared/time';
import { loadLanguage, loadStudioConfig, saveLanguage } from '../data/studioData';
import type { Language } from '../data/translations';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { ResilientImage } from '../components/ResilientImage';
import { ApiError, publicApi, type AvailabilityResponse, type CreatedBooking } from './api';
import { BOOKING_STRINGS, type BookingStrings } from './i18n';
import {
  bookingTotalLabel,
  formatDateLong,
  formatDuration,
  formatPhone,
  servicePriceLabel,
  serviceName,
  totalPriceLabel,
} from './format';
import { MonthCalendar } from './MonthCalendar';
import { onInternalLinkClick } from './router';
import { cancelHref, saveMyBooking, upcomingMyBookings, type SavedBooking } from './myBookings';

type Step = 1 | 2 | 3 | 'done';

const STUDIO_WHATSAPP = '996550962404';

// Фото мастера Аэлиты для карточки «Ваш мастер»
const MASTER_PHOTO = '/src/assets/images/master_aelita.jpg';

function errorText(err: unknown, t: BookingStrings): string {
  if (err instanceof ApiError) {
    switch (err.code) {
      case 'slot_taken':
        return t.errors.slotTaken;
      case 'too_many':
        return t.errors.tooMany;
      case 'network':
        return t.errors.network;
      case 'no_db':
        return t.errors.noDb;
      case 'name':
        return t.errors.name;
      case 'phone':
        return t.errors.phone;
      case 'need_main':
        return t.needMain;
    }
  }
  return t.errors.generic;
}

function waNumber(url: string): string {
  const digits = url.replace(/\D/g, '');
  return digits.length >= 10 ? digits : STUDIO_WHATSAPP;
}

export function BookingPage() {
  const [language, setLanguage] = useState<Language>(() => loadLanguage());
  const t = BOOKING_STRINGS[language];
  const config = useMemo(() => loadStudioConfig(language), [language]);
  const studioWa = waNumber(config.contacts.whatsappUrl);

  const [services, setServices] = useState<Service[] | null>(null);
  const [servicesError, setServicesError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [step, setStep] = useState<Step>(1);

  const [month, setMonth] = useState(() => todayKey().slice(0, 7));
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [availLoading, setAvailLoading] = useState(false);
  const [availError, setAvailError] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+996 ');
  const [comment, setComment] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<CreatedBooking | null>(null);
  const [cancelInfo, setCancelInfo] = useState<{ link: string; deadlineMs: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [myUpcoming, setMyUpcoming] = useState<SavedBooking[]>(() => upcomingMyBookings());

  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = t.pageTitle;
    document.documentElement.lang = language;
  }, [t.pageTitle, language]);

  const changeLanguage = (next: Language) => {
    setLanguage(next);
    saveLanguage(next);
  };

  const loadServices = useCallback(() => {
    setServicesError(null);
    publicApi
      .services()
      .then(({ services: list }) => {
        setServices(list);
        const slug = new URLSearchParams(window.location.search).get('service');
        const pre = slug ? list.find((s) => s.slug === slug) : undefined;
        if (pre) setSelectedIds((prev) => (prev.length ? prev : [pre.id]));
      })
      .catch((err) => {
        setServices(null);
        setServicesError(err instanceof ApiError && err.code === 'no_db' ? t.errors.noDb : t.errors.loadFailed);
      });
  }, [t.errors.loadFailed, t.errors.noDb]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const selected = useMemo(
    () => (services ? selectedIds.map((id) => services.find((s) => s.id === id)).filter((s): s is Service => !!s) : []),
    [services, selectedIds]
  );
  const durationMin = selected.reduce((sum, s) => sum + s.durationMin, 0);

  const toggleService = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setTime(null);
  };

  // ── Свободное время ──
  const idsKey = selectedIds.join(',');
  const fetchAvailability = useCallback(
    async (opts: { silent?: boolean } = {}) => {
      if (!idsKey) return;
      if (!opts.silent) setAvailLoading(true);
      setAvailError(null);
      try {
        const data = await publicApi.availability(month, idsKey.split(',').map(Number));
        setAvailability(data);
      } catch (err) {
        if (!opts.silent) setAvailError(errorText(err, t));
      } finally {
        if (!opts.silent) setAvailLoading(false);
      }
    },
    [month, idsKey, t]
  );

  useEffect(() => {
    if (step === 2 || step === 3) void fetchAvailability();
  }, [step, fetchAvailability]);

  // Синхронизация: обновление при возврате на вкладку и раз в минуту
  useEffect(() => {
    if (step !== 2) return;
    const refresh = () => {
      if (document.visibilityState === 'visible') void fetchAvailability({ silent: true });
    };
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [step, fetchAvailability]);

  const daySlots = availability && availability.month === month ? availability.days : null;

  // Автовыбор ближайшего свободного дня и проверка, что выбранное время ещё свободно
  useEffect(() => {
    if (!daySlots) return;
    if (date && date.startsWith(month)) {
      const list = daySlots[date] ?? [];
      if (list.length > 0) {
        if (time && !list.includes(time)) {
          setTime(null);
          setNotice(t.slotGone);
        }
        return;
      }
      if (time) {
        setTime(null);
        setNotice(t.slotGone);
      }
    }
    const first = Object.keys(daySlots)
      .sort()
      .find((d) => daySlots[d].length > 0);
    setDate(first ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [daySlots]);

  const today = availability?.today ?? todayKey();
  const horizonMonth = (availability?.horizonEnd ?? today).slice(0, 7);
  const slotsForDate = date && daySlots ? daySlots[date] ?? [] : [];
  const monthHasSlots = daySlots ? Object.values(daySlots).some((l) => l.length > 0) : true;

  const grouped = useMemo(() => {
    const g: { label: string; items: string[] }[] = [
      { label: t.morning, items: [] },
      { label: t.afternoon, items: [] },
      { label: t.evening, items: [] },
    ];
    for (const s of slotsForDate) {
      const h = Number(s.slice(0, 2));
      g[h < 12 ? 0 : h < 17 ? 1 : 2].items.push(s);
    }
    return g.filter((x) => x.items.length > 0);
  }, [slotsForDate, t.morning, t.afternoon, t.evening]);

  const goTo = (next: Step) => {
    setStep(next);
    setNotice(null);
    setSubmitError(null);
    window.requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const hasMain = selected.some((s) => !s.isAddon);
  const canNext = step === 1 ? hasMain : step === 2 ? Boolean(date && time) : false;

  // ── Отправка ──
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!date || !time || selected.length === 0) return;
    if (name.trim().length < 2) {
      setSubmitError(t.errors.name);
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9) {
      setSubmitError(t.errors.phone);
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const { booking, cancelToken, cancelDeadlineMs } = await publicApi.book({
        serviceIds: selectedIds,
        date,
        time,
        name: name.trim(),
        phone,
        comment: comment.trim() || undefined,
        website: honeypot,
      });
      setResult(booking);
      if (cancelToken) {
        saveMyBooking({ id: booking.id, t: cancelToken, startMs: booking.startMs });
        setMyUpcoming(upcomingMyBookings());
        setCancelInfo({ link: `${window.location.origin}${cancelHref(booking.id, cancelToken)}`, deadlineMs: cancelDeadlineMs });
      }
      goTo('done');
    } catch (err) {
      const msg = errorText(err, t);
      if (err instanceof ApiError && err.code === 'slot_taken') {
        setTime(null);
        setNotice(msg);
        setStep(2);
        void fetchAvailability();
      } else {
        setSubmitError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappBookingLink = useMemo(() => {
    if (!result) return '';
    const lines = [
      t.waHello,
      '',
      `${t.waName}: ${result.clientName}`,
      `${t.waPhone}: ${formatPhone(result.clientPhone)}`,
      `${t.waService}: ${result.services.map((s) => s.name).join(', ')}`,
      `${t.waDate}: ${formatDateLong(msToDateKey(result.startMs), language)}`,
      `${t.waTime}: ${msToHm(result.startMs)}`,
      `${t.waPrice}: ${bookingTotalLabel(result, language)}`,
      `${t.waMaster}: ${t.master.name}`,
      `${t.waNumber}: #${result.id}`,
    ];
    return `https://wa.me/${studioWa}?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [result, t, language, studioWa]);

  const contactLink = `https://wa.me/${studioWa}?text=${encodeURIComponent(
    language === 'en' ? 'Hello! I have a question about booking.' : language === 'ky' ? 'Саламатсызбы! Жазылуу боюнча суроом бар.' : 'Здравствуйте! У меня вопрос по записи.'
  )}`;

  const resetAll = () => {
    setResult(null);
    setSelectedIds([]);
    setDate(null);
    setTime(null);
    setComment('');
    goTo(1);
  };

  const renderCard = (s: Service) => {
    const on = selectedIds.includes(s.id);
    return (
      <button
        key={s.id}
        type="button"
        onClick={() => toggleService(s.id)}
        aria-pressed={on}
        className={`group text-left flex gap-4 p-3 pr-4 rounded-2xl border transition-all duration-200 ${
          on
            ? 'bg-porcelain border-espresso shadow-[0_14px_30px_-18px_rgba(42,33,28,0.55)]'
            : 'bg-porcelain border-gold/20 hover:border-gold/60 hover:-translate-y-0.5'
        }`}
      >
        <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-xl overflow-hidden bg-powder">
          <ResilientImage
            src={s.image}
            alt={serviceName(s, language)}
            fallbackTitle=""
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-xl font-semibold leading-tight text-espresso">
              {serviceName(s, language)}
            </h3>
            <span
              className={`mt-0.5 w-6 h-6 shrink-0 rounded-full border flex items-center justify-center transition-colors ${
                on ? 'bg-espresso border-espresso text-porcelain' : 'border-gold/50 text-transparent'
              }`}
              aria-hidden="true"
            >
              <Check className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-end justify-between gap-2 mt-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-taupe whitespace-nowrap">
              {s.durationMin > 0 ? (
                <>
                  <Clock className="w-3.5 h-3.5 text-gold" />
                  {formatDuration(s.durationMin, language)}
                </>
              ) : (
                t.addonTag
              )}
            </span>
            <span
              className={`text-sm font-semibold tabular-nums text-right ${
                s.price === null ? 'text-taupe font-medium' : 'text-gold-deep'
              }`}
            >
              {servicePriceLabel(s, language)}
            </span>
          </div>
        </div>
      </button>
    );
  };

  // ── Разметка ──
  const summary = (
    <SummaryCard
      t={t}
      language={language}
      selected={selected}
      durationMin={durationMin}
      date={date}
      time={step === 1 ? null : time}
    />
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-ivory text-espresso">
        {/* Верхняя панель */}
        <header className="sticky top-0 z-40 bg-ivory/92 backdrop-blur-md border-b border-gold/20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <a
              href="/"
              onClick={(e) => onInternalLinkClick(e, '/')}
              className="inline-flex items-center gap-2 text-sm font-medium text-taupe hover:text-espresso transition-colors min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{t.backToSite}</span>
            </a>
            <a
              href="/"
              onClick={(e) => onInternalLinkClick(e, '/')}
              className="inline-flex items-center gap-2 font-display text-xl sm:text-2xl font-semibold tracking-tight whitespace-nowrap"
            >
              <img
                src="/src/assets/images/logo_elit_lash.png"
                alt=""
                width={36}
                height={36}
                className="w-9 h-9 rounded-full"
              />
              {config.contacts.studioName}
            </a>
            <LanguageSwitcher language={language} onChange={changeLanguage} variant="compact" />
          </div>
        </header>

        <main className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 lg:pb-20 ${step === 1 || step === 2 ? 'pb-32' : 'pb-12'}`}>
          {/* Заголовок */}
          <div className="max-w-2xl space-y-3 mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-gold-deep">
              <Sparkles className="w-3.5 h-3.5" />
              Elit_lash Studio
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.05] tracking-tight">
              {t.heading}
            </h1>
            <p className="text-sm sm:text-base text-taupe leading-relaxed">{t.subheading}</p>
          </div>

          {/* Мастер */}
          <MasterCard t={t} image={MASTER_PHOTO} />

          {step !== 'done' && myUpcoming.length > 0 && (
            <a
              href="/booking/cancel"
              onClick={(e) => onInternalLinkClick(e, '/booking/cancel')}
              className="-mt-4 mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 rounded-2xl bg-[#F3E6D2] border border-[#E2C79E] text-sm hover:border-gold transition-colors"
            >
              <span>
                <CalendarDays className="inline w-4 h-4 mr-1.5 -mt-0.5 text-gold-deep" />
                {t.cancel.banner}:{' '}
                <b className="first-letter:uppercase">
                  {formatDateLong(msToDateKey(myUpcoming[0].startMs), language)}, {msToHm(myUpcoming[0].startMs)}
                </b>
              </span>
              <span className="font-semibold underline underline-offset-4">{t.cancel.manage}</span>
            </a>
          )}

          <div ref={topRef} className="scroll-mt-24" />

          {step !== 'done' && <Stepper t={t} step={step} onGo={(s) => (s < step ? goTo(s) : undefined)} />}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8 min-w-0">
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.section
                    key="s1"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <SectionTitle title={t.servicesTitle} hint={t.servicesHint} />
                    {servicesError ? (
                      <ErrorBox message={servicesError} retry={t.errors.retry} onRetry={loadServices} waLink={contactLink} waLabel={t.contactStudio} />
                    ) : !services ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <div key={i} className="h-28 rounded-2xl bg-powder/60 animate-pulse" />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {services.filter((s) => !s.isAddon).map(renderCard)}
                        </div>
                        {services.some((s) => s.isAddon) && (
                          <div>
                            <div className="mb-3">
                              <h3 className="font-display text-xl sm:text-2xl font-medium">{t.addonsTitle}</h3>
                              <p className="text-sm text-taupe">{t.addonsHint}</p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {services.filter((s) => s.isAddon).map(renderCard)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.section>
                )}

                {step === 2 && (
                  <motion.section
                    key="s2"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <SectionTitle title={t.dateTitle} hint={t.dateHint} />
                    {notice && (
                      <div role="alert" className="mb-4 px-4 py-3 rounded-xl bg-[#F3E6D2] text-sm text-espresso">
                        {notice}
                      </div>
                    )}
                    {availError ? (
                      <ErrorBox
                        message={availError}
                        retry={t.errors.retry}
                        onRetry={() => void fetchAvailability()}
                        waLink={contactLink}
                        waLabel={t.contactStudio}
                      />
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="bg-porcelain border border-gold/20 rounded-3xl p-4 sm:p-6">
                          <MonthCalendar
                            month={month}
                            onMonthChange={(m) => {
                              setMonth(m);
                              setNotice(null);
                            }}
                            canPrev={month > today.slice(0, 7)}
                            canNext={month < horizonMonth}
                            selected={date}
                            onSelect={(d) => {
                              setDate(d);
                              setTime(null);
                              setNotice(null);
                            }}
                            dayMeta={(d) => {
                              const st = availability?.month === month ? availability.dayStatus?.[d] : undefined;
                              return {
                                disabled: !daySlots || (daySlots[d]?.length ?? 0) === 0,
                                tone: st === 'off' ? 'closed' : st === 'full' ? 'full' : 'default',
                              };
                            }}
                            today={today}
                            language={language}
                            loading={availLoading}
                          />
                          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-taupe">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-3 h-3 rounded border border-gold/40 bg-porcelain" /> {t.legendFree}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-3 h-3 rounded bg-powder" /> <span className="line-through decoration-gold/60">{t.legendFull}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-3 h-3 rounded bg-[repeating-linear-gradient(135deg,#EFE6DD,#EFE6DD_2px,#F5EFE8_2px,#F5EFE8_4px)] border border-gold/20" /> {t.legendOff}
                            </span>
                          </div>
                          {daySlots && !monthHasSlots && (
                            <p className="mt-4 text-sm text-taupe">
                              {t.noSlotsMonth}{' '}
                              {month < horizonMonth && (
                                <button
                                  type="button"
                                  onClick={() => setMonth(shiftMonth(month, 1))}
                                  className="underline underline-offset-4 text-espresso"
                                >
                                  {t.next} →
                                </button>
                              )}
                            </p>
                          )}
                        </div>

                        <div className="bg-porcelain border border-gold/20 rounded-3xl p-4 sm:p-6 min-h-[260px]">
                          {availLoading && !daySlots ? (
                            <div className="h-full flex items-center justify-center py-10 text-taupe">
                              <Loader2 className="w-5 h-5 animate-spin" />
                            </div>
                          ) : !date ? (
                            <div className="h-full flex flex-col items-center justify-center text-center py-10 text-taupe gap-3">
                              <CalendarDays className="w-7 h-7 text-gold" />
                              <span className="text-sm">{t.pickDayFirst}</span>
                            </div>
                          ) : (
                            <div className="space-y-5">
                              <div className="font-display text-xl font-semibold first-letter:uppercase">
                                {formatDateLong(date, language)}
                              </div>
                              {grouped.length === 0 ? (
                                <p className="text-sm text-taupe">{t.noSlotsDay}</p>
                              ) : (
                                grouped.map((g) => (
                                  <div key={g.label}>
                                    <div className="text-[11px] uppercase tracking-[0.16em] text-taupe mb-2">{g.label}</div>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                      {g.items.map((s) => (
                                        <button
                                          key={s}
                                          type="button"
                                          onClick={() => {
                                            setTime(s);
                                            setNotice(null);
                                          }}
                                          aria-pressed={time === s}
                                          className={`min-h-[44px] rounded-xl text-sm font-semibold tabular-nums transition-all duration-200 ${
                                            time === s
                                              ? 'bg-espresso text-porcelain shadow-[0_8px_20px_-10px_rgba(42,33,28,0.7)]'
                                              : 'bg-ivory border border-gold/25 text-espresso hover:border-gold hover:bg-[#F3E6D2]'
                                          }`}
                                        >
                                          {s}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.section>
                )}

                {step === 3 && date && time && (
                  <motion.section
                    key="s3"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <SectionTitle title={t.formTitle} />
                    <form onSubmit={submit} className="bg-porcelain border border-gold/20 rounded-3xl p-5 sm:p-8 space-y-5" noValidate>
                      <div className="lg:hidden">{summary}</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label={t.nameLabel}>
                          <input
                            type="text"
                            autoComplete="name"
                            required
                            maxLength={80}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t.namePlaceholder}
                            className={inputClass}
                          />
                        </Field>
                        <Field label={t.phoneLabel}>
                          <input
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            required
                            maxLength={24}
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s()-]/g, ''))}
                            placeholder={t.phonePlaceholder}
                            className={`${inputClass} tabular-nums`}
                          />
                        </Field>
                      </div>
                      <Field label={t.commentLabel}>
                        <textarea
                          rows={3}
                          maxLength={500}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder={t.commentPlaceholder}
                          className={`${inputClass} resize-none`}
                        />
                      </Field>
                      {/* Ловушка для ботов — скрыта от людей */}
                      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                        <label>
                          Website
                          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                        </label>
                      </div>

                      {submitError && (
                        <div role="alert" className="px-4 py-3 rounded-xl bg-[#F6E3DD] text-sm text-[#7A2E1F]">
                          {submitError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full inline-flex items-center justify-center gap-2 min-h-[56px] px-6 rounded-2xl bg-espresso text-porcelain text-sm sm:text-base font-semibold tracking-[0.12em] hover:bg-gold-deep disabled:opacity-70 transition-colors shadow-[0_18px_40px_-20px_rgba(42,33,28,0.8)]"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" /> {t.confirming}
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" /> {t.confirm}
                          </>
                        )}
                      </button>
                      <p className="text-xs text-taupe text-center leading-relaxed">{t.consent}</p>
                      <button
                        type="button"
                        onClick={() => goTo(2)}
                        className="lg:hidden w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border border-gold/30 text-sm font-medium"
                      >
                        <ArrowLeft className="w-4 h-4" /> {t.back}
                      </button>
                    </form>
                  </motion.section>
                )}

                {step === 'done' && result && (
                  <motion.section
                    key="done"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-porcelain border border-gold/25 rounded-3xl p-6 sm:p-10 text-center space-y-6"
                  >
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.1, type: 'spring', stiffness: 260, damping: 18 }}
                      className="mx-auto w-16 h-16 rounded-full bg-espresso text-porcelain flex items-center justify-center"
                    >
                      <Check className="w-7 h-7" />
                    </motion.div>
                    <div className="space-y-3">
                      <h2 className="font-display text-3xl sm:text-4xl font-medium leading-tight [text-wrap:balance]">
                        {t.thanksTitle}
                      </h2>
                      <p className="text-base text-espresso/90">
                        {t.thanksLine1}
                        <br />
                        {t.thanksLine2}
                      </p>
                    </div>

                    <dl className="text-left max-w-md mx-auto divide-y divide-gold/15 border-y border-gold/15 text-sm">
                      <SummaryRow label={t.bookingNumber} value={`#${result.id}`} />
                      <SummaryRow label={t.nameLabel} value={result.clientName} />
                      <SummaryRow label={t.phoneLabel} value={formatPhone(result.clientPhone)} />
                      <SummaryRow label={t.summaryServices} value={result.services.map((s) => s.name).join(', ')} />
                      <SummaryRow label={t.summaryDate} value={formatDateLong(msToDateKey(result.startMs), language)} />
                      <SummaryRow label={t.summaryTime} value={`${msToHm(result.startMs)} – ${msToHm(result.endMs)}`} />
                      <SummaryRow label={t.summaryTotal} value={bookingTotalLabel(result, language)} />
                      <SummaryRow label={t.summaryMaster} value={t.master.name} />
                    </dl>

                    <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                      <a
                        href={whatsappBookingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-2xl bg-espresso text-porcelain text-sm font-semibold hover:bg-gold-deep transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        {t.sendWhatsApp}
                      </a>
                      <a
                        href={contactLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-2xl border border-gold/40 text-espresso text-sm font-semibold hover:bg-powder transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                        {t.contactStudio}
                      </a>
                    </div>
                    {cancelInfo && (
                      <div className="max-w-md mx-auto text-left rounded-2xl border border-gold/25 bg-ivory p-4 sm:p-5 space-y-3">
                        <div>
                          <div className="font-semibold text-sm">{t.cancel.manageTitle}</div>
                          <p className="text-xs text-taupe">{t.cancel.manageHint}</p>
                        </div>
                        <div className="flex gap-2">
                          <input
                            readOnly
                            value={cancelInfo.link}
                            aria-label={t.cancel.linkLabel}
                            onFocus={(e) => e.currentTarget.select()}
                            className="flex-1 min-w-0 min-h-[42px] px-3 rounded-xl bg-porcelain border border-gold/25 text-xs text-taupe"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(cancelInfo.link).then(() => {
                                setCopied(true);
                                window.setTimeout(() => setCopied(false), 2000);
                              });
                            }}
                            className="shrink-0 min-h-[42px] px-3.5 rounded-xl border border-gold/40 text-xs font-semibold hover:bg-powder"
                          >
                            {copied ? t.cancel.copied : t.cancel.copy}
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <a
                            href={cancelInfo.link.replace(window.location.origin, '')}
                            onClick={(e) => onInternalLinkClick(e, cancelInfo.link.replace(window.location.origin, ''))}
                            className="text-sm font-semibold text-[#7A2E1F] underline underline-offset-4"
                          >
                            {t.cancel.cancelButton}
                          </a>
                          <span className="text-[11px] text-taupe">
                            {t.cancel.until} {formatDateLong(msToDateKey(cancelInfo.deadlineMs), language)}, {msToHm(cancelInfo.deadlineMs)}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-5 text-sm">
                      <button type="button" onClick={resetAll} className="underline underline-offset-4 text-taupe hover:text-espresso">
                        {t.newBooking}
                      </button>
                      <a
                        href="/"
                        onClick={(e) => onInternalLinkClick(e, '/')}
                        className="underline underline-offset-4 text-taupe hover:text-espresso"
                      >
                        {t.backToSite}
                      </a>
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>
            </div>

            {/* Сводка (компьютер) */}
            {step !== 'done' && (
              <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 space-y-4">
                {summary}
                {step === 1 && selected.length > 0 && !hasMain && (
                  <p className="text-xs text-taupe px-1">{t.needMain}</p>
                )}
                <NavButtons t={t} step={step} canNext={canNext} onBack={() => step !== 1 && goTo((step - 1) as Step)} onNext={() => canNext && goTo((step + 1) as Step)} />
                <a
                  href={contactLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-xs text-taupe hover:text-espresso py-2"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> {t.contactStudio}
                </a>
              </aside>
            )}
          </div>
        </main>

        {/* Нижняя панель (телефон/планшет) */}
        {step !== 'done' && step !== 3 && (
          <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-porcelain/95 backdrop-blur-md border-t border-gold/20 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="max-w-2xl mx-auto flex items-center gap-3">
              {step !== 1 && (
                <button
                  type="button"
                  onClick={() => goTo((step - 1) as Step)}
                  aria-label={t.back}
                  className="w-12 h-12 shrink-0 inline-flex items-center justify-center rounded-xl border border-gold/30 text-espresso"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div className="flex-1 min-w-0">
                {selected.length === 0 ? (
                  <div className="text-xs text-taupe">{t.emptySummary}</div>
                ) : !hasMain ? (
                  <div className="text-xs text-taupe">{t.needMain}</div>
                ) : (
                  <>
                    <div className="text-sm font-semibold tabular-nums truncate">{totalPriceLabel(selected, language)}</div>
                    <div className="text-xs text-taupe truncate">
                      {formatDuration(durationMin, language)}
                      {step === 2 && date && time ? ` · ${formatDateLong(date, language)}, ${time}` : ''}
                    </div>
                  </>
                )}
              </div>
              <button
                type="button"
                disabled={!canNext}
                onClick={() => goTo((step + 1) as Step)}
                className="shrink-0 inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl bg-espresso text-porcelain text-sm font-semibold disabled:opacity-40 transition-opacity"
              >
                {t.next}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

// ───────────────────────── Вспомогательные блоки ─────────────────────────

const inputClass =
  'w-full min-h-[50px] px-4 py-3 rounded-xl bg-ivory border border-gold/25 text-base text-espresso placeholder:text-taupe/60 focus:outline-none focus:border-espresso focus:ring-2 focus:ring-gold/20 transition-colors';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-taupe">{label}</span>
      {children}
    </label>
  );
}

function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-5 space-y-1">
      <h2 className="font-display text-2xl sm:text-3xl font-medium">{title}</h2>
      {hint && <p className="text-sm text-taupe">{hint}</p>}
    </div>
  );
}

function MasterCard({ t, image }: { t: BookingStrings; image: string }) {
  return (
    <section className="mb-10 sm:mb-12 relative overflow-hidden rounded-3xl border border-gold/25 bg-gradient-to-br from-porcelain via-cream to-[#EFE2D0]">
      <div className="flex flex-col sm:flex-row gap-5 sm:gap-8 p-5 sm:p-7 items-start sm:items-center">
        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden ring-4 ring-porcelain shadow-[0_18px_40px_-22px_rgba(42,33,28,0.7)] shrink-0 bg-powder">
          <ResilientImage src={image} alt={t.master.name} fallbackTitle={t.master.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0 space-y-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-gold-deep">{t.master.kicker}</div>
            <div className="font-display text-3xl sm:text-4xl font-semibold leading-tight">{t.master.name}</div>
            <div className="text-sm text-taupe">{t.master.role}</div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div>
              <span className="text-taupe">{t.master.experienceLabel}: </span>
              <span className="font-semibold">{t.master.experienceValue}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5" aria-label={t.master.specializationLabel}>
            {t.master.specializations.map((s) => (
              <span key={s} className="px-3 py-1 rounded-full bg-porcelain/80 border border-gold/25 text-xs text-espresso">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Stepper({ t, step, onGo }: { t: BookingStrings; step: 1 | 2 | 3; onGo: (s: 1 | 2 | 3) => void }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8 overflow-x-auto pb-1">
      {t.steps.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        const state = n < step ? 'done' : n === step ? 'current' : 'todo';
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onGo(n)}
              disabled={state !== 'done'}
              className="flex items-center gap-2 disabled:cursor-default"
            >
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                  state === 'current'
                    ? 'bg-espresso text-porcelain'
                    : state === 'done'
                      ? 'bg-gold text-porcelain'
                      : 'bg-powder text-taupe'
                }`}
              >
                {state === 'done' ? <Check className="w-3.5 h-3.5" /> : n}
              </span>
              <span
                className={`text-sm ${state === 'todo' ? 'text-taupe' : 'text-espresso font-medium'} ${
                  state === 'current' ? '' : 'hidden sm:inline'
                }`}
              >
                {label}
              </span>
            </button>
            {i < 2 && <span className="w-6 sm:w-12 h-px bg-gold/30" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-taupe shrink-0">{label}</dt>
      <dd className="font-medium text-espresso text-right first-letter:uppercase">{value}</dd>
    </div>
  );
}

function SummaryCard({
  t,
  language,
  selected,
  durationMin,
  date,
  time,
}: {
  t: BookingStrings;
  language: Language;
  selected: Service[];
  durationMin: number;
  date: string | null;
  time: string | null;
}) {
  return (
    <div className="bg-porcelain border border-gold/25 rounded-3xl p-5 sm:p-6">
      <div className="font-display text-2xl font-semibold mb-3">{t.summaryTitle}</div>
      {selected.length === 0 ? (
        <p className="text-sm text-taupe py-2">{t.emptySummary}</p>
      ) : (
        <dl className="text-sm divide-y divide-gold/15">
          <div className="py-2.5">
            <dt className="text-taupe mb-1.5">{t.summaryServices}</dt>
            <dd className="space-y-1.5">
              {selected.map((s) => (
                <div key={s.id} className="flex justify-between gap-3">
                  <span className="text-espresso">{serviceName(s, language)}</span>
                  <span className="text-taupe tabular-nums whitespace-nowrap">{servicePriceLabel(s, language)}</span>
                </div>
              ))}
            </dd>
          </div>
          <SummaryRow label={t.summaryDuration} value={formatDuration(durationMin, language)} />
          {date && <SummaryRow label={t.summaryDate} value={formatDateLong(date, language)} />}
          {date && time && <SummaryRow label={t.summaryTime} value={time} />}
          <SummaryRow label={t.summaryMaster} value={t.master.name} />
          <div className="flex items-start justify-between gap-4 pt-3">
            <dt className="font-medium text-espresso">{t.summaryTotal}</dt>
            <dd className="font-display text-2xl font-semibold text-gold-deep tabular-nums text-right leading-tight">
              {totalPriceLabel(selected, language)}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}

function NavButtons({
  t,
  step,
  canNext,
  onBack,
  onNext,
}: {
  t: BookingStrings;
  step: 1 | 2 | 3;
  canNext: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  if (step === 3) {
    return (
      <button
        type="button"
        onClick={onBack}
        className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl border border-gold/30 text-sm font-medium hover:bg-powder transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> {t.back}
      </button>
    );
  }
  return (
    <div className="flex gap-3">
      {step !== 1 && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 min-h-[52px] px-5 rounded-xl border border-gold/30 text-sm font-medium hover:bg-powder transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        className="flex-1 inline-flex items-center justify-center gap-2 min-h-[52px] rounded-xl bg-espresso text-porcelain text-sm font-semibold hover:bg-gold-deep disabled:opacity-40 disabled:hover:bg-espresso transition-colors"
      >
        {t.next} <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function ErrorBox({
  message,
  retry,
  onRetry,
  waLink,
  waLabel,
}: {
  message: string;
  retry: string;
  onRetry: () => void;
  waLink: string;
  waLabel: string;
}) {
  return (
    <div className="bg-porcelain border border-gold/25 rounded-3xl p-6 sm:p-8 text-center space-y-4">
      <p className="text-sm text-espresso">{message}</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[46px] px-5 rounded-xl border border-gold/40 text-sm font-medium hover:bg-powder transition-colors"
        >
          {retry}
        </button>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-xl bg-espresso text-porcelain text-sm font-semibold hover:bg-gold-deep transition-colors"
        >
          <MessageCircle className="w-4 h-4" /> {waLabel}
        </a>
      </div>
    </div>
  );
}

export default BookingPage;
