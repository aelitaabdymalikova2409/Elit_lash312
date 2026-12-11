import { Language, UI_STRINGS } from './translations';

export type ServiceCategory = 'lashes' | 'brows' | 'care';

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  categoryLabel: string;
  price: string;
  duration: string;
  description: string;
  variants?: { label: string; price: string }[];
  image: string;
}

export interface GalleryPair {
  id: string;
  title: string;
  procedure: string;
  caption: string;
  beforeImage: string;
  afterImage: string;
}

export interface GalleryCard {
  id: string;
  title: string;
  procedure: string;
  image: string;
}

export interface AdvantageItem {
  number: string;
  title: string;
  description: string;
}

export interface ReviewItem {
  id: string;
  clientName: string;
  procedure: string;
  visitNote: string;
  text: string;
}

export interface StudioContacts {
  studioName: string;
  city: string;
  district: string;
  streetAddress: string;
  fullAddress: string;
  phoneDisplay: string;
  whatsappUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  workingHours: string;
  googleMapsUrl: string;
}

export interface StudioConfig {
  hero: {
    headline: string;
    subtitle: string;
    ctaLabel: string;
    image: string;
  };
  about: {
    heading: string;
    lead: string;
    paragraphs: string[];
    experienceYears: string;
    geography: string;
    image: string;
  };
  services: ServiceItem[];
  galleryPairs: GalleryPair[];
  galleryShowcase: GalleryCard[];
  advantages: AdvantageItem[];
  reviews: ReviewItem[];
  contacts: StudioContacts;
}

const STORAGE_KEY_PREFIX = 'elit_lash_studio_config_v2_';
const LANG_STORAGE_KEY = 'elit_lash_studio_lang_v1';

const SHARED_IMAGES = {
  hero: '/src/assets/images/hero_lash_beauty_1796226401231.jpg',
  about: '/src/assets/images/about_master_studio_1796226402683.jpg',
  lashExtensions: '/src/assets/images/service_lash_extensions_1796226402793.jpg',
  browLamination: '/src/assets/images/service_brow_lamination_1796226402926.jpg',
  sugaringCare: '/src/assets/images/service_sugaring_care_1796226403932.jpg',
  beforeNatural: '/src/assets/images/gallery_before_natural_1796226404244.jpg',
};

const SHARED_LINKS = {
  phoneDisplay: '+996 550 962 404',
  whatsappUrl: 'https://wa.me/996550962404',
  instagramHandle: '@elit_lash.studio',
  instagramUrl: 'https://wa.me/996550962404',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=%D0%9A%D1%8B%D1%80%D0%B3%D1%8B%D0%B7%D1%81%D1%82%D0%B0%D0%BD+%D0%91%D0%B8%D1%88%D0%BA%D0%B5%D0%BA+%D1%83%D0%BB%D0%B8%D1%86%D0%B0+%D0%93%D0%B0%D0%B3%D0%B0%D1%80%D0%B8%D0%BD%D0%B0+74%2F1',
};

