import type { Language } from '../data/translations';

export interface BookingStrings {
  backToSite: string;
  pageTitle: string;
  heading: string;
  subheading: string;
  master: {
    kicker: string;
    name: string;
    role: string;
    experienceLabel: string;
    experienceValue: string;
    specializationLabel: string;
    specializations: string[];
  };
  steps: [string, string, string];
  servicesTitle: string;
  servicesHint: string;
  selected: string;
  choose: string;
  priceOnRequest: string;
  priceFrom: string;
  plusOnRequest: string;
  loadingServices: string;
  dateTitle: string;
  dateHint: string;
  weekdaysShort: string[];
  noSlotsDay: string;
  noSlotsMonth: string;
  pickDayFirst: string;
  morning: string;
  afternoon: string;
  evening: string;
  formTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  commentLabel: string;
  commentPlaceholder: string;
  summaryTitle: string;
  summaryServices: string;
  summaryDate: string;
  summaryTime: string;
  summaryDuration: string;
  summaryTotal: string;
  summaryMaster: string;
  emptySummary: string;
  next: string;
  back: string;
  confirm: string;
  confirming: string;
  consent: string;
  thanksTitle: string;
  thanksLine1: string;
  thanksLine2: string;
  bookingNumber: string;
  sendWhatsApp: string;
  contactStudio: string;
  callStudio: string;
  newBooking: string;
  waHello: string;
  waName: string;
  waPhone: string;
  waService: string;
  waDate: string;
  waTime: string;
  waPrice: string;
  waNumber: string;
  waMaster: string;
  errors: {
    slotTaken: string;
    tooMany: string;
    network: string;
    noDb: string;
    name: string;
    phone: string;
    generic: string;
    loadFailed: string;
    retry: string;
  };
  slotGone: string;
  minutesShort: string;
  hoursShort: string;
  currency: string;
  siteCta: string;
  siteServiceCta: string;
  addonsTitle: string;
  addonsHint: string;
  addonTag: string;
  needMain: string;
  legendFree: string;
  legendFull: string;
  legendOff: string;
  cancel: {
    manageTitle: string;
    manageHint: string;
    linkLabel: string;
    copy: string;
    copied: string;
    cancelButton: string;
    until: string;
    banner: string;
    manage: string;
    pageTitle: string;
    myBookings: string;
    noSaved: string;
    confirmQuestion: string;
    confirmYes: string;
    confirmNo: string;
    cancelling: string;
    doneTitle: string;
    doneText: string;
    statusActive: string;
    statusCancelledClient: string;
    statusCancelledStudio: string;
    statusCompleted: string;
    tooLate: string;
    notFound: string;
    bookAgain: string;
  };
}

