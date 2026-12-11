import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Language } from '../data/translations';
import { daysInMonth, weekdayOf } from '../../shared/time';
import { formatMonthTitle } from './format';
import { BOOKING_STRINGS } from './i18n';

export interface DayMeta {
  disabled?: boolean;
  /** короткая подпись под числом (например, количество записей) */
  badge?: string;
  /** акцент (например, закрытый день в админке) */
  tone?: 'default' | 'muted' | 'closed' | 'attention' | 'full';
}

interface MonthCalendarProps {
  month: string;
  onMonthChange: (month: string) => void;
  canPrev: boolean;
  canNext: boolean;
  selected: string | null;
  onSelect: (day: string) => void;
  dayMeta: (day: string) => DayMeta;
  today: string;
  language: Language;
  loading?: boolean;
  prevLabel?: string;
  nextLabel?: string;
}

export function MonthCalendar({
  month,
  onMonthChange,
  canPrev,
  canNext,
  selected,
  onSelect,
  dayMeta,
  today,
  language,
  loading,
  prevLabel = '‹',
  nextLabel = '›',
}: MonthCalendarProps) {
  const days = daysInMonth(month);
  // Неделя начинается с понедельника
  const lead = (weekdayOf(days[0]) + 6) % 7;
  const weekdays = BOOKING_STRINGS[language].weekdaysShort;
  const [y, m] = month.split('-').map(Number);
  const prevMonth = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
  const nextMonth = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);

  return (
    <div className="select-none">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => onMonthChange(prevMonth)}
          disabled={!canPrev}
          aria-label={prevLabel}
          className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-gold/30 text-espresso hover:bg-powder disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="font-display text-xl sm:text-2xl font-semibold text-espresso" aria-live="polite">
          {formatMonthTitle(month, language)}
        </div>
        <button
          type="button"
          onClick={() => onMonthChange(nextMonth)}
          disabled={!canNext}
          aria-label={nextLabel}
          className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-gold/30 text-espresso hover:bg-powder disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-[11px] font-medium uppercase tracking-wider text-taupe mb-1.5">
        {weekdays.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      <div className={`grid grid-cols-7 gap-1 sm:gap-1.5 transition-opacity ${loading ? 'opacity-50' : ''}`}>
        {Array.from({ length: lead }).map((_, i) => (
          <div key={`lead-${i}`} />
        ))}
        {days.map((day) => {
          const meta = dayMeta(day);
          const isSelected = selected === day;
          const isToday = day === today;
          const dayNum = Number(day.slice(8));
          const tone = meta.tone ?? 'default';
          return (
            <button
              key={day}
              type="button"
              disabled={meta.disabled}
              onClick={() => onSelect(day)}
              aria-pressed={isSelected}
              aria-label={day}
              className={[
                'relative aspect-square min-h-[42px] rounded-xl flex flex-col items-center justify-center text-sm sm:text-base tabular-nums transition-all duration-200',
                isSelected
                  ? 'bg-espresso text-porcelain shadow-[0_8px_20px_-8px_rgba(42,33,28,0.6)]'
                  : tone === 'closed'
                    ? `bg-[repeating-linear-gradient(135deg,#EFE6DD,#EFE6DD_4px,#F5EFE8_4px,#F5EFE8_8px)] text-taupe ${
                        meta.disabled ? 'cursor-not-allowed opacity-80' : 'hover:ring-1 hover:ring-gold/50'
                      }`
                    : tone === 'full'
                      ? 'bg-powder/60 text-taupe/60 line-through decoration-gold/60 cursor-not-allowed'
                    : meta.disabled
                      ? 'text-taupe/35 cursor-not-allowed'
                      : tone === 'muted'
                        ? 'bg-porcelain text-taupe hover:ring-1 hover:ring-gold/50'
                        : tone === 'attention'
                          ? 'bg-[#F3E6D2] text-espresso font-semibold hover:ring-1 hover:ring-gold'
                          : 'bg-porcelain text-espresso font-medium border border-gold/25 hover:border-gold hover:-translate-y-px',
              ].join(' ')}
            >
              <span>{dayNum}</span>
              {meta.badge && (
                <span
                  className={`text-[10px] leading-none mt-0.5 ${isSelected ? 'text-porcelain/80' : 'text-gold-deep'}`}
                >
                  {meta.badge}
                </span>
              )}
              {isToday && !isSelected && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-gold" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