export const DEFAULT_STUDIO_CONFIGS: Record<Language, StudioConfig> = {
  ru: {
    hero: {
      headline: 'Elit_lash Studio — подчеркни свою естественную красоту',
      subtitle:
        'Премиальное наращивание ресниц, инновационная LED-технология, ламинирование и деликатный уход в Бишкеке. Авторский почерк мастера с 8-летним опытом работы в Москве и США.',
      ctaLabel: 'Записаться онлайн',
      image: SHARED_IMAGES.hero,
    },
    about: {
      heading: 'Мастерство международного уровня в тихой атмосфере заботы',
      lead: '8 лет безупречной практики: от ведущих студий Москвы и стандартов бьюти-индустрии США — в сердце Бишкека.',
      paragraphs: [
        'В Elit_lash Studio каждая процедура начинается с детальной диагностики ваших природных ресниц, черт лица и пожеланий. Мы не работаем по шаблону — мы подбираем изгиб, толщину и оттенок так, чтобы взгляд оставался выразительным, лёгким и гармоничным.',
        'Опыт работы в Москве и США сформировал наш главный принцип: абсолютная эстетика невозможна без медицинского уровня стерильности, сертифицированных гипоаллергенных материалов и бережного отношения к здоровью натуральных ресниц и кожи.',
      ],
      experienceYears: '8 лет',
      geography: 'Москва · США · Бишкек',
      image: SHARED_IMAGES.about,
    },
    services: [
      {
        id: 'lash-extensions',
        title: 'Наращивание ресниц',
        category: 'lashes',
        categoryLabel: 'Classic · 2D · 3D · 4D · 5D',
        price: 'от 1 600 сом',
        duration: '1,5 – 2,5 часа',
        description:
          'Невесомое моделирование взгляда ультратонкими шёлковыми волокнами. Идеальная проработка каждого угла глаза, мягкие переходы длин и комфортная носка до 6 недель без утяжеления.',
        variants: [
          { label: 'Classic (1D)', price: '1 600 сом' },
          { label: '2D объём', price: '1 800 сом' },
          { label: '3D объём', price: '1 800 сом' },
          { label: '4D–5D объём', price: '2 000 сом' },
        ],
        image: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'led-lashes',
        title: 'LED-наращивание ресниц',
        category: 'lashes',
        categoryLabel: 'Инновационная технология',
        price: '+200 сом',
        duration: '1,5 – 2 часа',
        description:
          'Доплата +200 сом к любому наращиванию. Мгновенная полимеризация клея под безопасным холодным LED-лучом. Без покраснения глаз, резких испарений и ограничений по контакту с водой в первые сутки — рекордная стойкость до 8 недель.',
        variants: [
          { label: 'LED Classic', price: '1 800 сом' },
          { label: 'LED 2D – 3D', price: '2 000 сом' },
          { label: 'LED 4D – 5D', price: '2 200 сом' },
        ],
        image: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'lash-lamination',
        title: 'Ламинирование ресниц',
        category: 'lashes',
        categoryLabel: 'Уход и изгиб',
        price: '1 600 сом',
        duration: '60 мин',
        description:
          'Элегантный природный завиток, насыщенный глубокий цвет и укрепление кератиновым комплексом. Ваши собственные ресницы выглядят длиннее, плотнее и ухоженнее на 6–8 недель без туши.',
        image: SHARED_IMAGES.browLamination,
      },
      {
        id: 'brow-lamination',
        title: 'Ламинирование бровей',
        category: 'brows',
        categoryLabel: 'Архитектура и укладка',
        price: '1 500 сом',
        duration: '50 мин',
        description:
          'Мягкая фиксация непослушных волосков, деликатное построение гармоничной формы, стойкое окрашивание премиальным красителем и глубокое питание для эффекта воздушных, ухоженных бровей.',
        image: SHARED_IMAGES.browLamination,
      },
      {
        id: 'sugaring',
        title: 'Шугаринг',
        category: 'care',
        categoryLabel: 'Гладкая кожа',
        price: 'от 600 сом',
        duration: '20 – 60 мин',
        description:
          'Бережная сахарная депиляция натуральной пастой без раздражения и врастания. Деликатная техника работы с заботой о комфорте даже самой чувствительной кожи.',
        variants: [
          { label: 'Зона лица / подмышки', price: '600 сом' },
          { label: 'Руки полностью', price: '1 000 сом' },
          { label: 'Ноги полностью', price: '1 600 сом' },
          { label: 'Глубокое бикини', price: '1 500 сом' },
        ],
        image: SHARED_IMAGES.sugaringCare,
      },
      {
        id: 'lash-removal',
        title: 'Снятие чужого наращивания',
        category: 'care',
        categoryLabel: 'Бережное снятие',
        price: '+200 сом',
        duration: '20 мин',
        description:
          'Если ресницы наращивал другой мастер — аккуратно снимем их мягким кремовым ремувером перед новым наращиванием: без щипания и повреждения натуральных ресниц. Доплата к процедуре.',
        image: SHARED_IMAGES.sugaringCare,
      },
    ],
    galleryPairs: [
      {
        id: 'pair-lashes',
        title: 'Воздушный объём 2D/3D',
        procedure: 'Наращивание ресниц · Сравнение До и После',
        caption:
          'Лёгкий изгиб C+ подчёркивает разрез глаз, сохраняя мягкость и естественную линию роста.',
        beforeImage: SHARED_IMAGES.beforeNatural,
        afterImage: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'pair-brows',
        title: 'Ламинирование ресниц и бровей',
        procedure: 'Комплекс уходовых процедур · До и После',
        caption:
          'Выразительный природный завиток, чистая архитектура бровей и шелковистый блеск без косметики.',
        beforeImage: SHARED_IMAGES.beforeNatural,
        afterImage: SHARED_IMAGES.browLamination,
      },
    ],
    galleryShowcase: [
      {
        id: 'gal-1',
        title: 'Деликатный объём 2D',
        procedure: 'Наращивание ресниц · 1 ч 50 мин',
        image: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'gal-2',
        title: 'Глянцевое ламинирование бровей',
        procedure: 'Ламинирование и архитектура · 50 мин',
        image: SHARED_IMAGES.browLamination,
      },
      {
        id: 'gal-3',
        title: 'Натуральная SPA-эстетика шугаринга',
        procedure: 'Премиальный уход за кожей',
        image: SHARED_IMAGES.sugaringCare,
      },
    ],
    advantages: [
      {
        number: '01.',
        title: 'Индивидуальный подход',
        description:
          'Подбираем изгиб, толщину, оттенок и схему моделирования строго под анатомию века и черты вашего лица — без шаблонных решений.',
      },
      {
        number: '02.',
        title: 'Качественные материалы',
        description:
          'Работаем исключительно на сертифицированном премиальном волокне, мягких LED-адгезивах и уходовых составах с кератином и аминокислотами.',
      },
      {
        number: '03.',
        title: 'Стерильность и безопасность',
        description:
          'Многоступенчатая дезинфекция и сухожаровая стерилизация пинцетов в крафт-пакетах, одноразовые расходники для каждой гостьи.',
      },
      {
        number: '04.',
        title: 'Комфортная атмосфера',
        description:
          'Уютный приватный кабинет с мягкой ортопедической кушеткой, тёплым пледом и спокойной музыкой, где можно по-настоящему отдохнуть.',
      },
      {
        number: '05.',
        title: 'Профессиональный опыт',
        description:
          '8 лет практического мастерства, международное обучение и работа в ведущих бьюти-студиях Москвы и США — гарантия предсказуемо идеального результата.',
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        clientName: 'Айгерим Токтогулова',
        procedure: 'LED-наращивание ресниц 2D',
        visitNote: 'Постоянная гостья · Бишкек',
        text: 'Раньше от обычного клея глаза часто слезились, но после LED-наращивания в Elit_lash Studio дискомфорта не было вообще. Ресницы держатся уже шестую неделю, выглядят дорого и максимально естественно.',
      },
      {
        id: 'rev-2',
        clientName: 'Алина Садыкова',
        procedure: 'Ламинирование ресниц и бровей',
        visitNote: 'Повторный визит · Бишкек',
        text: 'Очень чувствуется школа Москвы и США — идеальная чистота, мягкие руки мастера и никакого навязчивого эффекта. Утром просто расчёсываю брови и готова выходить из дома.',
      },
      {
        id: 'rev-3',
        clientName: 'Камила Бекмуратова',
        procedure: 'Наращивание 3D и шугаринг',
        visitNote: 'Визит в студию · Бишкек',
        text: 'Записалась впервые по рекомендации подруги и сразу влюбилась в атмосферу кабинета. Очень уютно, стерильно, всё аккуратно и бережно. Удобно, что можно сделать и ресницы, и шугаринг в одном месте.',
      },
    ],
    contacts: {
      studioName: 'Elit_lash Studio',
      city: 'Кыргызстан, г. Бишкек',
      district: 'Рабочий городок',
      streetAddress: 'ул. Гагарина, 74/1',
      fullAddress: 'Кыргызстан, г. Бишкек, Рабочий городок, ул. Гагарина, 74/1',
      workingHours: 'Ежедневно, 09:00 – 20:00 (по записи)',
      ...SHARED_LINKS,
    },
  },

  ky: {
    hero: {
      headline: 'Elit_lash Studio — табигый сулуулугуңузду баса белгилеңиз',
      subtitle:
        'Бишкектеги премиум кирпик өстүрүү, инновациялык LED-технология, кирпик жана каш ламинациясы, назик кам көрүү. Москвада жана АКШда 8 жылдык иш тажрыйбасы бар чебердин автордук колу.',
      ctaLabel: 'Онлайн жазылуу',
      image: SHARED_IMAGES.hero,
    },
    about: {
      heading: 'Тынч жана камкор атмосферадагы эл аралык деңгээлдеги чеберчилик',
      lead: '8 жылдык кынтыксыз тажрыйба: Москванын алдыңкы студияларынан жана АКШнын сулуулук индустриясынын стандарттарынан — Бишкектин жүрөгүнө.',
      paragraphs: [
        'Elit_lash Studio студиясында ар бир процедура табигый кирпиктериңизди, жүзүңүздүн түзүлүшүн жана каалооңузду кылдат талдоодон башталат. Биз шаблон менен иштебейбиз — көз караш жеңил, терең жана шайкеш болушу үчүн ийриликти, калыңдыкты жана өңдү жекече тандайбыз.',
        'Москвада жана АКШда иштөө тажрыйбасы биздин башкы принципти калыптандырды: чыныгы эстетика медициналык деңгээлдеги стерилдүүлүксүз, сертификатталган гипоаллергендүү материалдарсыз жана табигый кирпик менен териге аяр мамилесиз мүмкүн эмес.',
      ],
      experienceYears: '8 жыл',
      geography: 'Москва · АКШ · Бишкек',
      image: SHARED_IMAGES.about,
    },
    services: [
      {
        id: 'lash-extensions',
        title: 'Кирпик өстүрүү',
        category: 'lashes',
        categoryLabel: 'Classic · 2D · 3D · 4D · 5D',
        price: '1 600 сомдон',
        duration: '1,5 – 2,5 саат',
        description:
          'Ультра жука жибек булалар менен көз карашты салмаксыз моделдөө. Көздүн ар бир бурчун кылдат иштеп чыгуу, узундуктун жумшак өтүшү жана оордук сездирбей 6 жумага чейин ыңгайлуу алып жүрүү.',
        variants: [
          { label: 'Classic (1D)', price: '1 600 сом' },
          { label: '2D көлөм', price: '1 800 сом' },
          { label: '3D көлөм', price: '1 800 сом' },
          { label: '4D–5D көлөм', price: '2 000 сом' },
        ],
        image: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'led-lashes',
        title: 'LED-кирпик өстүрүү',
        category: 'lashes',
        categoryLabel: 'Инновациялык технология',
        price: '+200 сом',
        duration: '1,5 – 2 саат',
        description:
          'Каалаган өстүрүүгө +200 сом кошумча. Коопсуз муздак LED-нурдун астында желимдин заматта катышы. Көз кызарбайт, кескин жыт жок жана биринчи суткада сууга тийгизбөө чектөөсүз — 8 жумага чейинки жогорку туруктуулук.',
        variants: [
          { label: 'LED Classic', price: '1 800 сом' },
          { label: 'LED 2D – 3D', price: '2 000 сом' },
          { label: 'LED 4D – 5D', price: '2 200 сом' },
        ],
        image: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'lash-lamination',
        title: 'Кирпик ламинациясы',
        category: 'lashes',
        categoryLabel: 'Кам көрүү жана ийрилик',
        price: '1 600 сом',
        duration: '60 мүн',
        description:
          'Табигый көрктүү ийрилик, каныккан терең түс жана кератин комплекси менен бекемдөө. Өз кирпиктериңиз тушсуз эле 6–8 жумага узунураак, коюураак жана кам көрүлгөндөй көрүнөт.',
        image: SHARED_IMAGES.browLamination,
      },
      {
        id: 'brow-lamination',
        title: 'Каш ламинациясы',
        category: 'brows',
        categoryLabel: 'Архитектура жана форма',
        price: '1 500 сом',
        duration: '50 мүн',
        description:
          'Түздөлбөгөн түктөрдү жумшак бекитүү, бет түзүлүшүнө шайкеш форма түзүү, премиум боёк менен туруктуу боёо жана үлпүлдөгөн, тыкан каш эффектиси үчүн терең азыктандыруу.',
        image: SHARED_IMAGES.browLamination,
      },
      {
        id: 'sugaring',
        title: 'Шугаринг',
        category: 'care',
        categoryLabel: 'Жылмакай тери',
        price: '600 сомдон',
        duration: '20 – 60 мүн',
        description:
          'Кыжырдануусуз жана түк ичке кирип кетүүсүз табигый кант пастасы менен аяр депиляция. Эң сезимтал теринин да ыңгайлуулугуна кам көргөн назик ыкма.',
        variants: [
          { label: 'Бет / колтук аймагы', price: '600 сом' },
          { label: 'Кол толугу менен', price: '1 000 сом' },
          { label: 'Бут толугу менен', price: '1 600 сом' },
          { label: 'Терең бикини', price: '1 500 сом' },
        ],
        image: SHARED_IMAGES.sugaringCare,
      },
      {
        id: 'lash-removal',
        title: 'Башка чебердин кирпигин алуу',
        category: 'care',
        categoryLabel: 'Аяр алып салуу',
        price: '+200 сом',
        duration: '20 мүн',
        description:
          'Кирпикти башка чебер өстүргөн болсо — жаңы өстүрүүдөн мурун жумшак крем-ремувер менен этият алып салабыз: ачыштырбай, табигый кирпиктерге зыян келтирбей. Процедурага кошумча акы.',
        image: SHARED_IMAGES.sugaringCare,
      },
    ],
    galleryPairs: [
      {
        id: 'pair-lashes',
        title: 'Жеңил 2D/3D көлөм',
        procedure: 'Кирпик өстүрүү · Чейин жана Кийин',
        caption:
          'Жумшак C+ ийрилиги табигый өсүү сызыгын сактоо менен көздүн формасын кооз баса белгилейт.',
        beforeImage: SHARED_IMAGES.beforeNatural,
        afterImage: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'pair-brows',
        title: 'Кирпик жана каш ламинациясы',
        procedure: 'Кам көрүү процедуралары · Чейин жана Кийин',
        caption:
          'Косметикасыз эле ачык табигый ийрилик, каштын так архитектурасы жана жибектей жылтырактык.',
        beforeImage: SHARED_IMAGES.beforeNatural,
        afterImage: SHARED_IMAGES.browLamination,
      },
    ],
    galleryShowcase: [
      {
        id: 'gal-1',
        title: 'Назик 2D көлөм',
        procedure: 'Кирпик өстүрүү · 1 с 50 мүн',
        image: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'gal-2',
        title: 'Жылтырак каш ламинациясы',
        procedure: 'Ламинация жана архитектура · 50 мүн',
        image: SHARED_IMAGES.browLamination,
      },
      {
        id: 'gal-3',
        title: 'Табигый SPA шугаринг эстетикасы',
        procedure: 'Териге премиум кам көрүү',
        image: SHARED_IMAGES.sugaringCare,
      },
    ],
    advantages: [
      {
        number: '01.',
        title: 'Жекече мамиле',
        description:
          'Шаблондуу чечимдерсиз — ийриликти, калыңдыкты, өңдү жана моделдөө схемасын сиздин кабагыңыздын анатомиясына жана жүзүңүзгө жараша тандайбыз.',
      },
      {
        number: '02.',
        title: 'Сапаттуу материалдар',
        description:
          'Сертификатталган премиум була, жумшак LED-желимдер жана кератин менен аминокислоталуу кам көрүүчү курамдар менен гана иштейбиз.',
      },
      {
        number: '03.',
        title: 'Стерилдүүлүк жана коопсуздук',
        description:
          'Пинцеттерди крафт-пакеттерде көп баскычтуу дезинфекциялоо жана кургак ысык стерилизация, ар бир конок үчүн бир жолку каражаттар.',
      },
      {
        number: '04.',
        title: 'Ыңгайлуу атмосфера',
        description:
          'Жумшак ортопедиялык кушетка, жылуу плед жана тынч музыкасы бар жайлуу жеке кабинет — чындап эс алуу үчүн.',
      },
      {
        number: '05.',
        title: 'Кесиптик тажрыйба',
        description:
          '8 жылдык практикалык чеберчилик, эл аралык окуу жана Москва менен АКШнын алдыңкы студияларында иштөө тажрыйбасы — идеалдуу натыйжанын кепилдиги.',
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        clientName: 'Айгерим Токтогулова',
        procedure: 'LED-кирпик өстүрүү 2D',
        visitNote: 'Туруктуу кардар · Бишкек',
        text: 'Мурун кадимки желимден көзүм тез-тез жаштанып кетчү, бирок Elit_lash Studio студиясындагы LED-өстүрүүдөн кийин эч кандай ыңгайсыздык болгон жок. Кирпиктерим алтынчы жума болду, абдан табигый жана кымбат көрүнөт.',
      },
      {
        id: 'rev-2',
        clientName: 'Алина Садыкова',
        procedure: 'Кирпик жана каш ламинациясы',
        visitNote: 'Кайталап келүү · Бишкек',
        text: 'Москва менен АКШнын мектеби дароо сезилет — идеалдуу тазалык, чебердин жумшак колу жана ашыкча жасалмалык жок. Эртең менен кашымды тарап коюп эле үйүмдөн чыгып кетем.',
      },
      {
        id: 'rev-3',
        clientName: 'Камила Бекмуратова',
        procedure: '3D өстүрүү жана шугаринг',
        visitNote: 'Студияга визит · Бишкек',
        text: 'Курбумдун сунушу менен биринчи жолу жазылып, кабинеттин атмосферасын дароо жакшы көрүп калдым. Абдан таза, стерилдүү, баары тыкан жана аяр. Бир жерден кирпик да, шугаринг да жасатуу абдан ыңгайлуу.',
      },
    ],
    contacts: {
      studioName: 'Elit_lash Studio',
      city: 'Кыргызстан, Бишкек ш.',
      district: 'Рабочий городок',
      streetAddress: 'Гагарин көч., 74/1',
      fullAddress: 'Кыргызстан, Бишкек ш., Рабочий городок, Гагарин көч., 74/1',
      workingHours: 'Күн сайын, 09:00 – 20:00 (алдын ала жазылуу)',
      ...SHARED_LINKS,
    },
  },

  en: {
    hero: {
      headline: 'Elit_lash Studio — highlight your natural beauty',
      subtitle:
        'Bespoke eyelash extensions, next-generation LED technology, lash & brow lamination, and gentle sugaring in Bishkek. Signature artistry backed by 8 years of experience in Moscow and the USA.',
      ctaLabel: 'Book Online',
      image: SHARED_IMAGES.hero,
    },
    about: {
      heading: 'International mastery in a serene private sanctuary',
      lead: '8 years of refined artistry: from premier studios in Moscow and US beauty standards to the heart of Bishkek.',
      paragraphs: [
        'At Elit_lash Studio, every appointment begins with an in-depth assessment of your natural lashes, facial proportions, and personal style. We never use one-size-fits-all templates — curl, thickness, and tone are tailored so your gaze stays expressive, airy, and harmonious.',
        'Working in both Moscow and the United States shaped our core philosophy: true luxury is impossible without medical-grade sterilization, certified hypoallergenic materials, and gentle care for your natural lashes and skin.',
      ],
      experienceYears: '8 years',
      geography: 'Moscow · USA · Bishkek',
      image: SHARED_IMAGES.about,
    },
    services: [
      {
        id: 'lash-extensions',
        title: 'Eyelash Extensions',
        category: 'lashes',
        categoryLabel: 'Classic · 2D · 3D · 4D · 5D',
        price: 'from 1,600 KGS',
        duration: '1.5 – 2.5 hrs',
        description:
          'Weightless eye styling using ultra-fine silk fibers. Precision inner-to-outer corner mapping, seamless length transitions, and comfortable wear for up to 6 weeks.',
        variants: [
          { label: 'Classic (1D)', price: '1,600 KGS' },
          { label: '2D Volume', price: '1,800 KGS' },
          { label: '3D Volume', price: '1,800 KGS' },
          { label: '4D–5D Volume', price: '2,000 KGS' },
        ],
        image: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'led-lashes',
        title: 'LED Eyelash Extensions',
        category: 'lashes',
        categoryLabel: 'Next-Gen Technology',
        price: '+200 KGS',
        duration: '1.5 – 2 hrs',
        description:
          '+200 KGS on top of any lash set. Instant adhesive curing under a safe cool LED beam. Zero fumes, zero eye redness, no 24-hour water restrictions, and exceptional retention lasting up to 8 weeks.',
        variants: [
          { label: 'LED Classic', price: '1,800 KGS' },
          { label: 'LED 2D – 3D', price: '2,000 KGS' },
          { label: 'LED 4D – 5D', price: '2,200 KGS' },
        ],
        image: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'lash-lamination',
        title: 'Lash Lamination & Lift',
        category: 'lashes',
        categoryLabel: 'Care & Natural Curl',
        price: '1,600 KGS',
        duration: '60 min',
        description:
          'An effortless natural lift, rich deep tint, and keratin nourishment. Your own lashes look visibly longer, fuller, and glossy for 6–8 weeks without mascara.',
        image: SHARED_IMAGES.browLamination,
      },
      {
        id: 'brow-lamination',
        title: 'Brow Lamination',
        category: 'brows',
        categoryLabel: 'Sculpt & Styling',
        price: '1,500 KGS',
        duration: '50 min',
        description:
          'Soft restructuring of unruly brow hairs, balanced architectural shaping, custom tinting, and deep conditioning for feathered, effortlessly groomed brows.',
        image: SHARED_IMAGES.browLamination,
      },
      {
        id: 'sugaring',
        title: 'Sugaring',
        category: 'care',
        categoryLabel: 'Silky Smooth Skin',
        price: 'from 600 KGS',
        duration: '20 – 60 min',
        description:
          'Gentle organic sugar paste hair removal designed to prevent irritation and ingrown hairs. Delicate technique tailored even for the most sensitive skin.',
        variants: [
          { label: 'Face / Underarms', price: '600 KGS' },
          { label: 'Full Arms', price: '1,000 KGS' },
          { label: 'Full Legs', price: '1,600 KGS' },
          { label: 'Full Bikini', price: '1,500 KGS' },
        ],
        image: SHARED_IMAGES.sugaringCare,
      },
      {
        id: 'lash-removal',
        title: 'Removal of Another Artist’s Extensions',
        category: 'care',
        categoryLabel: 'Gentle Removal',
        price: '+200 KGS',
        duration: '20 min',
        description:
          'If your lashes were done by another artist, we gently remove them with a cream remover before your new set — no stinging or damage to natural lashes. Added to the procedure price.',
        image: SHARED_IMAGES.sugaringCare,
      },
    ],
    galleryPairs: [
      {
        id: 'pair-lashes',
        title: 'Airy 2D/3D Volume',
        procedure: 'Lash Extensions · Before & After',
        caption:
          'Soft C+ curl opens and frames the eye while preserving natural lightness and clean lash-line symmetry.',
        beforeImage: SHARED_IMAGES.beforeNatural,
        afterImage: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'pair-brows',
        title: 'Lash & Brow Lamination',
        procedure: 'Care & Lamination · Before & After',
        caption:
          'Expressive natural curl, sculpted brow architecture, and a healthy satin sheen with zero daily makeup.',
        beforeImage: SHARED_IMAGES.beforeNatural,
        afterImage: SHARED_IMAGES.browLamination,
      },
    ],
    galleryShowcase: [
      {
        id: 'gal-1',
        title: 'Delicate 2D Volume',
        procedure: 'Lash Extensions · 1 hr 50 min',
        image: SHARED_IMAGES.lashExtensions,
      },
      {
        id: 'gal-2',
        title: 'Glossy Brow Lamination',
        procedure: 'Lamination & Shaping · 50 min',
        image: SHARED_IMAGES.browLamination,
      },
      {
        id: 'gal-3',
        title: 'Organic Spa Sugaring Ritual',
        procedure: 'Luxury Skin Care',
        image: SHARED_IMAGES.sugaringCare,
      },
    ],
    advantages: [
      {
        number: '01.',
        title: 'Personalized Approach',
        description:
          'Every curl, thickness, shade, and mapping design is customized to your eyelid anatomy and facial features — never a generic template.',
      },
      {
        number: '02.',
        title: 'Premium Materials',
        description:
          'We work exclusively with certified luxury fibers, gentle LED adhesives, and keratin- and amino-acid-enriched care formulas.',
      },
      {
        number: '03.',
        title: 'Sterility & Safety',
        description:
          'Multi-stage disinfection, dry-heat autoclave sterilization of tweezers in sealed pouches, and fresh disposable supplies for every guest.',
      },
      {
        number: '04.',
        title: 'Serene Atmosphere',
        description:
          'A calm private studio featuring an ergonomic memory-foam bed, cashmere blanket, and tranquil music for genuine relaxation.',
      },
      {
        number: '05.',
        title: 'Proven Expertise',
        description:
          '8 years of hands-on mastery, international training, and practice in leading studios in Moscow and the USA ensure consistently refined results.',
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        clientName: 'Aigerim Toktogulova',
        procedure: 'LED Lash Extensions 2D',
        visitNote: 'Regular Guest · Bishkek',
        text: 'Traditional lash glues always made my eyes water, yet with LED extensions at Elit_lash Studio I felt zero irritation. My lashes still look effortless and natural in week six.',
      },
      {
        id: 'rev-2',
        clientName: 'Alina Sadykova',
        procedure: 'Lash & Brow Lamination',
        visitNote: 'Returning Client · Bishkek',
        text: 'The Moscow and US training really shows — spotless hygiene, gentle touch, and zero overdone look. I just brush my brows in the morning and I am ready to go.',
      },
      {
        id: 'rev-3',
        clientName: 'Kamila Bekmuratova',
        procedure: '3D Extensions & Sugaring',
        visitNote: 'Studio Visit · Bishkek',
        text: 'Booked on a friend’s recommendation and immediately fell in love with the serene room. Everything is immaculate and gentle, and having both lashes and sugaring in one place is so convenient.',
      },
    ],
    contacts: {
      studioName: 'Elit_lash Studio',
      city: 'Bishkek, Kyrgyzstan',
      district: 'Rabochiy Gorodok',
      streetAddress: '74/1 Gagarina St.',
      fullAddress: '74/1 Gagarina St., Rabochiy Gorodok, Bishkek, Kyrgyzstan',
      workingHours: 'Daily, 09:00 – 20:00 (by appointment)',
      ...SHARED_LINKS,
    },
  },
};

