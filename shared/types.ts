export type BookingStatus = 'new' | 'confirmed' | 'completed' | 'cancelled';

export const BOOKING_STATUSES: BookingStatus[] = ['new', 'confirmed', 'completed', 'cancelled'];

export interface WeeklyDay {
  /** 0 = воскресенье ... 6 = суббота */
  day: number;
  open: boolean;
  start: string; // 'HH:MM'
  end: string; // 'HH:MM'
}

export interface ScheduleSettings {
  weekly: WeeklyDay[];
  slotStepMin: number;
  bufferMin: number;
  minNoticeMin: number;
  horizonDays: number;
  /** Клиент может сам отменить запись не позднее чем за столько минут до начала */
  cancelNoticeMin: number;
}

export interface DayOverride {
  day: string; // 'YYYY-MM-DD'
  closed: boolean;
  start: string | null;
  end: string | null;
  note: string | null;
}

export interface Service {
  id: number;
  slug: string | null;
  nameRu: string;
  nameKy: string;
  nameEn: string;
  descriptionRu: string;
  durationMin: number;
  /** null — цена не указана, уточняется у мастера */
  price: number | null;
  /** если указана — цена «от price до priceMax» */
  priceMax: number | null;
  image: string;
  sortOrder: number;
  active: boolean;
  /** Доплата: добавляется к основной услуге и не бронируется отдельно */
  isAddon: boolean;
}

export interface BookedService {
  id: number;
  name: string;
  durationMin: number;
  price: number | null;
  priceMax: number | null;
  isAddon?: boolean;
}

export interface Booking {
  id: number;
  clientName: string;
  clientPhone: string;
  comment: string | null;
  services: BookedService[];
  startMs: number;
  endMs: number;
  totalPrice: number | null;
  totalPriceMax: number | null;
  priceIncomplete: boolean;
  status: BookingStatus;
  adminNote: string | null;
  createdMs: number;
  source: 'online' | 'admin';
  /** Кто отменил запись: клиент сам или мастер в панели */
  cancelledBy: 'client' | 'admin' | null;
}

/** Запись глазами клиента (по секретной ссылке) */
export interface ClientBooking {
  id: number;
  clientName: string;
  services: BookedService[];
  startMs: number;
  endMs: number;
  totalPrice: number | null;
  totalPriceMax: number | null;
  priceIncomplete: boolean;
  status: BookingStatus;
  cancelledBy: 'client' | 'admin' | null;
  canCancel: boolean;
  /** До какого момента можно отменить самостоятельно */
  cancelDeadlineMs: number;
}

export interface TimeBlock {
  id: number;
  startMs: number;
  endMs: number;
  note: string | null;
}

/** past — прошедший день, off — выходной, full — всё занято, open — есть время, beyond — запись ещё не открыта */
export type DayStatus = 'past' | 'off' | 'full' | 'open' | 'beyond';

export interface BusyInterval {
  startMs: number;
  /** конец с учётом перерыва после процедуры */
  endMs: number;
}
