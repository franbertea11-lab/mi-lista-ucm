import { MCU_TITLES } from './seed.ts';
import { POSTERS } from './posters.ts';

export type Movie = {
  id: number;
  title: string;
  kind: 'movie' | 'series';
  releaseDate: string;
  phase: number | null;
  chronoOrder: number | null;
  source: 'mcu' | 'custom';
  posterUrl: string | null;
  rating: number | null;
  watched: boolean;
  watchedOn: string | null;
  review: string | null;
};
export type RatingInput = Pick<Movie, 'rating' | 'watched' | 'watchedOn' | 'review'>;
export type MovieInput = { title: string; kind: Movie['kind']; releaseDate: string; posterUrl: string | null };

// Lo que se guarda en el dispositivo: tus datos sobre cada título del UCM (por título)
// y tus títulos propios completos. La lista del UCM sale siempre de seed.ts.
type Personal = Pick<Movie, 'rating' | 'watched' | 'watchedOn' | 'review' | 'posterUrl'>;
type Saved = { version: 1; mcu: Record<string, Personal>; custom: Movie[] };

const KEY = 'mi-lista-ucm';
const CUSTOM_ID_START = 10_000;
const empty = (): Saved => ({ version: 1, mcu: {}, custom: [] });

const read = (): Saved => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  } catch {
    return empty();
  }
};
const write = (s: Saved) => localStorage.setItem(KEY, JSON.stringify(s));

const blank: Personal = { rating: null, watched: false, watchedOn: null, review: null, posterUrl: null };
const mcuMovies = (s: Saved): Movie[] =>
  MCU_TITLES.map(([title, kind, releaseDate, phase], i) => ({
    id: i + 1, title, kind, releaseDate, phase, chronoOrder: i + 1, source: 'mcu',
    ...blank, posterUrl: POSTERS[title] ?? null, ...withoutEmptyPoster(s.mcu[title]),
  }));
// Si no cambiaste el póster de un título del UCM, se usa el original.
const withoutEmptyPoster = (p?: Personal): Partial<Personal> | undefined => {
  if (!p || p.posterUrl) return p;
  const { posterUrl: _, ...rest } = p;
  return rest;
};
const all = (s: Saved) =>
  [...mcuMovies(s), ...s.custom].sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));

class ValidationError extends Error {}
const fail = (msg: string): never => { throw new ValidationError(msg); };

const isDate = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
function checkInput(m: Partial<MovieInput>) {
  if (m.title !== undefined && !m.title.trim()) fail('El título es obligatorio');
  if (m.title !== undefined && m.title.length > 200) fail('El título es demasiado largo');
  if (m.releaseDate !== undefined && !isDate(m.releaseDate)) fail('Elige una fecha de estreno');
  if (m.kind !== undefined && m.kind !== 'movie' && m.kind !== 'series') fail('Elige si es película o serie');
  if (m.posterUrl) {
    try { new URL(m.posterUrl); } catch { fail('El póster debe ser un enlace válido'); }
  }
}
function checkRating(r: RatingInput) {
  if (r.rating !== null && (r.rating < 0.5 || r.rating > 5 || (r.rating * 2) % 1 !== 0)) {
    fail('La nota va de media estrella a 5 estrellas');
  }
  if (r.watchedOn !== null && !isDate(r.watchedOn)) fail('La fecha en que la viste no es válida');
  if (r.review && r.review.length > 2000) fail('La reseña puede tener hasta 2000 caracteres');
}

function find(s: Saved, id: number) {
  return all(s).find((m) => m.id === id) ?? fail('No existe ese título');
}
function setPersonal(s: Saved, movie: Movie, patch: Partial<Personal>) {
  if (movie.source === 'mcu') {
    s.mcu[movie.title] = { ...blank, ...s.mcu[movie.title], ...patch };
  } else {
    s.custom = s.custom.map((m) => (m.id === movie.id ? { ...m, ...patch } : m));
  }
}

export const api = {
  async list() { return all(read()); },

  async create(input: MovieInput) {
    checkInput(input);
    const s = read();
    const title = input.title.trim();
    if (all(s).some((m) => m.title.toLowerCase() === title.toLowerCase())) fail(`«${title}» ya está en tu lista`);
    const id = Math.max(CUSTOM_ID_START, ...s.custom.map((m) => m.id)) + 1;
    const movie: Movie = {
      id, title, kind: input.kind, releaseDate: input.releaseDate, phase: null, chronoOrder: null,
      source: 'custom', ...blank, posterUrl: input.posterUrl || null,
    };
    s.custom.push(movie);
    write(s);
    return movie;
  },

  async update(id: number, input: Partial<MovieInput>) {
    checkInput(input);
    const s = read();
    const movie = find(s, id);
    if (input.posterUrl !== undefined) setPersonal(s, movie, { posterUrl: input.posterUrl || null });
    // En los títulos del UCM solo se puede cambiar el póster.
    if (movie.source === 'custom') {
      const { title, kind, releaseDate } = input;
      s.custom = s.custom.map((m) => (m.id === id
        ? { ...m, ...(title && { title: title.trim() }), ...(kind && { kind }), ...(releaseDate && { releaseDate }) }
        : m));
    }
    write(s);
    return find(s, id);
  },

  async rate(id: number, r: RatingInput) {
    checkRating(r);
    const s = read();
    setPersonal(s, find(s, id), {
      rating: r.rating,
      watched: r.watched || r.rating !== null,
      watchedOn: r.watchedOn,
      review: r.review?.trim() || null,
    });
    write(s);
    return find(s, id);
  },

  async remove(id: number) {
    const s = read();
    if (find(s, id).source === 'mcu') fail('Los títulos del UCM no se pueden borrar');
    s.custom = s.custom.filter((m) => m.id !== id);
    write(s);
  },

  /** Copia de seguridad: el mismo formato que se guarda en el dispositivo. */
  exportData: () => JSON.stringify({ ...read(), exportedAt: new Date().toISOString() }, null, 2),

  async importData(text: string) {
    let data: Partial<Saved>;
    try { data = JSON.parse(text); } catch { return fail('El archivo no es una copia de seguridad de esta app'); }
    if (data.version !== 1 || typeof data.mcu !== 'object' || !Array.isArray(data.custom)) {
      fail('El archivo no es una copia de seguridad de esta app');
    }
    write({ version: 1, mcu: data.mcu!, custom: data.custom! });
    return all(read());
  },
};

export const PHASE_COLORS: Record<number, string> = {
  1: 'var(--c-cyan)', 2: 'var(--c-magenta)', 3: 'var(--c-yellow)',
  4: 'var(--c-green)', 5: 'var(--c-violet)', 6: 'var(--c-orange)',
};
export const movieColor = (m: Movie) => (m.phase ? PHASE_COLORS[m.phase] : 'var(--c-muted)');
export const kindLabel = (m: Movie) => (m.kind === 'series' ? 'Serie' : 'Película');
export const year = (m: Movie) => m.releaseDate.slice(0, 4);
