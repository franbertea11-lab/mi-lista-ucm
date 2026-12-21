import { useId, type KeyboardEvent, type MouseEvent } from 'react';

const STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z';

function Star({ fill, size }: { fill: number; size: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <clipPath id={id}><rect width={24 * fill} height="24" /></clipPath>
      </defs>
      <path d={STAR} fill="none" stroke="var(--color-line)" strokeWidth="1.6" />
      <path d={STAR} fill="var(--color-star)" clipPath={`url(#${id})`} />
    </svg>
  );
}

const fills = (value: number | null) =>
  [1, 2, 3, 4, 5].map((n) => Math.max(0, Math.min(1, (value ?? 0) - (n - 1))));

export function StarsView({ value, size = 16 }: { value: number | null; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={value ? `${value} de 5 estrellas` : 'Sin nota'}>
      {fills(value).map((f, i) => <Star key={i} fill={f} size={size} />)}
    </span>
  );
}

export function StarsInput({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  const clamp = (v: number) => Math.min(5, Math.max(0.5, v));
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    onChange(clamp(Math.ceil(((e.clientX - box.left) / box.width) * 10) / 2));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key];
    if (step) { e.preventDefault(); onChange(clamp((value ?? 0) + step)); }
    if (e.key === 'Home') onChange(0.5);
    if (e.key === 'End') onChange(5);
  };
  return (
    <div
      role="slider" tabIndex={0} aria-label="Tu nota"
      aria-valuemin={0.5} aria-valuemax={5} aria-valuenow={value ?? undefined}
      aria-valuetext={value ? `${value} de 5 estrellas` : 'Sin nota'}
      onClick={onClick} onKeyDown={onKey}
      className="inline-flex cursor-pointer gap-1"
    >
      {fills(value).map((f, i) => <Star key={i} fill={f} size={40} />)}
    </div>
  );
}
