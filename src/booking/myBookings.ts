// Записи клиента, сохранённые в его браузере, — чтобы он мог найти и отменить их без звонка.
const KEY = 'elit_lash_my_bookings_v1';

export interface SavedBooking {
  id: number;
  t: string;
  startMs: number;
}

export function cancelHref(id: number, t: string): string {
  return `/booking/cancel?id=${id}&t=${encodeURIComponent(t)}`;
}

export function loadMyBookings(): SavedBooking[] {
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) || '[]') as SavedBooking[];
    return Array.isArray(list) ? list.filter((b) => b && b.id && b.t) : [];
  } catch {
    return [];
  }
}

export function saveMyBooking(b: SavedBooking): void {
  try {
    const list = loadMyBookings().filter((x) => x.id !== b.id);
    // старые записи (прошло больше 30 дней) не храним
    const fresh = [...list, b].filter((x) => x.startMs > Date.now() - 30 * 86_400_000);
    window.localStorage.setItem(KEY, JSON.stringify(fresh.slice(-20)));
  } catch {
    // хранилище недоступно — останется ссылка на экране подтверждения
  }
}

/** Ближайшие будущие записи из этого браузера */
export function upcomingMyBookings(): SavedBooking[] {
  return loadMyBookings()
    .filter((b) => b.startMs > Date.now())
    .sort((a, b) => a.startMs - b.startMs);
}

/** Убрать запись из сохранённых (после отмены или завершения) */
export function forgetMyBooking(id: number): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(loadMyBookings().filter((x) => x.id !== id)));
  } catch {
    // ничего страшного
  }
}