const ru: BookingStrings = {
  backToSite: 'На сайт',
  pageTitle: 'Онлайн-запись — Elit_lash Studio',
  heading: 'Онлайн-запись',
  subheading: 'Выберите услугу, удобную дату и свободное время — запись займёт пару минут.',
  master: {
    kicker: 'Ваш мастер',
    name: 'Аэлита',
    role: 'Основатель и мастер Elit_lash Studio',
    experienceLabel: 'Опыт работы',
    experienceValue: '8 лет',
    specializationLabel: 'Специализация',
    specializations: ['Наращивание ресниц', 'LED-наращивание', 'Моделирование взгляда', 'Ламинирование ресниц и бровей'],
  },
  steps: ['Услуги', 'Дата и время', 'Ваши данные'],
  servicesTitle: 'Выберите услуги',
  servicesHint: 'Можно выбрать одну или несколько — время процедуры рассчитается автоматически.',
  selected: 'Выбрано',
  choose: 'Выбрать',
  priceOnRequest: 'Цена уточняется',
  priceFrom: 'от',
  plusOnRequest: '+ уточняется',
  loadingServices: 'Загружаем услуги…',
  dateTitle: 'Выберите дату и время',
  dateHint: 'Показано только свободное время с учётом графика мастера.',
  weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  noSlotsDay: 'На этот день свободного времени нет. Выберите другую дату.',
  noSlotsMonth: 'В этом месяце нет свободного времени для выбранных услуг.',
  pickDayFirst: 'Выберите день в календаре',
  morning: 'Утро',
  afternoon: 'День',
  evening: 'Вечер',
  formTitle: 'Ваши данные',
  nameLabel: 'Имя и фамилия',
  namePlaceholder: 'Например: Айпери Асанова',
  phoneLabel: 'Номер телефона',
  phonePlaceholder: '+996 555 123 456',
  commentLabel: 'Комментарий (необязательно)',
  commentPlaceholder: 'Пожелания к процедуре',
  summaryTitle: 'Ваша запись',
  summaryServices: 'Услуга',
  summaryDate: 'Дата',
  summaryTime: 'Время',
  summaryDuration: 'Продолжительность',
  summaryTotal: 'Итоговая стоимость',
  summaryMaster: 'Мастер',
  emptySummary: 'Выберите услугу, чтобы продолжить',
  next: 'Далее',
  back: 'Назад',
  confirm: 'ПОДТВЕРДИТЬ ЗАПИСЬ',
  confirming: 'Оформляем…',
  consent: 'Нажимая кнопку, вы соглашаетесь на обработку имени и телефона для связи по записи.',
  thanksTitle: 'Спасибо за запись в Elit_lash Studio! ❤️',
  thanksLine1: 'Ваша запись успешно оформлена.',
  thanksLine2: 'Будем рады видеть вас!',
  bookingNumber: 'Номер записи',
  sendWhatsApp: 'Отправить запись в WhatsApp',
  contactStudio: 'Связаться со студией',
  callStudio: 'Позвонить',
  newBooking: 'Записаться ещё',
  waHello: 'Здравствуйте! Я записалась онлайн в Elit_lash Studio.',
  waName: 'Имя',
  waPhone: 'Телефон',
  waService: 'Услуга',
  waDate: 'Дата',
  waTime: 'Время',
  waPrice: 'Стоимость',
  waNumber: 'Номер записи',
  waMaster: 'Мастер',
  errors: {
    slotTaken: 'Это время только что заняли. Пожалуйста, выберите другое.',
    tooMany: 'На этот номер уже есть несколько активных записей. Напишите нам в WhatsApp.',
    network: 'Нет соединения с интернетом. Проверьте связь и попробуйте ещё раз.',
    noDb: 'Онлайн-запись временно недоступна. Запишитесь, пожалуйста, через WhatsApp.',
    name: 'Укажите имя и фамилию.',
    phone: 'Укажите корректный номер телефона.',
    generic: 'Не удалось оформить запись. Попробуйте ещё раз или напишите нам в WhatsApp.',
    loadFailed: 'Не удалось загрузить данные.',
    retry: 'Повторить',
  },
  slotGone: 'Выбранное время больше недоступно — выберите другое.',
  minutesShort: 'мин',
  hoursShort: 'ч',
  currency: 'сом',
  siteCta: 'ОНЛАЙН ЗАПИСЬ',
  siteServiceCta: 'Записаться онлайн',
  addonsTitle: 'Дополнительно',
  addonsHint: 'Доплата добавляется к выбранному наращиванию.',
  addonTag: 'доплата',
  needMain: 'Выберите основную услугу — доплата добавляется к ней.',
  legendFree: 'есть время',
  legendFull: 'всё занято',
  legendOff: 'выходной',
  cancel: {
    manageTitle: 'Планы изменились?',
    manageHint: 'Запись можно отменить самостоятельно по этой ссылке — сохраните её.',
    linkLabel: 'Ссылка для отмены',
    copy: 'Скопировать',
    copied: 'Скопировано',
    cancelButton: 'Отменить запись',
    until: 'Отменить онлайн можно до',
    banner: 'У вас есть запись',
    manage: 'Посмотреть или отменить',
    pageTitle: 'Моя запись',
    myBookings: 'Мои записи',
    noSaved: 'В этом браузере нет сохранённых записей. Откройте ссылку для отмены, которую вы получили после записи, или свяжитесь со студией.',
    confirmQuestion: 'Точно отменить запись? Время освободится для других клиентов.',
    confirmYes: 'Да, отменить',
    confirmNo: 'Нет, оставить',
    cancelling: 'Отменяем…',
    doneTitle: 'Запись отменена',
    doneText: 'Мы освободили это время. Будем рады видеть вас в другой день!',
    statusActive: 'Запись активна',
    statusCancelledClient: 'Вы отменили эту запись',
    statusCancelledStudio: 'Запись отменена студией',
    statusCompleted: 'Процедура завершена',
    tooLate: 'До записи осталось мало времени — отменить онлайн уже нельзя. Пожалуйста, свяжитесь со студией.',
    notFound: 'Запись не найдена. Проверьте ссылку или свяжитесь со студией.',
    bookAgain: 'Записаться на другое время',
  },
};

