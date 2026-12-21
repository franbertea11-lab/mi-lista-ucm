import { useState, type FormEvent } from 'react';
import type { Movie, MovieInput } from '../api.ts';
import { Modal, field, primaryBtn } from './Modal.tsx';

type Props = { movie?: Movie; onSave: (m: MovieInput) => Promise<void>; onClose: () => void };

export function MovieForm({ movie, onSave, onClose }: Props) {
  const posterOnly = movie?.source === 'mcu';
  const [kind, setKind] = useState<Movie['kind']>(movie?.kind ?? 'movie');
  const [title, setTitle] = useState(movie?.title ?? '');
  const [releaseDate, setReleaseDate] = useState(movie?.releaseDate ?? '');
  const [posterUrl, setPosterUrl] = useState(movie?.posterUrl ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try { await onSave({ title, kind, releaseDate, posterUrl: posterUrl.trim() || null }); onClose(); }
    catch (err) { setError((err as Error).message); setSaving(false); }
  };

  return (
    <Modal title={movie ? (posterOnly ? 'Cambiar póster' : 'Editar datos') : 'Agregar título'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4">
        {!posterOnly && <>
          <fieldset className="flex gap-5">
            <legend className="mb-1">Tipo</legend>
            {([['movie', 'Película'], ['series', 'Serie']] as const).map(([v, label]) => (
              <label key={v} className="flex items-center gap-2">
                <input type="radio" name="kind" className="size-4 accent-[var(--c-cyan)]" checked={kind === v} onChange={() => setKind(v)} />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="grid gap-1">Título
            <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} autoFocus />
          </label>
          <label className="grid gap-1">{kind === 'series' ? 'Fecha de estreno de la primera temporada' : 'Fecha de estreno'}
            <input className={field} type="date" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} required />
          </label>
        </>}
        <label className="grid gap-1">Enlace al póster <span className="text-sm text-muted">{posterOnly ? 'Si lo dejas vacío, se usa el póster original.' : 'Opcional. Si lo dejas vacío, se crea una portada con el título.'}</span>
          <input className={field} type="url" value={posterUrl} onChange={(e) => setPosterUrl(e.target.value)} placeholder="https://…" />
        </label>
        {error && <p role="alert" className="text-[var(--c-magenta)]">{error}</p>}
        <button className={`${primaryBtn} justify-self-start`} disabled={saving}>
          {movie ? 'Guardar cambios' : 'Agregar título'}
        </button>
      </form>
    </Modal>
  );
}
