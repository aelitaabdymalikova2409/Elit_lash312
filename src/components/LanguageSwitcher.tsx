import { Globe } from 'lucide-react';
import { Language } from '../data/translations';

interface LanguageSwitcherProps {
  language: Language;
  onChange: (lang: Language) => void;
  variant?: 'default' | 'compact';
}

const LANGUAGES: { id: Language; label: string; ariaLabel: string }[] = [
  { id: 'ru', label: 'RU', ariaLabel: 'Русский язык' },
  { id: 'ky', label: 'КЫР', ariaLabel: 'Кыргыз тили' },
  { id: 'en', label: 'EN', ariaLabel: 'English' },
];

export function LanguageSwitcher({
  language,
  onChange,
  variant = 'default',
}: LanguageSwitcherProps) {
  return (
    <div
      className="inline-flex items-center gap-1 p-1 bg-[#EFE6DD] border border-[#B68D52]/20 rounded-xl"
      role="group"
      aria-label="Выбор языка / Тилди тандоо / Language"
    >
      {variant === 'default' && (
        <Globe className="w-3.5 h-3.5 text-[#96703B] ml-2 mr-1 shrink-0" aria-hidden="true" />
      )}
      {LANGUAGES.map((item) => {
        const active = language === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-pressed={active}
            aria-label={item.ariaLabel}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[34px] focus-visible:outline-2 focus-visible:outline-[#B68D52] ${
              active
                ? 'bg-[#FFFDF9] text-[#2A211C] shadow-xs'
                : 'text-[#6E5F55] hover:text-[#2A211C]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
