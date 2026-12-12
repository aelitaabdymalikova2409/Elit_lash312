import { useEffect, useState } from 'react';
import type { Language } from '../data/translations';

// Бегущая строка с погодой в Бишкеке.
// Данные: Open-Meteo (бесплатно, без API-ключа), обновление каждые 15 минут.
const LAT = 42.87;
const LON = 74.59;
const REFRESH_MS = 15 * 60 * 1000;
const CACHE_KEY = 'elit_lash_weather_v1';

const API_URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
  '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
  '&wind_speed_unit=ms&timezone=Asia%2FBishkek&forecast_days=4';

interface WeatherData {
  fetchedAt: number;
  current: { temp: number; feels: number; humidity: number; code: number; wind: number };
  daily: { date: string; code: number; max: number; min: number }[];
}

type Kind = 'clear' | 'mostlyClear' | 'partly' | 'overcast' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'showers' | 'snowShowers' | 'storm';

const ICON: Record<Kind, string> = {
  clear: '☀️',
  mostlyClear: '🌤️',
  partly: '⛅',
  overcast: '☁️',
  fog: '🌫️',
  drizzle: '🌦️',
  rain: '🌧️',
  snow: '❄️',
  showers: '🌧️',
  snowShowers: '🌨️',
  storm: '⛈️',
};

function kindOf(code: number): Kind {
  if (code === 0) return 'clear';
  if (code === 1) return 'mostlyClear';
  if (code === 2) return 'partly';
  if (code === 3) return 'overcast';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code >= 61 && code <= 67) return 'rain';
  if (code >= 71 && code <= 77) return 'snow';
  if (code >= 80 && code <= 82) return 'showers';
  if (code === 85 || code === 86) return 'snowShowers';
  if (code >= 95) return 'storm';
  return 'partly';
}

const TEXT: Record<
  Language,
  {
    city: string;
    now: string;
    feels: string;
    wind: string;
    ms: string;
    humidity: string;
    today: string;
    tomorrow: string;
    loading: string;
    label: string;
    weekdays: string[];
    kinds: Record<Kind, string>;
  }
> = {
  ru: {
    city: 'Бишкек',
    now: 'сейчас',
    feels: 'ощущается как',
    wind: 'ветер',
    ms: 'м/с',
    humidity: 'влажность',
    today: 'Сегодня',
    tomorrow: 'Завтра',
    loading: 'Загружаем погоду…',
    label: 'Погода в Бишкеке',
    weekdays: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
    kinds: {
      clear: 'ясно',
      mostlyClear: 'малооблачно',
      partly: 'переменная облачность',
      overcast: 'пасмурно',
      fog: 'туман',
      drizzle: 'морось',
      rain: 'дождь',
      snow: 'снег',
      showers: 'ливень',
      snowShowers: 'снегопад',
      storm: 'гроза',
    },
  },
  ky: {
    city: 'Бишкек',
    now: 'азыр',
    feels: 'сезилет',
    wind: 'шамал',
    ms: 'м/с',
    humidity: 'нымдуулук',
    today: 'Бүгүн',
    tomorrow: 'Эртең',
    loading: 'Аба ырайы жүктөлүүдө…',
    label: 'Бишкектеги аба ырайы',
    weekdays: ['жекшемби', 'дүйшөмбү', 'шейшемби', 'шаршемби', 'бейшемби', 'жума', 'ишемби'],
    kinds: {
      clear: 'ачык',
      mostlyClear: 'негизинен ачык',
      partly: 'жарым-жартылай булуттуу',
      overcast: 'бүркөк',
      fog: 'туман',
      drizzle: 'майда жамгыр',
      rain: 'жамгыр',
      snow: 'кар',
      showers: 'нөшөр',
      snowShowers: 'катуу кар',
      storm: 'күн күркүрөйт',
    },
  },
  en: {
    city: 'Bishkek',
    now: 'now',
    feels: 'feels like',
    wind: 'wind',
    ms: 'm/s',
    humidity: 'humidity',
    today: 'Today',
    tomorrow: 'Tomorrow',
    loading: 'Loading weather…',
    label: 'Weather in Bishkek',
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    kinds: {
      clear: 'clear',
      mostlyClear: 'mostly clear',
      partly: 'partly cloudy',
      overcast: 'overcast',
      fog: 'fog',
      drizzle: 'drizzle',
      rain: 'rain',
      snow: 'snow',
      showers: 'showers',
      snowShowers: 'snow showers',
      storm: 'thunderstorm',
    },
  },
};

