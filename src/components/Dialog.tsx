import { useEffect, useRef, type ReactNode } from 'react';

/** Native <dialog>: focus trap, Esc to close and aria-modal come for free. */
export function Dialog({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // React's autoFocus fires before the dialog is modal, so pick the preferred control explicitly.
      d.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);
  return <dialog ref={ref} className="sheet" aria-label={label} onClose={onClose}>{open && children}</dialog>;
}
