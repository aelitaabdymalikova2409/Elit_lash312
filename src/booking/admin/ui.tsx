import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, X } from 'lucide-react';
import type { BookingStatus } from '../../../shared/types';

export const STATUS_LABEL: Record<BookingStatus, string> = {
  new: 'Новая',
  confirmed: 'Подтверждена',
  completed: 'Завершена',
  cancelled: 'Отменена',
};

const STATUS_STYLE: Record<BookingStatus, string> = {
  new: 'bg-[#F3E6D2] text-[#7A5524] border-[#E2C79E]',
  confirmed: 'bg-[#E4EEE4] text-[#2F5A36] border-[#BFD6C1]',
  completed: 'bg-powder text-taupe border-gold/20',
  cancelled: 'bg-[#F6E3DD] text-[#7A2E1F] border-[#E8C3B8]',
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-espresso text-porcelain hover:bg-gold-deep',
  secondary: 'bg-porcelain border border-gold/30 text-espresso hover:border-gold hover:bg-ivory',
  ghost: 'text-taupe hover:text-espresso hover:bg-powder/70',
  danger: 'bg-porcelain border border-[#E8C3B8] text-[#7A2E1F] hover:bg-[#F6E3DD]',
};

export function Btn({
  variant = 'secondary',
  loading,
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || loading}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 whitespace-nowrap ${VARIANT[variant]} ${className}`}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export const inputCls =
  'w-full min-h-[42px] px-3 py-2 rounded-xl bg-porcelain border border-gold/25 text-sm text-espresso placeholder:text-taupe/60 focus:outline-none focus:border-espresso focus:ring-2 focus:ring-gold/20';

export function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block space-y-1 ${className}`}>
      <span className="text-xs font-medium text-taupe">{label}</span>
      {children}
    </label>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-espresso/40 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-ivory rounded-t-3xl sm:rounded-3xl border border-gold/25 p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="font-display text-2xl font-semibold">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-powder"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ErrorLine({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="px-3.5 py-2.5 rounded-xl bg-[#F6E3DD] text-sm text-[#7A2E1F]">
      {message}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bg-porcelain border border-gold/20 rounded-2xl ${className}`}>{children}</div>;
}
