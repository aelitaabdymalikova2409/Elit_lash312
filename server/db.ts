import { neon } from '@neondatabase/serverless';
import { DEFAULT_SETTINGS } from '../shared/schedule.js';
import { SEED_SERVICES } from './seed.js';

export type Row = Record<string, any>;
export type QueryFn = (text: string, params?: unknown[]) => Promise<Row[]>;

export class ConfigError extends Error {}

let impl: QueryFn | null = null;
let schemaReady: Promise<void> | null = null;

/** Подмена драйвера (используется в локальных тестах) */
export function setQueryImpl(fn: QueryFn): void {
  impl = fn;
  schemaReady = null;
}

function driver(): QueryFn {
  if (impl) return impl;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    throw new ConfigError('База данных не подключена (нет переменной DATABASE_URL).');
  }
  const sql = neon(url);
  impl = (text, params = []) => sql.query(text, params as any[]) as Promise<Row[]>;
  return impl;
}

const SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS services (
    id serial PRIMARY KEY,
    slug text UNIQUE,
    name_ru text NOT NULL,
    name_ky text NOT NULL DEFAULT '',
    name_en text NOT NULL DEFAULT '',
    description_ru text NOT NULL DEFAULT '',
    duration_min integer NOT NULL CHECK (duration_min BETWEEN 0 AND 720),
    price integer CHECK (price IS NULL OR price >= 0),
    price_max integer CHECK (price_max IS NULL OR price_max >= 0),
    image text NOT NULL DEFAULT '',
    sort_order integer NOT NULL DEFAULT 0,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    id integer PRIMARY KEY CHECK (id = 1),
    weekly jsonb NOT NULL,
    slot_step_min integer NOT NULL DEFAULT 30 CHECK (slot_step_min BETWEEN 5 AND 240),
    buffer_min integer NOT NULL DEFAULT 0 CHECK (buffer_min BETWEEN 0 AND 240),
    min_notice_min integer NOT NULL DEFAULT 120 CHECK (min_notice_min BETWEEN 0 AND 20160),
    horizon_days integer NOT NULL DEFAULT 60 CHECK (horizon_days BETWEEN 1 AND 366),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS day_overrides (
    day date PRIMARY KEY,
    closed boolean NOT NULL DEFAULT true,
    start_time text,
    end_time text,
    note text
  )`,
  // Защита от двойной записи на уровне базы: интервалы активных записей
  // (кроме отменённых) не могут пересекаться — даже при одновременных запросах.
  `CREATE TABLE IF NOT EXISTS bookings (
    id serial PRIMARY KEY,
    client_name text NOT NULL,
    client_phone text NOT NULL,
    comment text,
    services jsonb NOT NULL,
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    block_end timestamptz NOT NULL,
    total_price integer,
    total_price_max integer,
    price_incomplete boolean NOT NULL DEFAULT false,
    status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','confirmed','completed','cancelled')),
    admin_note text,
    source text NOT NULL DEFAULT 'online',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (ends_at > starts_at AND block_end >= ends_at),
    CONSTRAINT bookings_no_overlap EXCLUDE USING gist (
      tstzrange(starts_at, block_end, '[)') WITH &&
    ) WHERE (status <> 'cancelled')
  )`,
  `CREATE INDEX IF NOT EXISTS bookings_starts_idx ON bookings (starts_at)`,
  `CREATE TABLE IF NOT EXISTS meta (key text PRIMARY KEY, value text)`,
  // Заблокированное время (перерыв, личные дела): в эти часы онлайн-запись невозможна
  `CREATE TABLE IF NOT EXISTS time_blocks (
    id serial PRIMARY KEY,
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    note text,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (ends_at > starts_at)
  )`,
  `CREATE INDEX IF NOT EXISTS time_blocks_starts_idx ON time_blocks (starts_at)`,
  // Отмена записи клиентом: секретная ссылка (хранится только хэш), кто и когда отменил
  `ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancel_token_hash text`,
  `ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_by text`,
  `ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_at timestamptz`,
  `ALTER TABLE settings ADD COLUMN IF NOT EXISTS cancel_notice_min integer NOT NULL DEFAULT 120`,
  // Доплаты (LED, снятие чужого наращивания): отдельный признак и нулевая длительность
  `ALTER TABLE services ADD COLUMN IF NOT EXISTS is_addon boolean NOT NULL DEFAULT false`,
  `DO $$ BEGIN
     IF EXISTS (SELECT 1 FROM pg_constraint
                WHERE conname = 'services_duration_min_check'
                  AND pg_get_constraintdef(oid) LIKE '%>= 5%') THEN
       ALTER TABLE services DROP CONSTRAINT services_duration_min_check;
       ALTER TABLE services ADD CONSTRAINT services_duration_min_check CHECK (duration_min BETWEEN 0 AND 720);
     END IF;
   END $$`,
  `CREATE INDEX IF NOT EXISTS bookings_phone_idx ON bookings (client_phone)`,
];

async function initSchema(run: QueryFn): Promise<void> {
  for (const stmt of SCHEMA) {
    await run(stmt);
  }
  await run(
    `INSERT INTO settings (id, weekly, slot_step_min, buffer_min, min_notice_min, horizon_days)
     VALUES (1, $1::jsonb, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING`,
    [
      JSON.stringify(DEFAULT_SETTINGS.weekly),
      DEFAULT_SETTINGS.slotStepMin,
      DEFAULT_SETTINGS.bufferMin,
      DEFAULT_SETTINGS.minNoticeMin,
      DEFAULT_SETTINGS.horizonDays,
    ]
  );
  // Начальный каталог услуг добавляется один раз, только если таблица пустая.
  const existing = await run(`SELECT count(*)::int AS n FROM services`);
  if (Number(existing[0]?.n ?? 0) === 0) {
    for (const s of SEED_SERVICES) {
      await run(
        `INSERT INTO services (slug, name_ru, name_ky, name_en, description_ru, duration_min, price, price_max, image, sort_order, is_addon)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (slug) DO NOTHING`,
        [s.slug, s.nameRu, s.nameKy, s.nameEn, s.descriptionRu, s.durationMin, s.price, s.priceMax, s.image, s.sortOrder, s.isAddon]
      );
    }
  }
  await migrateCatalogV2(run);
  await migrateCatalogV3(run);
}

/**
 * Каталог по списку студии: Классика, 2D–3D, 4D–5D, LED, ламинирование ресниц и бровей, снятие.
 * 2D и 3D объединяются в одну услугу «2D–3D»; «Мокрый эффект» и «Коричневые ресницы»
 * скрываются (если владелец не задавал им цену) — их можно вернуть в панели.
 */
async function migrateCatalogV3(run: QueryFn): Promise<void> {
  const claimed = await run(
    `INSERT INTO meta (key, value) VALUES ('catalog_v3', now()::text) ON CONFLICT (key) DO NOTHING RETURNING key`
  );
  if (claimed.length === 0) return;
  const has3d = await run(`SELECT id FROM services WHERE slug = 'volume-3d' AND active`);
  if (has3d.length > 0) {
    await run(
      `UPDATE services SET name_ru = 'Объём 2D–3D', name_ky = '2D–3D көлөм', name_en = '2D–3D Volume',
         description_ru = 'Лёгкий или более густой объём — мягкая выразительность без утяжеления.',
         duration_min = GREATEST(duration_min, 150)
       WHERE slug = 'volume-2d' AND name_ru = 'Двойной объём 2D'`
    );
    await run(`UPDATE services SET active = false WHERE slug = 'volume-3d' AND name_ru = 'Тройной объём 3D'`);
  }
  await run(`UPDATE services SET active = false WHERE slug IN ('wet-effect', 'brown-lashes') AND price IS NULL`);
}

/**
 * Прайс от 11.12.2026: классика 1600, 2D–3D 1800, 4D–5D 2000,
 * LED и снятие чужого наращивания — доплата +200.
 * Применяется один раз и меняет только значения, которые остались
 * такими, как в первоначальном каталоге (ручные правки владельца не затрагиваются).
 */
async function migrateCatalogV2(run: QueryFn): Promise<void> {
  const claimed = await run(
    `INSERT INTO meta (key, value) VALUES ('catalog_v2', now()::text) ON CONFLICT (key) DO NOTHING RETURNING key`
  );
  if (claimed.length === 0) return;
  await run(`UPDATE services SET price = 1600 WHERE slug = 'classic' AND price = 1800`);
  await run(`UPDATE services SET price = 1800 WHERE slug = 'volume-2d' AND price = 2100`);
  await run(`UPDATE services SET price = 1800 WHERE slug = 'volume-3d' AND price = 2400`);
  await run(
    `UPDATE services SET price = 2000, price_max = NULL
     WHERE slug = 'volume-4d-5d' AND price = 2700 AND price_max = 3000`
  );
  await run(
    `UPDATE services SET name_ru = 'LED-наращивание', name_ky = 'LED-өстүрүү', name_en = 'LED Extensions',
       description_ru = 'Доплата к любому наращиванию: клей мгновенно застывает под холодным LED-лучом — без покраснений и испарений, стойкость до 8 недель.',
       price = 200, price_max = NULL, duration_min = 0, is_addon = true
     WHERE slug = 'led' AND price = 2500 AND price_max = 3200`
  );
  await run(
    `UPDATE services SET name_ru = 'Снятие чужого наращивания', name_ky = 'Башка чебердин кирпигин алуу',
       name_en = 'Removal of another artist''s extensions',
       description_ru = 'Если ресницы наращивал другой мастер — бережно снимем их перед новым наращиванием. Доплата к процедуре.',
       price = 200, is_addon = true
     WHERE slug = 'removal' AND price = 400`
  );
}

export async function q(text: string, params: unknown[] = []): Promise<Row[]> {
  const run = driver();
  if (!schemaReady) {
    schemaReady = initSchema(run).catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  await schemaReady;
  return run(text, params);
}

export function pgErrorCode(err: unknown): string | undefined {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}
