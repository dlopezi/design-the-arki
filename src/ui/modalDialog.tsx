import { useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

type Props = {
  className: string;
  labelledBy: string;
  onClose: () => void;
  /** Keep keys typed inside (e.g. a text box) from reaching global game shortcuts. */
  trapKeys?: boolean;
  children: ReactNode;
};

const supportsClosedBy = typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

const isOutside = (e: ReactPointerEvent<HTMLDialogElement>, el: HTMLDialogElement) => {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};

/**
 * Native modal `<dialog>`: top-layer rendering, inert background, focus trap, focus return and Esc dismissal.
 * Uses `closedby="any"` for light-dismiss with a coordinate fallback where `closedBy` is not supported yet.
 */
export function ModalDialog({ className, labelledBy, onClose, trapKeys = false, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={labelledBy}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={onClose}
      onKeyDown={trapKeys ? e => { if (e.key !== 'Escape') e.stopPropagation(); } : undefined}
      onPointerDown={supportsClosedBy ? undefined : e => { if (e.target === e.currentTarget && ref.current) pressedOutside.current = isOutside(e, ref.current); else pressedOutside.current = false; }}
      onPointerUp={supportsClosedBy ? undefined : e => { if (pressedOutside.current && e.target === e.currentTarget && ref.current && isOutside(e, ref.current)) ref.current.close(); pressedOutside.current = false; }}
    >
      {children}
    </dialog>
  );
}
