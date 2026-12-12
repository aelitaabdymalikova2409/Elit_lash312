import { useState, useEffect } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  MapPin,
  Phone,
  SlidersHorizontal,
} from 'lucide-react';
import {
  StudioConfig,
  ServiceCategory,
  loadLanguage,
  saveLanguage,
  loadStudioConfig,
  saveStudioConfig,
  resetStudioConfig,
  buildWhatsAppLink,
} from './data/studioData';
import { Language, UI_STRINGS } from './data/translations';
import { Header } from './components/Header';
import { WeatherTicker } from './components/WeatherTicker';
import { WorkVideos } from './components/WorkVideos';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { ResilientImage } from './components/ResilientImage';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { StudioMap } from './components/StudioMap';
import { StudioEditorDrawer } from './components/StudioEditorDrawer';
import { StudioChatWidget } from './components/StudioChatWidget';
import { BOOKING_STRINGS } from './booking/i18n';
import { bookingHref, onInternalLinkClick } from './booking/router';

// Карточки услуг сайта -> услуги онлайн-записи (для предвыбора).
// null — открыть запись без предвыбора; отсутствие ключа — запись через WhatsApp.
const ONLINE_BOOKING_SLUG: Record<string, string | null> = {
  'lash-extensions': null,
  'led-lashes': 'led',
  'lash-lamination': 'lash-lamination',
  'brow-lamination': 'brow-lamination',
  'lash-removal': 'removal',
};

type FilterOption = 'all' | ServiceCategory;

