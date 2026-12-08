import { useEffect, useState, type MouseEvent } from 'react';

export function navigate(path: string): void {
  if (`${window.location.pathname}${window.location.search}` === path) return;
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0 });
}

export function usePathname(): string {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return path;
}

/** Ссылка на страницу записи; клик открывает её без перезагрузки */
export function bookingHref(serviceSlug?: string): string {
  return serviceSlug ? `/booking?service=${encodeURIComponent(serviceSlug)}` : '/booking';
}

export function onInternalLinkClick(event: MouseEvent<HTMLAnchorElement>, href: string): void {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  navigate(href);
}
