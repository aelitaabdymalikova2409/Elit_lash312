export type Language = 'ru' | 'ky' | 'en';

export interface UiStrings {
  langName: string;
  shortCode: string;
  nav: {
    about: string;
    services: string;
    gallery: string;
    reviews: string;
    contacts: string;
    bookOnline: string;
    bookOnlineWhatsapp: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    secondaryCta: string;
    statExperienceLabel: string;
    statSchoolLabel: string;
    statSchoolValue: string;
    statTechLabel: string;
    statTechValue: string;
    statHoursLabel: string;
    statHoursValue: string;
  };
  about: {
    kickerPrefix: string;
    statYearsDesc: string;
    statSchoolTitle: string;
    statSchoolDesc: string;
    statSterileTitle: string;
    statSterileDesc: string;
  };
  services: {
    kicker: string;
    heading: string;
    filterAll: string;
    filterLashes: string;
    filterBrows: string;
    filterCare: string;
    showVariants: string;
    hideVariants: string;
    bookService: string;
  };
  gallery: {
    kicker: string;
    heading: string;
    subtitle: string;
    beforeFull: string;
    afterFull: string;
    beforeShort: string;
    afterShort: string;
    sliderHint: string;
    sliderAriaLabel: string;
  };
  advantages: {
    kicker: string;
    heading: string;
    subtitle: string;
  };
  reviews: {
    kicker: string;
    heading: string;
    bookVisit: string;
  };
  contacts: {
    kicker: string;
    headingPrefix: string;
    addressLabel: string;
    phoneLabel: string;
    hoursLabel: string;
    whatsappCta: string;
    whatsappHint: string;
    openGoogleMaps: string;
    hideAddressCard: string;
    zoomIn: string;
    zoomOut: string;
    zoomReset: string;
    districtUpper: string;
    streetGagarina: string;
    streetTolstoy: string;
    streetBakha: string;
    streetAsanalieva: string;
  };
  footer: {
    editButton: string;
  };
  editor: {
    title: string;
    subtitle: string;
    closeAria: string;
    tabServices: string;
    tabPhotos: string;
    tabContacts: string;
    serviceName: string;
    mainPrice: string;
    duration: string;
    categoryLabel: string;
    description: string;
    variantsTitle: string;
    heroAboutPhotosTitle: string;
    heroPhoto: string;
    aboutPhoto: string;
    servicePhotosTitle: string;
    galleryPhotosTitle: string;
    beforePhoto: string;
    afterPhoto: string;
    upload: string;
    contactsTitle: string;
    studioName: string;
    fullAddress: string;
    phoneDisplay: string;
    whatsappUrl: string;
    workingHours: string;
    googleMapsUrl: string;
    reset: string;
    exportJson: string;
    done: string;
    saved: string;
  };
  chat: {
    launcherLabel: string;
    title: string;
    subtitle: string;
    welcome: string;
    placeholder: string;
    sendAria: string;
    closeAria: string;
    thinking: string;
    errorFallback: string;
    whatsappCta: string;
    quickPrompts: string[];
  };
  whatsappMessageGeneral: string;
  whatsappMessageServicePrefix: string;
  pageTitle: string;
}

