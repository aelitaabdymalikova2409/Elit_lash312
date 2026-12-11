// Начальный каталог услуг. Цены — по прайсу студии от 11.12.2026 (как в src/data/studioData.ts).
// LED и снятие чужого наращивания — доплаты (+200 сом) к основной услуге.
// Для «Мокрого эффекта» и «Коричневых ресниц» цены на сайте нет — они создаются
// без цены («уточняется»), владелец указывает её в панели администратора.
// Продолжительность — в пределах указанной на сайте (1,5–2,5 ч для наращивания);
// всё редактируется в панели администратора.

const IMG = {
  lash: '/src/assets/images/service_lash_extensions_1796226402793.jpg',
  brow: '/src/assets/images/service_brow_lamination_1796226402926.jpg',
  care: '/src/assets/images/service_sugaring_care_1796226403932.jpg',
  hero: '/src/assets/images/hero_lash_beauty_1796226401231.jpg',
};

export interface SeedService {
  slug: string;
  nameRu: string;
  nameKy: string;
  nameEn: string;
  descriptionRu: string;
  durationMin: number;
  price: number | null;
  priceMax: number | null;
  image: string;
  sortOrder: number;
  isAddon: boolean;
}

export const SEED_SERVICES: SeedService[] = [
  {
    slug: 'classic',
    nameRu: 'Классическое наращивание',
    nameKy: 'Классикалык кирпик өстүрүү',
    nameEn: 'Classic Lash Extensions',
    descriptionRu: 'Одна искусственная ресница на одну натуральную — естественный, ухоженный взгляд.',
    durationMin: 120,
    price: 1600,
    priceMax: null,
    image: IMG.lash,
    sortOrder: 10,
    isAddon: false,
  },
  {
    slug: 'volume-2d',
    nameRu: 'Двойной объём 2D',
    nameKy: '2D кош көлөм',
    nameEn: '2D Double Volume',
    descriptionRu: 'Лёгкий пучок из двух ресниц — мягкая выразительность без утяжеления.',
    durationMin: 135,
    price: 1800,
    priceMax: null,
    image: IMG.lash,
    sortOrder: 20,
    isAddon: false,
  },
  {
    slug: 'volume-3d',
    nameRu: 'Тройной объём 3D',
    nameKy: '3D үч эселүү көлөм',
    nameEn: '3D Triple Volume',
    descriptionRu: 'Заметная густота и глубина взгляда при сохранении лёгкости.',
    durationMin: 150,
    price: 1800,
    priceMax: null,
    image: IMG.lash,
    sortOrder: 30,
    isAddon: false,
  },
  {
    slug: 'volume-4d-5d',
    nameRu: 'Объём 4D–5D',
    nameKy: '4D–5D көлөм',
    nameEn: '4D–5D Volume',
    descriptionRu: 'Максимально насыщенный, эффектный объём для яркого образа.',
    durationMin: 150,
    price: 2000,
    priceMax: null,
    image: IMG.lash,
    sortOrder: 40,
    isAddon: false,
  },
  {
    slug: 'led',
    nameRu: 'LED-наращивание',
    nameKy: 'LED-өстүрүү',
    nameEn: 'LED Extensions',
    descriptionRu: 'Доплата к любому наращиванию: клей мгновенно застывает под холодным LED-лучом — без покраснений и испарений, стойкость до 8 недель.',
    durationMin: 0,
    price: 200,
    priceMax: null,
    image: IMG.lash,
    sortOrder: 50,
    isAddon: true,
  },
  {
    slug: 'wet-effect',
    nameRu: 'Мокрый эффект',
    nameKy: 'Нымдуу эффект',
    nameEn: 'Wet Look Effect',
    descriptionRu: 'Стрелочки-лучики, как после купания, — модный эффект влажных ресниц.',
    durationMin: 150,
    price: null,
    priceMax: null,
    image: IMG.hero,
    sortOrder: 60,
    isAddon: false,
  },
  {
    slug: 'brown-lashes',
    nameRu: 'Коричневые ресницы',
    nameKy: 'Күрөң кирпиктер',
    nameEn: 'Brown Lashes',
    descriptionRu: 'Мягкий натуральный оттенок для светлых глаз и нежного дневного образа.',
    durationMin: 150,
    price: null,
    priceMax: null,
    image: IMG.lash,
    sortOrder: 70,
    isAddon: false,
  },
  {
    slug: 'removal',
    nameRu: 'Снятие чужого наращивания',
    nameKy: 'Башка чебердин кирпигин алуу',
    nameEn: "Removal of another artist's extensions",
    descriptionRu: 'Если ресницы наращивал другой мастер — бережно снимем их перед новым наращиванием. Доплата к процедуре.',
    durationMin: 20,
    price: 200,
    priceMax: null,
    image: IMG.care,
    sortOrder: 80,
    isAddon: true,
  },
  {
    slug: 'lash-lamination',
    nameRu: 'Ламинирование ресниц',
    nameKy: 'Кирпик ламинациясы',
    nameEn: 'Lash Lamination',
    descriptionRu: 'Природный изгиб, насыщенный цвет и кератиновое укрепление на 6–8 недель.',
    durationMin: 60,
    price: 1600,
    priceMax: null,
    image: IMG.brow,
    sortOrder: 90,
    isAddon: false,
  },
  {
    slug: 'brow-lamination',
    nameRu: 'Ламинирование бровей',
    nameKy: 'Каш ламинациясы',
    nameEn: 'Brow Lamination',
    descriptionRu: 'Укладка, гармоничная форма, окрашивание и питание бровей.',
    durationMin: 50,
    price: 1500,
    priceMax: null,
    image: IMG.brow,
    sortOrder: 100,
    isAddon: false,
  },
];
