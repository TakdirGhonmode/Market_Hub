import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useUiStore, type ToastVariant } from '@/store/uiStore';
import { EASE_PREMIUM } from '@/components/animations/motion';
import { cn } from '@/utils/cn';

const variantConfig: Record<
  ToastVariant,
  { icon: typeof CheckCircle2; accent: string; iconColor: string }
> = {
  success: { icon: CheckCircle2, accent: 'border-l-success-600', iconColor: 'text-success-600' },
  error: { icon: AlertCircle, accent: 'border-l-danger-600', iconColor: 'text-danger-600' },
  warning: { icon: AlertTriangle, accent: 'border-l-warning-600', iconColor: 'text-warning-600' },
  info: { icon: Info, accent: 'border-l-navy-700', iconColor: 'text-navy-700' },
};

export function Toaster() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-[80] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const cfg = variantConfig[toast.variant];
          const Icon = cfg.icon;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 48, scale: 0.95 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-xl border border-border border-l-4 bg-surface px-4 py-3.5 shadow-lg',
                cfg.accent,
              )}
            >
              <Icon className={cn('mt-0.5 h-4.5 w-4.5 shrink-0', cfg.iconColor)} />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-sm font-semibold text-navy-900">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs leading-relaxed text-ink-muted">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="cursor-pointer rounded-md p-1 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-navy-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