export const UI_STRINGS: Record<Language, UiStrings> = {
  ru: {
    langName: 'Русский',
    shortCode: 'RU',
    nav: {
      about: 'О студии',
      services: 'Услуги',
      gallery: 'Галерея',
      reviews: 'Отзывы',
      contacts: 'Контакты',
      bookOnline: 'Записаться онлайн',
      bookOnlineWhatsapp: 'Записаться онлайн в WhatsApp',
      openMenu: 'Открыть меню',
      closeMenu: 'Закрыть меню',
    },
    hero: {
      secondaryCta: 'Прайс и услуги',
      statExperienceLabel: 'Опыт мастера',
      statSchoolLabel: 'Международная школа',
      statSchoolValue: 'Москва и США',
      statTechLabel: 'Технологии',
      statTechValue: 'Classic–5D · LED',
      statHoursLabel: 'График работы',
      statHoursValue: '09:00 – 20:00',
    },
    about: {
      kickerPrefix: 'О студии',
      statYearsDesc: 'Непрерывной практики в lash & brow индустрии',
      statSchoolTitle: 'Москва и США',
      statSchoolDesc: 'Опыт работы и международные протоколы сервиса',
      statSterileTitle: '100% стерильно',
      statSterileDesc: 'Сухожаровая обработка и одноразовые материалы',
    },
    services: {
      kicker: 'Наши услуги',
      heading: 'Процедуры и актуальный прайс',
      filterAll: 'Все услуги',
      filterLashes: 'Ресницы',
      filterBrows: 'Брови',
      filterCare: 'Шугаринг и уход',
      showVariants: 'Посмотреть все варианты и цены',
      hideVariants: 'Скрыть детальный прайс',
      bookService: 'Записаться в WhatsApp',
    },
    gallery: {
      kicker: 'Галерея работ',
      heading: 'Эстетика результата до и после процедуры',
      subtitle:
        'Сравните естественный исходник и готовый результат работы мастера без фильтров и ретуши.',
      beforeFull: 'До процедуры',
      afterFull: 'После процедуры',
      beforeShort: 'До',
      afterShort: 'После',
      sliderHint: 'Передвиньте разделитель влево или вправо, чтобы увидеть преображение в деталях.',
      sliderAriaLabel: 'Сравнить фотографии до и после процедуры',
    },
    advantages: {
      kicker: 'Почему выбирают нас',
      heading: 'Стандарты сервиса Elit_lash Studio',
      subtitle:
        'Пять принципов, на которых строится каждая процедура — от первой консультации до идеальной носки.',
    },
    reviews: {
      kicker: 'Отзывы гостей',
      heading: 'Доверие и впечатления наших клиенток',
      bookVisit: 'Записаться на визит',
    },
    contacts: {
      kicker: 'Контакты и расположение',
      headingPrefix: 'Ждём вас в',
      addressLabel: 'Адрес студии',
      phoneLabel: 'Телефон и WhatsApp',
      hoursLabel: 'Часы работы',
      whatsappCta: 'Записаться онлайн в WhatsApp',
      whatsappHint: 'Быстрый подбор удобного времени и консультация мастера',
      openGoogleMaps: 'Открыть в Google Картах',
      hideAddressCard: 'Скрыть карточку адреса',
      zoomIn: 'Приблизить карту',
      zoomOut: 'Отдалить карту',
      zoomReset: 'Сбросить масштаб карты',
      districtUpper: 'РАБОЧИЙ ГОРОДОК · БИШКЕК',
      streetGagarina: 'ул. Гагарина',
      streetTolstoy: 'ул. Льва Толстого',
      streetBakha: 'ул. Баха',
      streetAsanalieva: 'ул. Асаналиева (Некрасова)',
    },
    footer: {
      editButton: 'Редактировать фото, цены и контакты',
    },
    editor: {
      title: 'Управление контентом студии',
      subtitle: 'Изменения сохраняются автоматически для выбранного языка.',
      closeAria: 'Закрыть панель редактирования',
      tabServices: 'Услуги и цены',
      tabPhotos: 'Фотографии',
      tabContacts: 'Контакты и адрес',
      serviceName: 'Название услуги',
      mainPrice: 'Основная цена',
      duration: 'Длительность',
      categoryLabel: 'Подпись категории',
      description: 'Описание',
      variantsTitle: 'Варианты и цены прайса',
      heroAboutPhotosTitle: 'Главный баннер и раздел «О студии»',
      heroPhoto: 'Фото главного баннера',
      aboutPhoto: 'Фото интерьера / студии',
      servicePhotosTitle: 'Фотографии услуг',
      galleryPhotosTitle: 'Галерея «До и После»',
      beforePhoto: 'Фото «До»',
      afterPhoto: 'Фото «После»',
      upload: 'Загрузить',
      contactsTitle: 'Контактные данные студии',
      studioName: 'Название студии',
      fullAddress: 'Полный адрес',
      phoneDisplay: 'Телефон для отображения',
      whatsappUrl: 'Ссылка WhatsApp',
      workingHours: 'График работы',
      googleMapsUrl: 'Ссылка Google Карты',
      reset: 'Сбросить',
      exportJson: 'Экспорт JSON',
      done: 'Готово',
      saved: 'Сохранено',
    },
    chat: {
      launcherLabel: 'ИИ-консультант',
      title: 'Консультант Elit_lash',
      subtitle: 'Подбор процедур, уход и прайс · 24/7',
      welcome:
        'Здравствуйте! Я виртуальный консультант Elit_lash Studio. Помогу выбрать идеальный объём ресниц, расскажу про LED-наращивание, ламинирование или уход после процедуры.',
      placeholder: 'Спросите про ресницы, брови или цены...',
      sendAria: 'Отправить сообщение',
      closeAria: 'Закрыть чат',
      thinking: 'Подбираю ответ...',
      errorFallback: 'Не удалось получить ответ от сервера. Попробуйте ещё раз или напишите в WhatsApp.',
      whatsappCta: 'Записаться в WhatsApp',
      quickPrompts: [
        'Подобрать объём ресниц',
        'Что такое LED-наращивание?',
        'Уход после ламинирования',
        'Цены и адрес студии',
      ],
    },
    whatsappMessageGeneral:
      'Здравствуйте! Хочу записаться онлайн в Elit_lash Studio. Подскажите, пожалуйста, свободные окошки.',
    whatsappMessageServicePrefix:
      'Здравствуйте! Хочу записаться в Elit_lash Studio на процедуру:',
    pageTitle: 'Elit_lash Studio — Студия красоты в Бишкеке',
  },

  ky: {
    langName: 'Кыргызча',
    shortCode: 'KY',
    nav: {
      about: 'Студия жөнүндө',
      services: 'Кызматтар',
      gallery: 'Галерея',
      reviews: 'Пикирлер',
      contacts: 'Байланыш',
      bookOnline: 'Онлайн жазылуу',
      bookOnlineWhatsapp: 'WhatsApp аркылуу жазылуу',
      openMenu: 'Менюну ачуу',
      closeMenu: 'Менюну жабуу',
    },
    hero: {
      secondaryCta: 'Кызматтар жана баалар',
      statExperienceLabel: 'Чебердин тажрыйбасы',
      statSchoolLabel: 'Эл аралык мектеп',
      statSchoolValue: 'Москва жана АКШ',
      statTechLabel: 'Технологиялар',
      statTechValue: 'Classic–5D · LED',
      statHoursLabel: 'Иш убактысы',
      statHoursValue: '09:00 – 20:00',
    },
    about: {
      kickerPrefix: 'Студия жөнүндө',
      statYearsDesc: 'Lash & brow индустриясындагы үзгүлтүксүз тажрыйба',
      statSchoolTitle: 'Москва жана АКШ',
      statSchoolDesc: 'Эл аралык иш тажрыйбасы жана тейлөө стандарттары',
      statSterileTitle: '100% стерилдүү',
      statSterileDesc: 'Кургак ысык стерилизация жана бир жолку каражаттар',
    },
    services: {
      kicker: 'Биздин кызматтар',
      heading: 'Процедуралар жана актуалдуу баалар',
      filterAll: 'Бардык кызматтар',
      filterLashes: 'Кирпиктер',
      filterBrows: 'Каштар',
      filterCare: 'Шугаринг жана кам көрүү',
      showVariants: 'Бардык түрлөрүн жана бааларын көрүү',
      hideVariants: 'Толук бааны жашыруу',
      bookService: 'WhatsApp аркылуу жазылуу',
    },
    gallery: {
      kicker: 'Иштердин галереясы',
      heading: 'Процедурага чейинки жана кийинки эстетикалык натыйжа',
      subtitle:
        'Чыпкасыз жана ретушсуз чебердин ишинин табигый айырмасын салыштырып көрүңүз.',
      beforeFull: 'Процедурага чейин',
      afterFull: 'Процедурадан кийин',
      beforeShort: 'Чейин',
      afterShort: 'Кийин',
      sliderHint: 'Өзгөрүүнү майда-чүйдөсүнө чейин көрүү үчүн сызыкты солго же оңго жылдырыңыз.',
      sliderAriaLabel: 'Процедурага чейинки жана кийинки сүрөттөрдү салыштыруу',
    },
    advantages: {
      kicker: 'Эмне үчүн бизди тандашат',
      heading: 'Elit_lash Studio тейлөө стандарттары',
      subtitle:
        'Биринчи кеңеш берүүдөн тартып узак мөөнөттүү натыйжага чейинки ар бир процедуранын беш негизги принциби.',
    },
    reviews: {
      kicker: 'Кардарлардын пикирлери',
      heading: 'Конокторубуздун ишеними жана таасирлери',
      bookVisit: 'Кабыл алууга жазылуу',
    },
    contacts: {
      kicker: 'Байланыш жана дарек',
      headingPrefix: 'Сизди күтөбүз:',
      addressLabel: 'Студиянын дареги',
      phoneLabel: 'Телефон жана WhatsApp',
      hoursLabel: 'Иш убактысы',
      whatsappCta: 'WhatsApp аркылуу онлайн жазылуу',
      whatsappHint: 'Ыңгайлуу убакытты тез тандоо жана чебердин кеңеши',
      openGoogleMaps: 'Google Картадан ачуу',
      hideAddressCard: 'Дарек картасын жашыруу',
      zoomIn: 'Картаны жакындатуу',
      zoomOut: 'Картаны алыстатуу',
      zoomReset: 'Масштабды баштапкы абалга келтирүү',
      districtUpper: 'РАБОЧИЙ ГОРОДОК · БИШКЕК',
      streetGagarina: 'Гагарин көч.',
      streetTolstoy: 'Лев Толстой көч.',
      streetBakha: 'Бах көч.',
      streetAsanalieva: 'Асаналиев (Некрасов) көч.',
    },
    footer: {
      editButton: 'Сүрөттөрдү, бааларды жана байланышты өзгөртүү',
    },
    editor: {
      title: 'Студиянын мазмунун башкаруу',
      subtitle: 'Өзгөртүүлөр тандалган тил үчүн автоматтык түрдө сакталат.',
      closeAria: 'Түзөтүү панелин жабуу',
      tabServices: 'Кызматтар жана баалар',
      tabPhotos: 'Сүрөттөр',
      tabContacts: 'Байланыш жана дарек',
      serviceName: 'Кызматтын аталышы',
      mainPrice: 'Негизги баасы',
      duration: 'Узактыгы',
      categoryLabel: 'Категория жазуусу',
      description: 'Сүрөттөмө',
      variantsTitle: 'Түрлөрү жана баалары',
      heroAboutPhotosTitle: 'Башкы баннер жана «Студия жөнүндө» бөлүмү',
      heroPhoto: 'Башкы баннер сүрөтү',
      aboutPhoto: 'Студиянын интерьери',
      servicePhotosTitle: 'Кызматтардын сүрөттөрү',
      galleryPhotosTitle: '«Чейин жана Кийин» галереясы',
      beforePhoto: '«Чейин» сүрөтү',
      afterPhoto: '«Кийин» сүрөтү',
      upload: 'Жүктөө',
      contactsTitle: 'Студиянын байланыш маалыматтары',
      studioName: 'Студиянын аталышы',
      fullAddress: 'Толук дареги',
      phoneDisplay: 'Көрсөтүлүүчү телефон',
      whatsappUrl: 'WhatsApp шилтемеси',
      workingHours: 'Иш графиги',
      googleMapsUrl: 'Google Карта шилтемеси',
      reset: 'Баштапкы абалга',
      exportJson: 'JSON экспорт',
      done: 'Даяр',
      saved: 'Сакталды',
    },
    chat: {
      launcherLabel: 'ЖИ-кеңешчи',
      title: 'Elit_lash кеңешчиси',
      subtitle: 'Процедура тандоо, кам көрүү жана баалар',
      welcome:
        'Саламатсызбы! Мен Elit_lash Studio студиясынын виртуалдык кеңешчисимин. Кирпик көлөмүн тандоого, LED-өстүрүү, ламинация же процедурадан кийинки кам көрүү тууралуу айтып берем.',
      placeholder: 'Кирпик, каш же баалар тууралуу сураңыз...',
      sendAria: 'Билдирүү жөнөтүү',
      closeAria: 'Чатты жабуу',
      thinking: 'Жооп даярдалууда...',
      errorFallback: 'Серверден жооп алуу мүмкүн болгон жок. Кайра аракет кылыңыз же WhatsApp аркылуу жазыңыз.',
      whatsappCta: 'WhatsApp аркылуу жазылуу',
      quickPrompts: [
        'Кирпик көлөмүн тандоо',
        'LED-өстүрүү эмнеси менен айырмаланат?',
        'Ламинациядан кийинки кам көрүү',
        'Баалар жана студиянын дареги',
      ],
    },
    whatsappMessageGeneral:
      'Саламатсызбы! Elit_lash Studio студиясына онлайн жазылгым келет. Бош убакыттарды айтып бересизби?',
    whatsappMessageServicePrefix:
      'Саламатсызбы! Elit_lash Studio студиясына төмөнкү кызматка жазылгым келет:',
    pageTitle: 'Elit_lash Studio — Бишкектеги сулуулук студиясы',
  },

  en: {
    langName: 'English',
    shortCode: 'EN',
    nav: {
      about: 'About',
      services: 'Services',
      gallery: 'Gallery',
      reviews: 'Reviews',
      contacts: 'Contacts',
      bookOnline: 'Book Online',
      bookOnlineWhatsapp: 'Book Online via WhatsApp',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
    },
    hero: {
      secondaryCta: 'Services & Pricing',
      statExperienceLabel: 'Master Experience',
      statSchoolLabel: 'International Background',
      statSchoolValue: 'Moscow & USA',
      statTechLabel: 'Techniques',
      statTechValue: 'Classic–5D · LED',
      statHoursLabel: 'Working Hours',
      statHoursValue: '09:00 – 20:00',
    },
    about: {
      kickerPrefix: 'About Studio',
      statYearsDesc: 'Years of dedicated lash & brow artistry',
      statSchoolTitle: 'Moscow & USA',
      statSchoolDesc: 'International practice and service standards',
      statSterileTitle: '100% Sterile',
      statSterileDesc: 'Dry-heat sterilization and single-use supplies',
    },
    services: {
      kicker: 'Our Services',
      heading: 'Treatments & Current Price List',
      filterAll: 'All Services',
      filterLashes: 'Lashes',
      filterBrows: 'Brows',
      filterCare: 'Sugaring & Care',
      showVariants: 'View all options & prices',
      hideVariants: 'Hide price breakdown',
      bookService: 'Book via WhatsApp',
    },
    gallery: {
      kicker: 'Portfolio',
      heading: 'Before & After Aesthetic Transformations',
      subtitle:
        'Compare the natural baseline with the finished artistry — zero filters or digital retouching.',
      beforeFull: 'Before treatment',
      afterFull: 'After treatment',
      beforeShort: 'Before',
      afterShort: 'After',
      sliderHint: 'Drag the divider left or right to inspect the natural detail.',
      sliderAriaLabel: 'Compare before and after treatment photos',
    },
    advantages: {
      kicker: 'Why Choose Us',
      heading: 'The Elit_lash Studio Standard',
      subtitle:
        'Five pillars behind every appointment — from personalized lash mapping to effortless retention.',
    },
    reviews: {
      kicker: 'Client Reviews',
      heading: 'Trusted by Guests Across Bishkek',
      bookVisit: 'Book your visit',
    },
    contacts: {
      kicker: 'Location & Contacts',
      headingPrefix: 'Visit us at',
      addressLabel: 'Studio Address',
      phoneLabel: 'Phone & WhatsApp',
      hoursLabel: 'Opening Hours',
      whatsappCta: 'Book Online via WhatsApp',
      whatsappHint: 'Quick scheduling and personalized pre-visit consultation',
      openGoogleMaps: 'Open in Google Maps',
      hideAddressCard: 'Hide address card',
      zoomIn: 'Zoom in map',
      zoomOut: 'Zoom out map',
      zoomReset: 'Reset map zoom',
      districtUpper: 'RABOCHIY GORODOK · BISHKEK',
      streetGagarina: 'Gagarina St.',
      streetTolstoy: 'Lva Tolstogo St.',
      streetBakha: 'Bakha St.',
      streetAsanalieva: 'Asanalieva St.',
    },
    footer: {
      editButton: 'Edit photos, prices & contacts',
    },
    editor: {
      title: 'Studio Content Manager',
      subtitle: 'Changes are automatically saved for the selected language.',
      closeAria: 'Close content editor',
      tabServices: 'Services & Prices',
      tabPhotos: 'Photos',
      tabContacts: 'Contacts & Address',
      serviceName: 'Service Name',
      mainPrice: 'Base Price',
      duration: 'Duration',
      categoryLabel: 'Category Subtitle',
      description: 'Description',
      variantsTitle: 'Price Breakdown Options',
      heroAboutPhotosTitle: 'Hero Banner & About Studio Photos',
      heroPhoto: 'Hero Banner Photo',
      aboutPhoto: 'Studio Interior Photo',
      servicePhotosTitle: 'Service Card Photos',
      galleryPhotosTitle: 'Before & After Gallery',
      beforePhoto: 'Before Photo',
      afterPhoto: 'After Photo',
      upload: 'Upload',
      contactsTitle: 'Studio Contact Information',
      studioName: 'Studio Name',
      fullAddress: 'Full Address',
      phoneDisplay: 'Display Phone',
      whatsappUrl: 'WhatsApp URL',
      workingHours: 'Working Hours',
      googleMapsUrl: 'Google Maps URL',
      reset: 'Reset',
      exportJson: 'Export JSON',
      done: 'Done',
      saved: 'Saved',
    },
    chat: {
      launcherLabel: 'AI Concierge',
      title: 'Elit_lash Concierge',
      subtitle: 'Treatments, aftercare & pricing',
      welcome:
        'Hello! I am the AI beauty concierge at Elit_lash Studio. Ask me about choosing lash volume, LED extensions, lamination, sugaring, or aftercare tips.',
      placeholder: 'Ask about lashes, brows, or pricing...',
      sendAria: 'Send message',
      closeAria: 'Close chat',
      thinking: 'Preparing answer...',
      errorFallback: 'Unable to reach the AI assistant right now. Please try again or message us on WhatsApp.',
      whatsappCta: 'Book via WhatsApp',
      quickPrompts: [
        'Help me choose lash volume',
        'What is LED lash extension?',
        'Lamination aftercare tips',
        'Prices & studio address',
      ],
    },
    whatsappMessageGeneral:
      'Hello! I would like to book an appointment at Elit_lash Studio. Could you please share available time slots?',
    whatsappMessageServicePrefix:
      'Hello! I would like to book the following treatment at Elit_lash Studio:',
    pageTitle: 'Elit_lash Studio — Luxury Beauty Studio in Bishkek',
  },
};
