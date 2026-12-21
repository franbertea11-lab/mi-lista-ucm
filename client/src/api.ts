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

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'No se pudo conectar con el servidor');
  return data as T;
}

export const api = {
  list: () => request<Movie[]>('/movies'),
  create: (m: MovieInput) => request<Movie>('/movies', 'POST', m),
  update: (id: number, m: Partial<MovieInput>) => request<Movie>(`/movies/${id}`, 'PATCH', m),
  rate: (id: number, r: RatingInput) => request<Movie>(`/movies/${id}/rating`, 'PUT', r),
  remove: (id: number) => request<void>(`/movies/${id}`, 'DELETE'),
};

export const PHASE_COLORS: Record<number, string> = {
  1: 'var(--c-cyan)', 2: 'var(--c-magenta)', 3: 'var(--c-yellow)',
  4: 'var(--c-green)', 5: 'var(--c-violet)', 6: 'var(--c-orange)',
};
export const movieColor = (m: Movie) => (m.phase ? PHASE_COLORS[m.phase] : 'var(--c-muted)');
export const kindLabel = (m: Movie) => (m.kind === 'series' ? 'Serie' : 'Película');
export const year = (m: Movie) => m.releaseDate.slice(0, 4);
