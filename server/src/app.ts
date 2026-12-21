import express, { type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import type { DatabaseSync } from 'node:sqlite';
import { toMovie } from './db.ts';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Usa el formato AAAA-MM-DD');
const optionalUrl = z.url('El póster debe ser un enlace válido').nullish().or(z.literal('').transform(() => null));

const movieInput = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(200),
  kind: z.enum(['movie', 'series'], 'Elige si es película o serie'),
  releaseDate: date,
  posterUrl: optionalUrl,
});
const ratingInput = z.object({
  rating: z.number().min(0.5, "Mínimo media estrella").max(5, "Máximo 5 estrellas").multipleOf(0.5).nullable(),
  watched: z.boolean(),
  watchedOn: date.nullable(),
  review: z.string().max(2000).nullable(),
});

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function createApp(db: DatabaseSync) {
  const app = express();
  app.use(express.json());

  const find = (id: string) => {
    const row = db.prepare('SELECT * FROM movies WHERE id = ?').get(Number(id));
    if (!row) throw new HttpError(404, 'No existe ese título');
    return toMovie(row);
  };

  app.get('/api/movies', (_req, res) => {
    res.json(db.prepare('SELECT * FROM movies ORDER BY release_date').all().map(toMovie));
  });

  app.get('/api/movies/:id', (req, res) => { res.json(find(req.params.id)); });

  app.post('/api/movies', (req, res) => {
    const m = movieInput.parse(req.body);
    const dupe = db.prepare('SELECT 1 FROM movies WHERE lower(title) = lower(?)').get(m.title);
    if (dupe) throw new HttpError(409, `«${m.title}» ya está en tu lista`);
    const { lastInsertRowid } = db
      .prepare(`INSERT INTO movies (title, kind, release_date, poster_url, source) VALUES (?, ?, ?, ?, 'custom')`)
      .run(m.title, m.kind, m.releaseDate, m.posterUrl ?? null);
    res.status(201).json(find(String(lastInsertRowid)));
  });

  app.patch('/api/movies/:id', (req, res) => {
    const movie = find(req.params.id);
    // En los títulos del UCM solo se puede cambiar el póster.
    const schema = movie.source === 'mcu' ? movieInput.pick({ posterUrl: true }) : movieInput.partial();
    const m = schema.parse(req.body) as Partial<z.infer<typeof movieInput>>;
    db.prepare(
      `UPDATE movies SET title = ?, kind = ?, release_date = ?, poster_url = ? WHERE id = ?`,
    ).run(
      m.title ?? movie.title,
      m.kind ?? movie.kind,
      m.releaseDate ?? movie.releaseDate,
      m.posterUrl === undefined ? movie.posterUrl : m.posterUrl,
      movie.id,
    );
    res.json(find(req.params.id));
  });

  app.put('/api/movies/:id/rating', (req, res) => {
    const movie = find(req.params.id);
    const r = ratingInput.parse(req.body);
    db.prepare(`UPDATE movies SET rating = ?, watched = ?, watched_on = ?, review = ? WHERE id = ?`).run(
      r.rating,
      r.watched || r.rating !== null ? 1 : 0,
      r.watchedOn,
      r.review?.trim() || null,
      movie.id,
    );
    res.json(find(req.params.id));
  });

  app.delete('/api/movies/:id', (req, res) => {
    const movie = find(req.params.id);
    if (movie.source === 'mcu') throw new HttpError(403, 'Los títulos del UCM no se pueden borrar');
    db.prepare('DELETE FROM movies WHERE id = ?').run(movie.id);
    res.status(204).end();
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues[0]?.message ?? 'Datos no válidos' });
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Error inesperado en el servidor' });
  });

  return app;
}