const ky: BookingStrings = {
  ...ru,
  backToSite: 'Сайтка',
  pageTitle: 'Онлайн жазылуу — Elit_lash Studio',
  heading: 'Онлайн жазылуу',
  subheading: 'Кызматты, ыңгайлуу күндү жана бош убакытты тандаңыз — жазылуу бир нече мүнөт алат.',
  master: {
    kicker: 'Сиздин чебер',
    name: 'Аэлита',
    role: 'Elit_lash Studio негиздөөчүсү жана чебери',
    experienceLabel: 'Иш тажрыйбасы',
    experienceValue: '8 жыл',
    specializationLabel: 'Адистиги',
    specializations: ['Кирпик өстүрүү', 'LED-өстүрүү', 'Көз карашты моделдөө', 'Кирпик жана каш ламинациясы'],
  },
  steps: ['Кызматтар', 'Күн жана убакыт', 'Маалыматыңыз'],
  servicesTitle: 'Кызматтарды тандаңыз',
  servicesHint: 'Бир же бир нечесин тандасаңыз болот — процедуранын убактысы автоматтык түрдө эсептелет.',
  selected: 'Тандалды',
  choose: 'Тандоо',
  priceOnRequest: 'Баасы такталат',
  priceFrom: '',
  plusOnRequest: '+ такталат',
  loadingServices: 'Кызматтар жүктөлүүдө…',
  dateTitle: 'Күндү жана убакытты тандаңыз',
  dateHint: 'Чебердин графигине ылайык бош убакыттар гана көрсөтүлөт.',
  weekdaysShort: ['Дш', 'Шш', 'Шр', 'Бш', 'Жм', 'Иш', 'Жк'],
  noSlotsDay: 'Бул күнү бош убакыт жок. Башка күндү тандаңыз.',
  noSlotsMonth: 'Бул айда тандалган кызматтар үчүн бош убакыт жок.',
  pickDayFirst: 'Календардан күндү тандаңыз',
  morning: 'Эртең менен',
  afternoon: 'Күндүз',
  evening: 'Кечинде',
  formTitle: 'Маалыматыңыз',
  nameLabel: 'Аты-жөнүңүз',
  namePlaceholder: 'Мисалы: Айпери Асанова',
  phoneLabel: 'Телефон номуру',
  commentLabel: 'Комментарий (милдеттүү эмес)',
  commentPlaceholder: 'Процедура боюнча каалоолоруңуз',
  summaryTitle: 'Сиздин жазылууңуз',
  summaryServices: 'Кызмат',
  summaryDate: 'Күнү',
  summaryTime: 'Убакыт',
  summaryDuration: 'Узактыгы',
  summaryTotal: 'Жалпы баасы',
  summaryMaster: 'Чебер',
  emptySummary: 'Улантуу үчүн кызматты тандаңыз',
  next: 'Кийинки',
  back: 'Артка',
  confirm: 'ЖАЗЫЛУУНУ ЫРАСТОО',
  confirming: 'Каттоодо…',
  consent: 'Баскычты басуу менен атыңыз жана телефонуңуз жазылуу боюнча байланыш үчүн колдонулушуна макулдук бересиз.',
  thanksTitle: 'Elit_lash Studio студиясына жазылганыңыз үчүн рахмат! ❤️',
  thanksLine1: 'Жазылууңуз ийгиликтүү катталды.',
  thanksLine2: 'Сизди күтөбүз!',
  bookingNumber: 'Жазылуу номуру',
  sendWhatsApp: 'Жазылууну WhatsApp аркылуу жөнөтүү',
  contactStudio: 'Студия менен байланышуу',
  callStudio: 'Чалуу',
  newBooking: 'Дагы жазылуу',
  waHello: 'Саламатсызбы! Мен Elit_lash Studio студиясына онлайн жазылдым.',
  waName: 'Аты',
  waPhone: 'Телефон',
  waService: 'Кызмат',
  waDate: 'Күнү',
  waTime: 'Убакыт',
  waPrice: 'Баасы',
  waNumber: 'Жазылуу номуру',
  waMaster: 'Чебер',
  errors: {
    slotTaken: 'Бул убакытты азыр эле ээлеп коюшту. Башка убакытты тандаңыз.',
    tooMany: 'Бул номерге бир нече активдүү жазылуу бар. Бизге WhatsApp аркылуу жазыңыз.',
    network: 'Интернет байланышы жок. Текшерип, кайра аракет кылыңыз.',
    noDb: 'Онлайн жазылуу убактылуу иштебей турат. WhatsApp аркылуу жазылыңыз.',
    name: 'Аты-жөнүңүздү жазыңыз.',
    phone: 'Туура телефон номурун жазыңыз.',
    generic: 'Жазылуу катталган жок. Кайра аракет кылыңыз же WhatsApp аркылуу жазыңыз.',
    loadFailed: 'Маалымат жүктөлгөн жок.',
    retry: 'Кайталоо',
  },
  slotGone: 'Тандалган убакыт бош эмес — башкасын тандаңыз.',
  minutesShort: 'мүн',
  hoursShort: 'с',
  currency: 'сом',
  siteCta: 'ОНЛАЙН ЖАЗЫЛУУ',
  siteServiceCta: 'Онлайн жазылуу',
  addonsTitle: 'Кошумча',
  addonsHint: 'Кошумча акы тандалган өстүрүүгө кошулат.',
  addonTag: 'кошумча акы',
  needMain: 'Негизги кызматты тандаңыз — кошумча акы ага кошулат.',
  legendFree: 'бош убакыт бар',
  legendFull: 'баары ээленген',
  legendOff: 'дем алыш',
  cancel: {
    manageTitle: 'Пландар өзгөрдүбү?',
    manageHint: 'Жазылууну ушул шилтеме аркылуу өзүңүз жокко чыгара аласыз — аны сактап коюңуз.',
    linkLabel: 'Жокко чыгаруу шилтемеси',
    copy: 'Көчүрүү',
    copied: 'Көчүрүлдү',
    cancelButton: 'Жазылууну жокко чыгаруу',
    until: 'Онлайн жокко чыгаруу мөөнөтү:',
    banner: 'Сиздин жазылууңуз бар',
    manage: 'Көрүү же жокко чыгаруу',
    pageTitle: 'Менин жазылуум',
    myBookings: 'Менин жазылууларым',
    noSaved: 'Бул браузерде сакталган жазылуу жок. Жазылгандан кийин алган шилтемени ачыңыз же студия менен байланышыңыз.',
    confirmQuestion: 'Жазылууну чындап эле жокко чыгарасызбы? Бул убакыт башка кардарларга бошойт.',
    confirmYes: 'Ооба, жокко чыгаруу',
    confirmNo: 'Жок, калтыруу',
    cancelling: 'Жокко чыгарылууда…',
    doneTitle: 'Жазылуу жокко чыгарылды',
    doneText: 'Бул убакыт бошотулду. Сизди башка күнү күтөбүз!',
    statusActive: 'Жазылуу активдүү',
    statusCancelledClient: 'Бул жазылууну сиз жокко чыгаргансыз',
    statusCancelledStudio: 'Жазылууну студия жокко чыгарган',
    statusCompleted: 'Процедура аяктаган',
    tooLate: 'Жазылууга аз убакыт калды — онлайн жокко чыгарууга болбойт. Студия менен байланышыңыз.',
    notFound: 'Жазылуу табылган жок. Шилтемени текшериңиз же студия менен байланышыңыз.',
    bookAgain: 'Башка убакытка жазылуу',
  },
};

