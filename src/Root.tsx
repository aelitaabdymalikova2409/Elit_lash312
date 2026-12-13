import { lazy, Suspense } from 'react';
import App from './App.tsx';
import { usePathname } from './booking/router';

const BookingPage = lazy(() => import('./booking/BookingPage'));
const CancelPage = lazy(() => import('./booking/CancelPage'));
const AdminPanel = lazy(() => import('./booking/admin/AdminPanel').then((m) => ({ default: m.AdminPanel })));

function PageFallback() {
  return <div className="min-h-screen bg-[#FAF6F1]" />;
}

export default function Root() {
  const path = usePathname().replace(/\/+$/, '') || '/';
  if (path === '/booking') {
    return (
      <Suspense fallback={<PageFallback />}>
        <BookingPage />
      </Suspense>
    );
  }
  if (path === '/booking/cancel') {
    return (
      <Suspense fallback={<PageFallback />}>
        <CancelPage />
      </Suspense>
    );
  }
  if (path === '/admin') {
    return (
      <Suspense fallback={<PageFallback />}>
        <AdminPanel />
      </Suspense>
    );
  }
  return <App />;
}
