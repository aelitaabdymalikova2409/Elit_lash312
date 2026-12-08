import { useState } from 'react';
import { CalendarDays, Menu, X } from 'lucide-react';
import { buildWhatsAppLink } from '../data/studioData';
import { Language, UiStrings } from '../data/translations';
import { LanguageSwitcher } from './LanguageSwitcher';
import { BOOKING_STRINGS } from '../booking/i18n';
import { bookingHref as onlineBookingHref, onInternalLinkClick } from '../booking/router';

interface HeaderProps {
  studioName: string;
  whatsappUrl: string;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  strings: UiStrings;
}

export function Header({
  studioName,
  whatsappUrl,
  language,
  onLanguageChange,
  strings,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const bookingHref = buildWhatsAppLink(whatsappUrl, language);

  const navLinks = [
    { href: '#about', label: strings.nav.about },
    { href: '#services', label: strings.nav.services },
    { href: '#gallery', label: strings.nav.gallery },
    { href: '#reviews', label: strings.nav.reviews },
    { href: '#contacts', label: strings.nav.contacts },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF6F1]/92 backdrop-blur-md border-b border-[#B68D52]/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-tight text-[#2A211C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B68D52]"
        >
          {studioName}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E5F55]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#2A211C] transition-colors duration-200 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1px] after:bg-[#B68D52] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B68D52]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={onlineBookingHref()}
            onClick={(e) => onInternalLinkClick(e, onlineBookingHref())}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wide text-[#FFFDF9] bg-[#2A211C] hover:bg-[#96703B] rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B68D52]"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            {BOOKING_STRINGS[language].siteCta}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? strings.nav.closeMenu : strings.nav.openMenu}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#2A211C] hover:bg-[#EFE6DD] transition-colors focus-visible:outline-2 focus-visible:outline-[#B68D52]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#B68D52]/20 bg-[#FAF6F1] px-4 py-4 space-y-2">
          <div className="pb-2 flex items-center justify-between">
            <LanguageSwitcher
              language={language}
              onChange={(next) => {
                onLanguageChange(next);
              }}
            />
          </div>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-3 text-base font-medium text-[#2A211C] hover:bg-[#EFE6DD]/60 rounded-lg transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2 space-y-2">
            <a
              href={onlineBookingHref()}
              onClick={(e) => {
                setMobileOpen(false);
                onInternalLinkClick(e, onlineBookingHref());
              }}
              className="flex items-center justify-center gap-2 w-full px-5 py-3 text-sm font-semibold tracking-wide text-[#FFFDF9] bg-[#2A211C] hover:bg-[#96703B] rounded-lg transition-colors min-h-[44px]"
            >
              <CalendarDays className="w-4 h-4" />
              {BOOKING_STRINGS[language].siteCta}
            </a>
            <a
              href={bookingHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center w-full px-5 py-3 text-sm font-semibold text-[#2A211C] bg-[#EFE6DD] hover:bg-[#E8D5B7] rounded-lg transition-colors min-h-[44px]"
            >
              {strings.nav.bookOnlineWhatsapp}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