export function loadLanguage(): Language {
  if (typeof window === 'undefined') return 'ru';
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  if (saved === 'ru' || saved === 'ky' || saved === 'en') return saved;
  return 'ru';
}

export function saveLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export function loadStudioConfig(lang: Language = 'ru'): StudioConfig {
  const fallback = DEFAULT_STUDIO_CONFIGS[lang];
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}${lang}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StudioConfig>;
    return {
      ...fallback,
      ...parsed,
      hero: { ...fallback.hero, ...parsed.hero },
      about: { ...fallback.about, ...parsed.about },
      contacts: { ...fallback.contacts, ...parsed.contacts },
      services: parsed.services?.length ? parsed.services : fallback.services,
      galleryPairs: parsed.galleryPairs?.length ? parsed.galleryPairs : fallback.galleryPairs,
      galleryShowcase: parsed.galleryShowcase?.length
        ? parsed.galleryShowcase
        : fallback.galleryShowcase,
      advantages: parsed.advantages?.length ? parsed.advantages : fallback.advantages,
      reviews: parsed.reviews?.length ? parsed.reviews : fallback.reviews,
    };
  } catch {
    return fallback;
  }
}

export function saveStudioConfig(lang: Language, config: StudioConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_KEY_PREFIX}${lang}`, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetStudioConfig(lang: Language): StudioConfig {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(`${STORAGE_KEY_PREFIX}${lang}`);
  }
  return DEFAULT_STUDIO_CONFIGS[lang];
}

export function buildWhatsAppLink(
  baseUrl: string,
  lang: Language,
  serviceTitle?: string
): string {
  const cleanUrl = baseUrl.trim() || 'https://wa.me/996550962404';
  const strings = UI_STRINGS[lang];
  const message = serviceTitle
    ? `${strings.whatsappMessageServicePrefix} «${serviceTitle}».`
    : strings.whatsappMessageGeneral;
  const separator = cleanUrl.includes('?') ? '&' : '?';
  return `${cleanUrl}${separator}text=${encodeURIComponent(message)}`;
}
