import { useEffect, useState } from 'react';
import { Language } from '../data/translations';

// Бишкек. Open-Meteo — бесплатный API без ключа.
const LAT = 42.87;
const LON = 74.59;
const API_URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
  '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m' +
  '&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FBishkek&forecast_days=1';
const REFRESH_MS = 15 * 60 * 1000;

interface WeatherData {
  temp: number;
  feels: number;
  code: number;
  wind: number;
  humidity: number;
  max: number;
  min: number;
}

const TEXT: Record<
  Language,
  {
    city: string;
    now: string;
    feels: string;
    wind: string;
    humidity: string;
    today: string;
    ms: string;
    loading: string;
    error: string;
    promo: string;
    codes: Record<string, string>;
  }
> = {
  ru: {
    city: 'Бишкек',
    now: 'сейчас',
    feels: 'ощущается как',
    wind: 'ветер',
    humidity: 'влажность',
    today: 'сегодня',
    ms: 'м/с',
    loading: 'Загружаем погоду в Бишкеке…',
    error: 'Погода временно недоступна',
    promo: 'Elit_lash Studio — запишитесь на процедуру в любую погоду',
    codes: {
      clear: 'ясно', partly: 'переменная облачность', cloudy: 'пасмурно', fog: 'туман',
      drizzle: 'морось', rain: 'дождь', snow: 'снег', showers: 'ливень', storm: 'гроза',
    },
  },
  ky: {
    city: 'Бишкек',
    now: 'азыр',
    feels: 'сезилет',
    wind: 'шамал',
    humidity: 'нымдуулук',
    today: 'бүгүн',
    ms: 'м/с',
    loading: 'Бишкектеги аба ырайы жүктөлүүдө…',
    error: 'Аба ырайы убактылуу жеткиликсиз',
    promo: 'Elit_lash Studio — каалаган аба ырайында жазылыңыз',
    codes: {
      clear: 'ачык', partly: 'бир аз булуттуу', cloudy: 'булуттуу', fog: 'туман',
      drizzle: 'майда жамгыр', rain: 'жамгыр', snow: 'кар', showers: 'нөшөр', storm: 'чагылган',
    },
  },
  en: {
    city: 'Bishkek',
    now: 'now',
    feels: 'feels like',
    wind: 'wind',
    humidity: 'humidity',
    today: 'today',
    ms: 'm/s',
    loading: 'Loading Bishkek weather…',
    error: 'Weather is temporarily unavailable',
    promo: 'Elit_lash Studio — book your visit in any weather',
    codes: {
      clear: 'clear', partly: 'partly cloudy', cloudy: 'overcast', fog: 'fog',
      drizzle: 'drizzle', rain: 'rain', snow: 'snow', showers: 'showers', storm: 'thunderstorm',
    },
  },
};

function describe(code: number): { key: string; icon: string } {
  if (code === 0) return { key: 'clear', icon: '☀️' };
  if (code <= 2) return { key: 'partly', icon: '⛅' };
  if (code === 3) return { key: 'cloudy', icon: '☁️' };
  if (code === 45 || code === 48) return { key: 'fog', icon: '🌫️' };
  if (code >= 51 && code <= 57) return { key: 'drizzle', icon: '🌦️' };
  if ((code >= 61 && code <= 67)) return { key: 'rain', icon: '🌧️' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { key: 'snow', icon: '❄️' };
  if (code >= 80 && code <= 82) return { key: 'showers', icon: '🌧️' };
  if (code >= 95) return { key: 'storm', icon: '⛈️' };
  return { key: 'cloudy', icon: '☁️' };
}

const fmt = (n: number) => `${n > 0 ? '+' : ''}${Math.round(n)}°`;

export function WeatherTicker({ language }: { language: Language }) {
  const [data, setData] = useState<WeatherData | null>(null);
  const [failed, setFailed] = useState(false);
  const t = TEXT[language] ?? TEXT.ru;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(String(res.status));
        const json = await res.json();
        if (cancelled) return;
        setData({
          temp: json.current.temperature_2m,
          feels: json.current.apparent_temperature,
          code: json.current.weather_code,
          wind: json.current.wind_speed_10m / 3.6, // км/ч → м/с
          humidity: json.current.relative_humidity_2m,
          max: json.daily.temperature_2m_max[0],
          min: json.daily.temperature_2m_min[0],
        });
        setFailed(false);
      } catch {
        if (!cancelled) setFailed(true);
      }
    };
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  let items: string[];
  if (data) {
    const w = describe(data.code);
    items = [
      `${w.icon} ${t.city}, ${t.now}: ${fmt(data.temp)}, ${t.codes[w.key]}`,
      `${t.feels} ${fmt(data.feels)}`,
      `${t.today}: ${fmt(data.min)} … ${fmt(data.max)}`,
      `💨 ${t.wind} ${data.wind.toFixed(1)} ${t.ms}`,
      `💧 ${t.humidity} ${Math.round(data.humidity)}%`,
      `✨ ${t.promo}`,
    ];
  } else {
    items = [failed ? t.error : t.loading, `✨ ${t.promo}`];
  }

  const line = (hidden: boolean) => (
    <div className="weather-ticker-track" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span key={i} className="inline-flex items-center whitespace-nowrap">
          <span className="px-6">{item}</span>
          <span className="text-[#B68D52]">✦</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      role="marquee"
      aria-label={items.join('. ')}
      className="weather-ticker relative overflow-hidden bg-[#2A211C] text-[#FAF6F1] text-xs sm:text-sm font-medium tracking-wide py-2 select-none"
    >
      <div className="weather-ticker-inner flex w-max">
        {line(false)}
        {line(true)}
      </div>
    </div>
  );
}
