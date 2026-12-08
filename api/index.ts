// Единая серверная функция Vercel для системы онлайн-записи.
// Маршрут выбирается параметром ?r=..., логика — в /server/app.ts.
import { handle } from '../server/app.js';

export default {
  fetch(request: Request): Promise<Response> {
    return handle(request);
  },
};
