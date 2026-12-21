import { useState } from 'react';
import { kindLabel, year, type Movie, type RatingInput } from '../api.ts';
import { Cover } from './Cover.tsx';
import { Modal, field, primaryBtn, quietBtn } from './Modal.tsx';
import { StarsInput } from './Stars.tsx';

type Props = {
  movie: Movie;
  onRate: (r: RatingInput) => Promise<void>;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onClose: () => void;
};

export function MovieDialog({ movie, onRate, onEdit, onDelete, onClose }: Props) {
  const [rating, setRating] = useState(movie.rating);
  const [watched, setWatched] = useState(movie.watched);
  const [watchedOn, setWatchedOn] = useState(movie.watchedOn ?? '');
  const [review, setReview] = useState(movie.review ?? '');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setError('');
    try { await fn(); onClose(); } catch (err) { setError((err as Error).message); }
  };
  const save = () => run(() => onRate({ rating, watched: watched || rating !== null, watchedOn: watchedOn || null, review: review || null }));

  const subtitle = `${kindLabel(movie)}, ${movie.phase ? `fase ${movie.phase}` : 'agregada por ti'}, ${year(movie)}`;

  return (
    <Modal title={movie.title} onClose={onClose}>
      <div className="grid gap-6 sm:grid-cols-[10rem_1fr]">
        <div className="hidden sm:block"><Cover movie={movie} /></div>
        <div className="grid content-start gap-4">
          <p className="-mt-4 text-muted">{subtitle}</p>
          <div>
            <StarsInput value={rating} onChange={(v) => { setRating(v); setWatched(true); }} />
            <p className="mt-1 text-sm text-muted">
              {rating ? `${rating} de 5` : 'Toca las estrellas para valorarla'}
              {rating && <button type="button" onClick={() => setRating(null)} className="ml-3 underline hover:text-paper">Quitar nota</button>}
            </p>
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-[var(--c-cyan)]" checked={watched || rating !== null}
              disabled={rating !== null} onChange={(e) => setWatched(e.target.checked)} />
            La vi
          </label>
          <label className="grid gap-1">Cuándo la viste
            <input type="date" className={field} value={watchedOn} onChange={(e) => setWatchedOn(e.target.value)} />
          </label>
          <label className="grid gap-1">Tu reseña
            <textarea className={`${field} min-h-24`} maxLength={2000} value={review}
              onChange={(e) => setReview(e.target.value)} placeholder="Qué te pareció, en pocas palabras" />
          </label>
          {error && <p role="alert" className="text-[var(--c-magenta)]">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button className={primaryBtn} onClick={save}>Guardar</button>
            <button className={quietBtn} onClick={onEdit}>{movie.source === 'mcu' ? 'Cambiar póster' : 'Editar datos'}</button>
            {movie.source === 'custom' && (confirmDelete
              ? <button className={`${quietBtn} border-[var(--c-magenta)] text-[var(--c-magenta)]`} onClick={() => run(onDelete)}>Sí, borrarla</button>
              : <button className={`${quietBtn} text-muted`} onClick={() => setConfirmDelete(true)}>Borrar de mi lista</button>)}
          </div>
        </div>
      </div>
    </Modal>
  );
}
