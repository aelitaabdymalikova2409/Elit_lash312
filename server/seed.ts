// Начальный каталог услуг. Цены взяты из действующего прайса сайта (src/data/studioData.ts).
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
  },
  {
    slug: 'volume-4d-5d',
    nameRu: 'Объём 4D–5D',
    nameKy: '4D–5D көлөм',
    nameEn: '4D–5D Volume',
    descriptionRu: 'Максимально насыщенный, эффектный объём для яркого образа.',
    durationMin: 150,
    price: 2700,
    priceMax: 3000,
    image: IMG.lash,
    sortOrder: 40,
  },
  {
    slug: 'led',
    nameRu: 'LED-наращивание',
    nameKy: 'LED-кирпик өстүрүү',
    nameEn: 'LED Lash Extensions',
    descriptionRu: 'Мгновенная полимеризация клея холодным LED-лучом: без покраснений и испарений, стойкость до 8 недель.',
    durationMin: 120,
    price: 2500,
    priceMax: 3200,
    image: IMG.lash,
    sortOrder: 50,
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
  },
  {
    slug: 'removal',
    nameRu: 'Снятие ресниц',
    nameKy: 'Кирпикти алуу',
    nameEn: 'Lash Removal',
    descriptionRu: 'Бережное снятие кремовым ремувером без повреждения натуральных ресниц.',
    durationMin: 20,
    price: 400,
    priceMax: null,
    image: IMG.care,
    sortOrder: 80,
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
  },
];