const en: BookingStrings = {
  ...ru,
  backToSite: 'Back to site',
  pageTitle: 'Online Booking — Elit_lash Studio',
  heading: 'Online Booking',
  subheading: 'Choose a service, a convenient date and a free time — booking takes just a couple of minutes.',
  master: {
    kicker: 'Your artist',
    name: 'Aelita',
    role: 'Founder & Lash Artist, Elit_lash Studio',
    experienceLabel: 'Experience',
    experienceValue: '8 years',
    specializationLabel: 'Specialization',
    specializations: ['Lash extensions', 'LED extensions', 'Eye-look styling', 'Lash & brow lamination'],
  },
  steps: ['Services', 'Date & time', 'Your details'],
  servicesTitle: 'Choose services',
  servicesHint: 'Pick one or several — the appointment length is calculated automatically.',
  selected: 'Selected',
  choose: 'Select',
  priceOnRequest: 'Price on request',
  priceFrom: 'from',
  plusOnRequest: '+ on request',
  loadingServices: 'Loading services…',
  dateTitle: 'Choose a date and time',
  dateHint: 'Only free times within the artist’s schedule are shown.',
  weekdaysShort: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  noSlotsDay: 'No free time on this day. Please choose another date.',
  noSlotsMonth: 'No free time this month for the selected services.',
  pickDayFirst: 'Pick a day in the calendar',
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  formTitle: 'Your details',
  nameLabel: 'Full name',
  namePlaceholder: 'e.g. Aiperi Asanova',
  phoneLabel: 'Phone number',
  commentLabel: 'Comment (optional)',
  commentPlaceholder: 'Any wishes for the procedure',
  summaryTitle: 'Your booking',
  summaryServices: 'Service',
  summaryDate: 'Date',
  summaryTime: 'Time',
  summaryDuration: 'Duration',
  summaryTotal: 'Total',
  summaryMaster: 'Artist',
  emptySummary: 'Choose a service to continue',
  next: 'Next',
  back: 'Back',
  confirm: 'CONFIRM BOOKING',
  confirming: 'Booking…',
  consent: 'By pressing the button you agree that your name and phone will be used to contact you about the booking.',
  thanksTitle: 'Thank you for booking with Elit_lash Studio! ❤️',
  thanksLine1: 'Your appointment has been booked successfully.',
  thanksLine2: 'We look forward to seeing you!',
  bookingNumber: 'Booking number',
  sendWhatsApp: 'Send booking via WhatsApp',
  contactStudio: 'Contact the studio',
  callStudio: 'Call',
  newBooking: 'Book another',
  waHello: 'Hello! I have booked online at Elit_lash Studio.',
  waName: 'Name',
  waPhone: 'Phone',
  waService: 'Service',
  waDate: 'Date',
  waTime: 'Time',
  waPrice: 'Price',
  waNumber: 'Booking number',
  waMaster: 'Artist',
  errors: {
    slotTaken: 'This time has just been taken. Please choose another one.',
    tooMany: 'This number already has several active bookings. Please message us on WhatsApp.',
    network: 'No internet connection. Please check and try again.',
    noDb: 'Online booking is temporarily unavailable. Please book via WhatsApp.',
    name: 'Please enter your full name.',
    phone: 'Please enter a valid phone number.',
    generic: 'Could not complete the booking. Please try again or message us on WhatsApp.',
    loadFailed: 'Could not load data.',
    retry: 'Retry',
  },
  slotGone: 'The selected time is no longer available — please choose another.',
  minutesShort: 'min',
  hoursShort: 'h',
  currency: 'KGS',
  siteCta: 'BOOK ONLINE',
  siteServiceCta: 'Book online',
  addonsTitle: 'Add-ons',
  addonsHint: 'Add-ons are added to the lash set you choose.',
  addonTag: 'add-on',
  needMain: 'Choose a main service — add-ons are added to it.',
  legendFree: 'available',
  legendFull: 'fully booked',
  legendOff: 'day off',
  cancel: {
    manageTitle: 'Plans changed?',
    manageHint: 'You can cancel the booking yourself with this link — please save it.',
    linkLabel: 'Cancellation link',
    copy: 'Copy',
    copied: 'Copied',
    cancelButton: 'Cancel booking',
    until: 'Online cancellation is possible until',
    banner: 'You have a booking',
    manage: 'View or cancel',
    pageTitle: 'My booking',
    myBookings: 'My bookings',
    noSaved: 'No bookings are saved in this browser. Open the cancellation link you got after booking, or contact the studio.',
    confirmQuestion: 'Cancel this booking? The time will become available to other clients.',
    confirmYes: 'Yes, cancel',
    confirmNo: 'No, keep it',
    cancelling: 'Cancelling…',
    doneTitle: 'Booking cancelled',
    doneText: 'The time slot has been released. We hope to see you another day!',
    statusActive: 'Booking is active',
    statusCancelledClient: 'You cancelled this booking',
    statusCancelledStudio: 'Cancelled by the studio',
    statusCompleted: 'Procedure completed',
    tooLate: 'It is too close to the appointment to cancel online. Please contact the studio.',
    notFound: 'Booking not found. Check the link or contact the studio.',
    bookAgain: 'Book another time',
  },
};

export const BOOKING_STRINGS: Record<Language, BookingStrings> = { ru, ky, en };
