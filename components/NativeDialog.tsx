import React, { useEffect, useRef, useCallback } from 'react';
import { X } from '@phosphor-icons/react';

interface NativeDialogProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  className?: string;
  showCloseButton?: boolean;
  children: React.ReactNode;
}

let cachedSupportsDisplayTransition: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
  if (typeof window === 'undefined' || !window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

/**
 * Accessible modal built on native `<dialog closedby="any">` + `showModal()`,
 * with light-dismiss fallback (Safari) and animated top-layer exit fallback per Modern Web Guidance.
 */
export const NativeDialog: React.FC<NativeDialogProps> = ({
  open,
  onClose,
  ariaLabel,
  className = 'w-full max-w-xl',
  showCloseButton = true,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const animatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const anims = dialog.getAnimations({ subtree: true });
      if (anims.length > 0) {
        await Promise.race([
          Promise.allSettled(anims.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 300)),
        ]);
      }
      dialog.removeAttribute('data-closing');
    }
    if (dialog.open) dialog.close();
    onClose();
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without native `closedby="any"` + animated cancel handler
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      animatedClose();
    };

    const handleClose = () => {
      onClose();
    };

    const handleBackdropClick = (event: MouseEvent) => {
      if ('closedBy' in HTMLDialogElement.prototype) return;
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        animatedClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [animatedClose, onClose]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-label={ariaLabel}
      className={`arch-dialog ${className}`}
    >
      <div className="relative">
        {showCloseButton && (
          <button
            type="button"
            onClick={() => animatedClose()}
            aria-label="关闭弹窗"
            className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] text-[var(--gray-8)] hover:text-[var(--gray-12)] hover:border-[var(--gray-6)] transition-colors cursor-pointer"
          >
            <X size={15} weight="bold" aria-hidden="true" />
          </button>
        )}
        {children}
      </div>
    </dialog>
  );
};