function deg(n: number): string {
  const r = Math.round(n);
  if (r > 0) return `+${r}°`;
  if (r < 0) return `−${Math.abs(r)}°`;
  return '0°';
}

function readCache(): WeatherData | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as WeatherData;
    return Date.now() - data.fetchedAt < REFRESH_MS ? data : null;
  } catch {
    return null;
  }
}

async function fetchWeather(): Promise<WeatherData> {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error(`weather ${res.status}`);
  const j = await res.json();
  const data: WeatherData = {
    fetchedAt: Date.now(),
    current: {
      temp: j.current.temperature_2m,
      feels: j.current.apparent_temperature,
      humidity: j.current.relative_humidity_2m,
      code: j.current.weather_code,
      wind: j.current.wind_speed_10m,
    },
    daily: (j.daily.time as string[]).map((date, i) => ({
      date,
      code: j.daily.weather_code[i],
      max: j.daily.temperature_2m_max[i],
      min: j.daily.temperature_2m_min[i],
    })),
  };
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // хранилище недоступно — просто не кэшируем
  }
  return data;
}

function weekdayOf(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function WeatherTicker({ language }: { language: Language }) {
  const [data, setData] = useState<WeatherData | null>(() => readCache());
  const [failed, setFailed] = useState(false);
  const t = TEXT[language];

  useEffect(() => {
    let alive = true;
    const load = () => {
      fetchWeather()
        .then((d) => {
          if (!alive) return;
          setData(d);
          setFailed(false);
        })
        .catch(() => alive && setFailed(true));
    };
    if (!readCache()) load();
    const timer = window.setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

  // Если погоду получить не удалось — строку не показываем, чтобы не мешать сайту
  if (failed && !data) return null;

  const items: string[] = [];
  if (data) {
    const c = data.current;
    const k = kindOf(c.code);
    items.push(
      `${ICON[k]} ${t.city}, ${t.now}: ${deg(c.temp)}, ${t.kinds[k]}`,
      language === 'ky' ? `${deg(c.feels)} болуп сезилет` : `${t.feels} ${deg(c.feels)}`,
      `${t.wind} ${Math.round(c.wind)} ${t.ms} · ${t.humidity} ${Math.round(c.humidity)}%`
    );
    data.daily.forEach((d, i) => {
      const dk = kindOf(d.code);
      const name = i === 0 ? t.today : i === 1 ? t.tomorrow : capitalize(t.weekdays[weekdayOf(d.date)]);
      items.push(`${ICON[dk]} ${name}: ${deg(d.max)} / ${deg(d.min)}, ${t.kinds[dk]}`);
    });
  }

  const sequence = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((text, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className="px-5">{text}</span>
          <span className="text-[#B68D52]" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      role="region"
      aria-label={t.label}
      className="weather-ticker relative h-9 overflow-hidden bg-[#2A211C] text-[#FFFDF9]/90 text-xs tracking-wide"
    >
      {!data ? (
        <div className="h-full flex items-center justify-center text-[#FFFDF9]/60">{t.loading}</div>
      ) : (
        <div
          className="weather-ticker__track flex h-full w-max items-center"
          style={{ ['--ticker-duration' as string]: `${Math.max(30, items.length * 7)}s` }}
        >
          {sequence(false)}
          {sequence(true)}
        </div>
      )}
      {/* мягкое затухание по краям */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#2A211C] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#2A211C] to-transparent" />
    </div>
  );
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
