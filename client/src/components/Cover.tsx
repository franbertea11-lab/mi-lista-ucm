import { useState, type CSSProperties } from 'react';
import { movieColor, year, type Movie } from '../api.ts';

export function Cover({ movie, className = '' }: { movie: Movie; className?: string }) {
  const [broken, setBroken] = useState(false);
  const style = { '--tone': movieColor(movie) } as CSSProperties;
  if (movie.posterUrl && !broken) {
    return (
      <img src={movie.posterUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)}
        className={`aspect-[2/3] w-full rounded-md object-cover ${className}`} />
    );
  }
  return (
    <div style={style} aria-hidden="true"
      className={`cover flex aspect-[2/3] w-full flex-col justify-between rounded-md p-3 ${className}`}>
      <span className="flex justify-between font-display text-sm font-bold text-paper/80">
        {year(movie)}{movie.kind === 'series' && <span className="rounded-sm bg-paper px-1.5 text-ink">Serie</span>}
      </span>
      <span className="cover-title text-[clamp(1.25rem,2.4vw,1.75rem)] text-paper">{movie.title}</span>
    </div>
  );
}
