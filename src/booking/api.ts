import type { Booking, BookingStatus, ClientBooking, DayOverride, DayStatus, ScheduleSettings, Service, TimeBlock } from '../../shared/types';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
  }
}

const TOKEN_KEY = 'elit_lash_admin_token_v1';

export function getAdminToken(): string | null {
  try {
    const raw = window.localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const { token, expiresMs } = JSON.parse(raw) as { token: string; expiresMs: number };
    if (!token || expiresMs < Date.now()) return null;
    return token;
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null, expiresMs = 0): void {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, JSON.stringify({ token, expiresMs }));
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // хранилище недоступно — вход будет действовать до перезагрузки страницы
  }
}

async function request<T>(
  method: string,
  route: string,
  opts: { params?: Record<string, string | number | undefined>; body?: unknown; admin?: boolean } = {}
): Promise<T> {
  const qs = new URLSearchParams({ r: route });
  for (const [k, v] of Object.entries(opts.params || {})) {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  }
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['content-type'] = 'application/json';
  if (opts.admin) {
    const token = getAdminToken();
    if (token) headers.authorization = `Bearer ${token}`;
  }
  let res: Response;
  try {
    res = await fetch(`/api?${qs.toString()}`, {
      method,
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError('Нет соединения с сервером. Проверьте интернет и попробуйте ещё раз.', 0, 'network');
  }
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok || data === null) {
    const message =
      data?.error ||
      (res.status === 404
        ? 'Сервер записи недоступен. Если сайт открыт локально, запустите его через Vercel.'
        : 'Ошибка сервера. Попробуйте ещё раз.');
    if (res.status === 401 && opts.admin) setAdminToken(null);
    throw new ApiError(message, res.status, data?.code);
  }
  return data as T;
}

// ───── Публичные запросы ─────

export interface AvailabilityResponse {
  month: string;
  durationMin: number;
  today: string;
  horizonEnd: string;
  days: Record<string, string[]>;
  dayStatus: Record<string, DayStatus>;
}

export interface CreatedBooking {
  id: number;
  clientName: string;
  clientPhone: string;
  services: Booking['services'];
  startMs: number;
  endMs: number;
  totalPrice: number | null;
  totalPriceMax: number | null;
  priceIncomplete: boolean;
  status: BookingStatus;
}

export const publicApi = {
  services: () => request<{ services: Service[] }>('GET', 'services'),
  availability: (month: string, serviceIds: number[]) =>
    request<AvailabilityResponse>('GET', 'availability', {
      params: { month, services: serviceIds.join(',') },
    }),
  book: (body: {
    serviceIds: number[];
    date: string;
    time: string;
    name: string;
    phone: string;
    comment?: string;
    website?: string;
  }) => request<{ booking: CreatedBooking; cancelToken: string; cancelDeadlineMs: number }>('POST', 'book', { body }),
  myBooking: (id: number, t: string) =>
    request<{ booking: ClientBooking }>('GET', 'my-booking', { params: { id, t } }),
  cancel: (id: number, t: string) => request<{ booking: ClientBooking }>('POST', 'cancel', { body: { id, t } }),
};

// ───── Администратор ─────

export interface ClientSummary {
  phone: string;
  name: string;
  total: number;
  completed: number;
  cancelled: number;
  lastMs: number | null;
  nextMs: number | null;
  spent: number;
}

export type ServiceInput = Omit<Service, 'id' | 'slug'>;

export const adminApi = {
  login: async (password: string) => {
    const res = await request<{ token: string; expiresMs: number }>('POST', 'admin-login', { body: { password } });
    setAdminToken(res.token, res.expiresMs);
    return res;
  },
  session: () => request<{ ok: true }>('GET', 'admin-session', { admin: true }),
  bookings: (from: string, to: string) =>
    request<{ bookings: Booking[]; blocks: TimeBlock[] }>('GET', 'admin-bookings', { admin: true, params: { from, to } }),
  createBooking: (body: {
    serviceIds: number[];
    date: string;
    time: string;
    name: string;
    phone: string;
    comment?: string;
    status?: BookingStatus;
  }) => request<{ booking: Booking }>('POST', 'admin-booking', { admin: true, body }),
  updateBooking: (
    id: number,
    body: Partial<{ status: BookingStatus; date: string; time: string; adminNote: string; clientName: string; clientPhone: string }>
  ) => request<{ booking: Booking }>('PATCH', 'admin-booking', { admin: true, params: { id }, body }),
  slots: (date: string, duration: number, exclude?: number) =>
    request<{ date: string; slots: string[] }>('GET', 'admin-slots', {
      admin: true,
      params: { date, duration, exclude },
    }),
  clients: () => request<{ clients: ClientSummary[] }>('GET', 'admin-clients', { admin: true }),
  services: () => request<{ services: Service[] }>('GET', 'admin-services', { admin: true }),
  createService: (body: ServiceInput) =>
    request<{ service: Service }>('POST', 'admin-service', { admin: true, body }),
  updateService: (id: number, body: ServiceInput) =>
    request<{ service: Service }>('PUT', 'admin-service', { admin: true, params: { id }, body }),
  deleteService: (id: number) => request<{ ok: true }>('DELETE', 'admin-service', { admin: true, params: { id } }),
  schedule: () =>
    request<{ settings: ScheduleSettings; overrides: DayOverride[]; blocks: TimeBlock[] }>('GET', 'admin-schedule', { admin: true }),
  saveSettings: (body: ScheduleSettings) =>
    request<{ settings: ScheduleSettings }>('PUT', 'admin-settings', { admin: true, body }),
  putOverride: (body: DayOverride) =>
    request<{ override: DayOverride }>('PUT', 'admin-override', { admin: true, body }),
  createBlock: (body: { date: string; start: string; end: string; note?: string }) =>
    request<{ block: TimeBlock }>('POST', 'admin-block', { admin: true, body }),
  deleteBlock: (id: number) => request<{ ok: true }>('DELETE', 'admin-block', { admin: true, params: { id } }),
  deleteOverride: (day: string) =>
    request<{ ok: true }>('DELETE', 'admin-override', { admin: true, params: { day } }),
};
