import { useEffect, useRef, type ReactNode } from 'react';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(40rem,calc(100%-2rem))] rounded-xl border border-line bg-panel p-0 text-paper">
      <div className="max-h-[90dvh] overflow-y-auto p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold leading-tight">{title}</h2>
          <button onClick={() => ref.current?.close()} aria-label="Cerrar"
            className="-mr-2 -mt-1 rounded-md px-2 text-2xl leading-none text-muted hover:text-paper">×</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export const field = 'w-full rounded-md border border-line bg-ink px-3 py-2 text-paper placeholder:text-muted/60';
export const primaryBtn = 'rounded-md bg-[var(--c-cyan)] px-4 py-2 font-bold text-ink hover:brightness-110 disabled:opacity-50';
export const quietBtn = 'rounded-md border border-line px-4 py-2 text-paper hover:bg-ink';