export default function App() {
  const [language, setLanguage] = useState<Language>(() => loadLanguage());
  const [config, setConfig] = useState<StudioConfig>(() => loadStudioConfig(loadLanguage()));
  const [serviceFilter, setServiceFilter] = useState<FilterOption>('all');
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  const strings = UI_STRINGS[language];

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    saveLanguage(nextLang);
    setConfig(loadStudioConfig(nextLang));
  };

  useEffect(() => {
    saveStudioConfig(language, config);
  }, [language, config]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = strings.pageTitle;
  }, [language, strings.pageTitle]);

  const filterTabs: { id: FilterOption; label: string }[] = [
    { id: 'all', label: strings.services.filterAll },
    { id: 'lashes', label: strings.services.filterLashes },
    { id: 'brows', label: strings.services.filterBrows },
    { id: 'care', label: strings.services.filterCare },
  ];

  const filteredServices =
    serviceFilter === 'all'
      ? config.services
      : config.services.filter((s) => s.category === serviceFilter);

  const generalWhatsApp = buildWhatsAppLink(config.contacts.whatsappUrl, language);
  const bookingStrings = BOOKING_STRINGS[language];

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-[#FAF6F1] text-[#2A211C] flex flex-col">
        <WeatherTicker language={language} />
        <Header
          studioName={config.contacts.studioName}
          whatsappUrl={config.contacts.whatsappUrl}
          language={language}
          onLanguageChange={handleLanguageChange}
          strings={strings}
        />

        <main className="flex-1">
          {/* 1. HERO SECTION */}
          <section className="relative pt-5 pb-14 sm:pt-7 sm:pb-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Top Utility Strip above Hero: Location + Language Switcher */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-[#6E5F55]">
                  {config.contacts.city} · {config.contacts.district} · {config.contacts.streetAddress}
                </div>
                <LanguageSwitcher language={language} onChange={handleLanguageChange} />
              </div>

              <div className="relative overflow-hidden rounded-3xl border border-[#B68D52]/25 bg-[#EFE6DD] min-h-[500px] sm:min-h-[560px] flex items-end">
                <ResilientImage
                  src={config.hero.image}
                  alt={config.hero.headline}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  fallbackTitle={config.contacts.studioName}
                />

                {/* Measured Gradient Scrim for WCAG Contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2A211C]/88 via-[#2A211C]/42 to-transparent sm:bg-gradient-to-r sm:from-[#2A211C]/86 sm:via-[#2A211C]/48 sm:to-transparent" />

                <div className="relative z-10 w-full p-7 sm:p-12 lg:p-16 max-w-3xl space-y-6">
                  <div className="text-xs sm:text-sm font-medium tracking-wide text-[#E8D5B7]">
                    {config.contacts.city} · {config.contacts.district} · {config.contacts.streetAddress}
                  </div>

                  <h1 className="font-display text-[clamp(2.15rem,4.2vw,3.75rem)] font-medium leading-[1.08] tracking-tight text-[#FFFDF9] [text-wrap:balance]">
                    {config.hero.headline}
                  </h1>

                  <p className="text-sm sm:text-base text-[#FAF6F1]/90 leading-relaxed max-w-xl">
                    {config.hero.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href={bookingHref()}
                      onClick={(e) => onInternalLinkClick(e, bookingHref())}
                      className="group inline-flex items-center justify-center gap-2.5 px-8 py-4 text-sm font-semibold tracking-[0.14em] text-[#2A211C] bg-[#FAF6F1] hover:bg-[#E8D5B7] rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 min-h-[52px] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF6F1]"
                    >
                      <CalendarDays className="w-4 h-4" />
                      {bookingStrings.siteCta}
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>

                    <a
                      href="#services"
                      className="inline-flex items-center justify-center px-5 py-3.5 text-sm font-medium text-[#FFFDF9] hover:text-[#E8D5B7] border border-[#FFFDF9]/35 hover:border-[#E8D5B7]/60 rounded-xl transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[44px]"
                    >
                      {strings.hero.secondaryCta}
                    </a>
                  </div>
                </div>
              </div>

              {/* Balanced 4-Column Summary Strip */}
              <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 bg-[#FFFDF9] border border-[#B68D52]/20 rounded-2xl p-5 sm:p-6">
                <div>
                  <div className="text-xs text-[#6E5F55]">{strings.hero.statExperienceLabel}</div>
                  <div className="font-display text-xl sm:text-2xl font-semibold text-[#2A211C] mt-1 tabular-nums">
                    {config.about.experienceYears}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6E5F55]">{strings.hero.statSchoolLabel}</div>
                  <div className="font-display text-xl sm:text-2xl font-semibold text-[#2A211C] mt-1">
                    {strings.hero.statSchoolValue}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6E5F55]">{strings.hero.statTechLabel}</div>
                  <div className="font-display text-xl sm:text-2xl font-semibold text-[#2A211C] mt-1">
                    {strings.hero.statTechValue}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6E5F55]">{strings.hero.statHoursLabel}</div>
                  <div className="font-display text-xl sm:text-2xl font-semibold text-[#2A211C] mt-1 tabular-nums">
                    {strings.hero.statHoursValue}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. ABOUT SECTION */}
          <section id="about" className="py-16 sm:py-24 bg-[#F5EFE8]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch"
              >
                <div className="lg:col-span-5">
                  <div className="h-full min-h-[380px] rounded-2xl overflow-hidden border border-[#B68D52]/25 bg-[#EFE6DD]">
                    <ResilientImage
                      src={config.about.image}
                      alt={config.contacts.studioName}
                      className="w-full h-full lg:h-full object-cover object-[center_25%]"
                      fallbackTitle={config.contacts.studioName}
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between py-2 space-y-8">
                  <div className="space-y-5">
                    <div className="text-xs font-medium tracking-wide text-[#96703B]">
                      {strings.about.kickerPrefix} · {config.about.geography}
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#2A211C] leading-[1.12] [text-wrap:balance]">
                      {config.about.heading}
                    </h2>
                    <p className="text-base sm:text-lg font-medium text-[#2A211C]/90 leading-relaxed">
                      {config.about.lead}
                    </p>
                    <div className="space-y-4 text-sm sm:text-base text-[#6E5F55] leading-relaxed max-w-2xl">
                      {config.about.paragraphs.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#B68D52]/20 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <div className="font-display text-2xl font-semibold text-[#2A211C] tabular-nums">
                        {config.about.experienceYears}
                      </div>
                      <div className="text-xs text-[#6E5F55] mt-1">
                        {strings.about.statYearsDesc}
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-2xl font-semibold text-[#2A211C]">
                        {strings.about.statSchoolTitle}
                      </div>
                      <div className="text-xs text-[#6E5F55] mt-1">
                        {strings.about.statSchoolDesc}
                      </div>
                    </div>
                    <div>
                      <div className="font-display text-2xl font-semibold text-[#2A211C]">
                        {strings.about.statSterileTitle}
                      </div>
                      <div className="text-xs text-[#6E5F55] mt-1">
                        {strings.about.statSterileDesc}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 3. SERVICES SECTION */}
          <section id="services" className="py-16 sm:py-24 bg-[#FAF6F1]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-3 max-w-xl">
                  <div className="text-xs font-medium tracking-wide text-[#96703B]">
                    {strings.services.kicker}
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#2A211C] leading-[1.12] [text-wrap:balance]">
                    {strings.services.heading}
                  </h2>
                </div>

                {/* Interactive Category Filter Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFE6DD] rounded-xl w-fit">
                  {filterTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setServiceFilter(tab.id)}
                      className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-[#B68D52] ${
                        serviceFilter === tab.id
                          ? 'bg-[#FFFDF9] text-[#2A211C] shadow-sm'
                          : 'text-[#6E5F55] hover:text-[#2A211C]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredServices.map((service) => {
                  const hasVariants = Boolean(service.variants && service.variants.length > 0);
                  const isExpanded = expandedServiceId === service.id;

                  return (
                    <article
                      key={service.id}
                      className="flex flex-col bg-[#FFFDF9] border border-[#B68D52]/20 rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE6DD]">
                        <ResilientImage
                          src={service.image}
                          alt={service.title}
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                          fallbackTitle={service.title}
                        />
                      </div>

                      <div className="flex-1 p-6 flex flex-col justify-between space-y-5">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-xs text-[#6E5F55]">
                            <span>{service.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{service.duration}</span>
                          </div>

                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="font-display text-2xl font-semibold text-[#2A211C] leading-snug">
                              {service.title}
                            </h3>
                            <span className="text-base font-semibold text-[#96703B] tabular-nums whitespace-nowrap shrink-0">
                              {service.price}
                            </span>
                          </div>

                          <p className="text-sm text-[#6E5F55] leading-relaxed">
                            {service.description}
                          </p>

                          {hasVariants && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedServiceId(isExpanded ? null : service.id)
                                }
                                className="text-xs font-medium text-[#96703B] hover:text-[#2A211C] underline underline-offset-4 transition-colors py-1"
                              >
                                {isExpanded
                                  ? strings.services.hideVariants
                                  : strings.services.showVariants}
                              </button>

                              {isExpanded && service.variants && (
                                <dl className="mt-3 pt-3 border-t border-[#B68D52]/15 space-y-2 text-xs">
                                  {service.variants.map((variant) => (
                                    <div
                                      key={variant.label}
                                      className="flex items-center justify-between gap-4"
                                    >
                                      <dt className="text-[#6E5F55]">{variant.label}</dt>
                                      <dd className="font-semibold text-[#2A211C] tabular-nums whitespace-nowrap">
                                        {variant.price}
                                      </dd>
                                    </div>
                                  ))}
                                </dl>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t border-[#B68D52]/15">
                          {service.id in ONLINE_BOOKING_SLUG ? (
                            <a
                              href={bookingHref(ONLINE_BOOKING_SLUG[service.id] ?? undefined)}
                              onClick={(e) =>
                                onInternalLinkClick(e, bookingHref(ONLINE_BOOKING_SLUG[service.id] ?? undefined))
                              }
                              className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-[#2A211C] bg-[#EFE6DD] hover:bg-[#2A211C] hover:text-[#FFFDF9] rounded-xl transition-colors duration-200 whitespace-nowrap min-h-[42px]"
                            >
                              <CalendarDays className="w-3.5 h-3.5" />
                              {bookingStrings.siteServiceCta}
                            </a>
                          ) : (
                            <a
                              href={buildWhatsAppLink(
                                config.contacts.whatsappUrl,
                                language,
                                service.title
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-[#2A211C] bg-[#EFE6DD] hover:bg-[#2A211C] hover:text-[#FFFDF9] rounded-xl transition-colors duration-200 whitespace-nowrap min-h-[42px]"
                            >
                              {strings.services.bookService}
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4. GALLERY (BEFORE / AFTER + SHOWCASE) */}
          <section id="gallery" className="py-16 sm:py-24 bg-[#F5EFE8]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <div className="space-y-3 max-w-2xl">
                <div className="text-xs font-medium tracking-wide text-[#96703B]">
                  {strings.gallery.kicker}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#2A211C] leading-[1.12] [text-wrap:balance]">
                  {strings.gallery.heading}
                </h2>
                <p className="text-sm sm:text-base text-[#6E5F55] leading-relaxed">
                  {strings.gallery.subtitle}
                </p>
              </div>

              <BeforeAfterSlider pairs={config.galleryPairs} strings={strings.gallery} />

              <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-7">
                {config.galleryShowcase.map((item) => (
                  <figure
                    key={item.id}
                    className="bg-[#FFFDF9] border border-[#B68D52]/20 rounded-2xl overflow-hidden"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE6DD]">
                      <ResilientImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={item.title}
                      />
                    </div>
                    <figcaption className="p-5 space-y-1">
                      <div className="text-xs text-[#96703B]">{item.procedure}</div>
                      <div className="font-display text-xl font-medium text-[#2A211C]">
                        {item.title}
                      </div>
                    </figcaption>
                  </figure>
                ))}
              </div>

              <WorkVideos language={language} />
            </div>
          </section>

          {/* 5. ADVANTAGES SECTION */}
          <section id="advantages" className="py-16 sm:py-24 bg-[#FAF6F1]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
                <div className="lg:col-span-4 space-y-4">
                  <div className="text-xs font-medium tracking-wide text-[#96703B]">
                    {strings.advantages.kicker}
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2A211C] leading-[1.12] [text-wrap:balance]">
                    {strings.advantages.heading}
                  </h2>
                  <p className="text-sm sm:text-base text-[#6E5F55] leading-relaxed">
                    {strings.advantages.subtitle}
                  </p>
                </div>

                <div className="lg:col-span-8 divide-y divide-[#B68D52]/20 border-t border-b border-[#B68D52]/20">
                  {config.advantages.map((adv) => (
                    <div
                      key={adv.number}
                      className="py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                    >
                      <div className="sm:col-span-2 font-display text-2xl font-medium text-[#B68D52] tabular-nums">
                        {adv.number}
                      </div>
                      <div className="sm:col-span-4 font-display text-2xl font-medium text-[#2A211C]">
                        {adv.title}
                      </div>
                      <p className="sm:col-span-6 text-sm text-[#6E5F55] leading-relaxed">
                        {adv.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 6. REVIEWS SECTION */}
          <section id="reviews" className="py-16 sm:py-24 bg-[#F5EFE8]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-3 max-w-xl">
                  <div className="text-xs font-medium tracking-wide text-[#96703B]">
                    {strings.reviews.kicker}
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#2A211C] leading-[1.12] [text-wrap:balance]">
                    {strings.reviews.heading}
                  </h2>
                </div>
                <a
                  href={bookingHref()}
                  onClick={(e) => onInternalLinkClick(e, bookingHref())}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2A211C] hover:text-[#96703B] underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  {strings.reviews.bookVisit}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {config.reviews.map((review) => (
                  <blockquote
                    key={review.id}
                    className="flex flex-col justify-between bg-[#FFFDF9] border border-[#B68D52]/20 rounded-2xl p-7 space-y-6"
                  >
                    <p className="text-sm sm:text-base text-[#2A211C]/90 leading-relaxed">
                      «{review.text}»
                    </p>
                    <footer className="pt-5 border-t border-[#B68D52]/15 space-y-1">
                      <div className="font-display text-xl font-semibold text-[#2A211C]">
                        {review.clientName}
                      </div>
                      <div className="text-xs text-[#6E5F55]">
                        {review.procedure} · {review.visitNote}
                      </div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>

          {/* 7. CONTACTS & MAP SECTION */}
          <section id="contacts" className="py-16 sm:py-24 bg-[#FAF6F1]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="space-y-3 max-w-xl">
                <div className="text-xs font-medium tracking-wide text-[#96703B]">
                  {strings.contacts.kicker}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#2A211C] leading-[1.12] [text-wrap:balance]">
                  {strings.contacts.headingPrefix} {config.contacts.studioName}
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#B68D52]/20 rounded-2xl p-7 sm:p-9 flex flex-col justify-between space-y-8">
                  <div className="space-y-6">
                    <div className="flex items-start gap-3.5">
                      <MapPin className="w-5 h-5 text-[#B68D52] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs text-[#6E5F55]">{strings.contacts.addressLabel}</div>
                        <div className="text-base font-medium text-[#2A211C] mt-1 leading-snug">
                          {config.contacts.fullAddress}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Phone className="w-5 h-5 text-[#B68D52] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs text-[#6E5F55]">{strings.contacts.phoneLabel}</div>
                        <a
                          href={generalWhatsApp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-base font-semibold text-[#2A211C] hover:text-[#96703B] mt-1 tabular-nums transition-colors"
                        >
                          {config.contacts.phoneDisplay}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Clock className="w-5 h-5 text-[#B68D52] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs text-[#6E5F55]">{strings.contacts.hoursLabel}</div>
                        <div className="text-base font-medium text-[#2A211C] mt-1 tabular-nums">
                          {config.contacts.workingHours}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#B68D52]/15 space-y-3">
                    <a
                      href={bookingHref()}
                      onClick={(e) => onInternalLinkClick(e, bookingHref())}
                      className="flex items-center justify-center gap-2 w-full px-6 py-3.5 text-sm font-semibold tracking-[0.12em] text-[#FFFDF9] bg-[#2A211C] hover:bg-[#96703B] rounded-xl transition-colors duration-200 whitespace-nowrap min-h-[46px]"
                    >
                      <CalendarDays className="w-4 h-4" />
                      {bookingStrings.siteCta}
                    </a>
                    <a
                      href={generalWhatsApp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full px-6 py-3.5 text-sm font-semibold text-[#2A211C] bg-[#EFE6DD] hover:bg-[#E8D5B7] rounded-xl transition-colors duration-200 whitespace-nowrap min-h-[46px]"
                    >
                      {strings.contacts.whatsappCta}
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                    <p className="text-xs text-center text-[#6E5F55]">
                      {strings.contacts.whatsappHint}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <StudioMap contacts={config.contacts} strings={strings.contacts} />
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Quiet Footer */}
        <footer className="bg-[#F5EFE8] border-t border-[#B68D52]/20 py-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3 font-display text-2xl font-semibold text-[#2A211C]">
                <img
                  src="/src/assets/images/logo_elit_lash.png"
                  alt=""
                  width={48}
                  height={48}
                  loading="lazy"
                  className="w-12 h-12 rounded-full"
                />
                {config.contacts.studioName}
              </div>
              <div className="text-xs text-[#6E5F55]">
                {config.contacts.fullAddress} · {config.contacts.phoneDisplay}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-[#6E5F55]">
              <a href="#about" className="hover:text-[#2A211C] transition-colors">
                {strings.nav.about}
              </a>
              <a href="#services" className="hover:text-[#2A211C] transition-colors">
                {strings.nav.services}
              </a>
              <a href="#gallery" className="hover:text-[#2A211C] transition-colors">
                {strings.nav.gallery}
              </a>
              <a href="#contacts" className="hover:text-[#2A211C] transition-colors">
                {strings.nav.contacts}
              </a>
              <LanguageSwitcher
                language={language}
                onChange={handleLanguageChange}
                variant="compact"
              />
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2A211C] bg-[#FFFDF9] border border-[#B68D52]/30 hover:border-[#B68D52] rounded-lg transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#96703B]" />
                {strings.footer.editButton}
              </button>
            </div>
          </div>
        </footer>

        <StudioEditorDrawer
          isOpen={editorOpen}
          onClose={() => setEditorOpen(false)}
          config={config}
          onChange={setConfig}
          onReset={() => setConfig(resetStudioConfig(language))}
          strings={strings.editor}
        />

        {/* Плавающая кнопка онлайн-записи на телефоне */}
        <a
          href={bookingHref()}
          onClick={(e) => onInternalLinkClick(e, bookingHref())}
          className="sm:hidden fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 px-5 min-h-[52px] rounded-full bg-[#2A211C] text-[#FFFDF9] text-xs font-semibold tracking-[0.14em] shadow-[0_14px_30px_-12px_rgba(42,33,28,0.75)]"
        >
          <CalendarDays className="w-4 h-4" />
          {bookingStrings.siteCta}
        </a>

        <StudioChatWidget
          language={language}
          strings={strings.chat}
          config={config}
        />
      </div>
    </MotionConfig>
  );
}
