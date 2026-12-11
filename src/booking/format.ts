import type { Language } from '../data/translations';
import type { Service } from '../../shared/types';
import { BOOKING_STRINGS } from './i18n';

const LOCALE: Record<Language, string> = { ru: 'ru-RU', ky: 'ky-KG', en: 'en-GB' };

export function formatMoney(n: number, lang: Language): string {
  const t = BOOKING_STRINGS[lang];
  const num = lang === 'en' ? n.toLocaleString('en-US') : n.toLocaleString('ru-RU').replace(/ /g, ' ');
  return `${num} ${t.currency}`;
}

function fromPrice(n: number, lang: Language): string {
  if (lang === 'ky') return `${formatMoney(n, lang)}дон`;
  return `${BOOKING_STRINGS[lang].priceFrom} ${formatMoney(n, lang)}`;
}

export function servicePriceLabel(
  s: Pick<Service, 'price' | 'priceMax'> & { isAddon?: boolean },
  lang: Language
): string {
  if (s.price === null) return BOOKING_STRINGS[lang].priceOnRequest;
  if (s.isAddon) return `+${formatMoney(s.price, lang)}`;
  if (s.priceMax !== null && s.priceMax > s.price) {
    return `${formatMoney(s.price, lang).replace(` ${BOOKING_STRINGS[lang].currency}`, '')} – ${formatMoney(s.priceMax, lang)}`;
  }
  return formatMoney(s.price, lang);
}

export function totalPriceLabel(
  items: Pick<Service, 'price' | 'priceMax'>[],
  lang: Language
): string {
  const t = BOOKING_STRINGS[lang];
  if (items.length === 0) return '—';
  const known = items.filter((s) => s.price !== null);
  const incomplete = known.length !== items.length;
  if (known.length === 0) return t.priceOnRequest;
  const min = known.reduce((sum, s) => sum + (s.price ?? 0), 0);
  const hasRange = known.some((s) => s.priceMax !== null && s.priceMax > (s.price ?? 0));
  let label = hasRange ? fromPrice(min, lang) : formatMoney(min, lang);
  if (incomplete) label += ` ${t.plusOnRequest}`;
  return label;
}

/** Итог для сохранённой записи */
export function bookingTotalLabel(
  b: { totalPrice: number | null; totalPriceMax: number | null; priceIncomplete: boolean },
  lang: Language
): string {
  const t = BOOKING_STRINGS[lang];
  if (b.totalPrice === null || (b.totalPrice === 0 && b.priceIncomplete)) return t.priceOnRequest;
  let label = b.totalPriceMax !== null ? fromPrice(b.totalPrice, lang) : formatMoney(b.totalPrice, lang);
  if (b.priceIncomplete) label += ` ${t.plusOnRequest}`;
  return label;
}

export function formatDuration(min: number, lang: Language): string {
  const t = BOOKING_STRINGS[lang];
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} ${t.minutesShort}`;
  if (m === 0) return `${h} ${t.hoursShort}`;
  return `${h} ${t.hoursShort} ${m} ${t.minutesShort}`;
}

function dateFromKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

// Кыргызские названия — не во всех браузерах есть данные локали ky
const KY_MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const KY_WEEKDAYS = ['жекшемби', 'дүйшөмбү', 'шейшемби', 'шаршемби', 'бейшемби', 'жума', 'ишемби'];

export function formatDateLong(dateKey: string, lang: Language): string {
  if (lang === 'ky') {
    const d = dateFromKey(dateKey);
    return `${d.getUTCDate()}-${KY_MONTHS[d.getUTCMonth()]}, ${KY_WEEKDAYS[d.getUTCDay()]}`;
  }
  try {
    return new Intl.DateTimeFormat(LOCALE[lang], {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(dateFromKey(dateKey));
  } catch {
    return dateKey;
  }
}

export function formatDateShort(dateKey: string, lang: Language = 'ru'): string {
  try {
    return new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      dateFromKey(dateKey)
    );
  } catch {
    return dateKey;
  }
}

export function formatMonthTitle(monthKey: string, lang: Language): string {
  if (lang === 'ky') {
    const m = Number(monthKey.slice(5, 7)) - 1;
    return `${KY_MONTHS[m].charAt(0).toUpperCase()}${KY_MONTHS[m].slice(1)} ${monthKey.slice(0, 4)}`;
  }
  try {
    const s = new Intl.DateTimeFormat(LOCALE[lang], { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      dateFromKey(`${monthKey}-01`)
    );
    return s.charAt(0).toUpperCase() + s.slice(1);
  } catch {
    return monthKey;
  }
}

export function serviceName(s: Pick<Service, 'nameRu' | 'nameKy' | 'nameEn'>, lang: Language): string {
  if (lang === 'ky' && s.nameKy) return s.nameKy;
  if (lang === 'en' && s.nameEn) return s.nameEn;
  return s.nameRu;
}

export function formatPhone(phone: string): string {
  const m = /^\+996(\d{3})(\d{3})(\d{3})$/.exec(phone);
  return m ? `+996 ${m[1]} ${m[2]} ${m[3]}` : phone;
}
