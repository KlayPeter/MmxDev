import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from '@phosphor-icons/react';
import { useToast, triggerActionToast } from '../context/ToastContext';

/**
 * Architectural floating Toast stack positioned cleanly right above the bottom Dock.
 * Supports action links and 5-second Undo callbacks with subtle countdown progress bar.
 */
export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useToast();
  const reduced = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-[76px] left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 w-[min(92vw,420px)]"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative w-full overflow-hidden rounded-xl dock-glass px-3.5 py-2.5 flex items-center justify-between gap-3 text-[12.5px] text-[var(--gray-12)]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full shrink-0 ${
                  toast.tone === 'success'
                    ? 'bg-emerald-500'
                    : 'bg-[var(--signal)]'
                }`}
              />
              <span className="truncate font-medium">{toast.text}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() =>
                    triggerActionToast(toast.onAction, () => dismissToast(toast.id))
                  }
                  className="px-2.5 py-1 rounded-md bg-[var(--signal-soft)] border border-[var(--signal-border)] text-[var(--signal)] font-mono text-[11px] font-medium hover:bg-[var(--signal)] hover:text-white transition-colors cursor-pointer"
                >
                  {toast.actionLabel}
                </button>
              )}
              <button
                type="button"
                aria-label="关闭提示"
                onClick={() => dismissToast(toast.id)}
                className="p-1 rounded-md text-[var(--gray-7)] hover:text-[var(--gray-12)] transition-colors cursor-pointer"
              >
                <X size={13} weight="bold" aria-hidden="true" />
              </button>
            </div>

            {/* Subtle bottom countdown progress bar */}
            {!reduced && toast.durationMs && (
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: toast.durationMs / 1000, ease: 'linear' }}
                style={{ transformOrigin: 'left' }}
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--signal)]/55"
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
