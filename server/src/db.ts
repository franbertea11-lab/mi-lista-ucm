import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { MCU_TITLES } from './seed.ts';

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

export function openDb(path = process.env.DB_PATH ?? 'data/marvel.db') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'movie' CHECK (kind IN ('movie','series')),
      release_date TEXT NOT NULL,
      phase INTEGER,
      chrono_order INTEGER,
      source TEXT NOT NULL CHECK (source IN ('mcu','custom')),
      poster_url TEXT,
      rating REAL CHECK (rating IS NULL OR (rating >= 0.5 AND rating <= 5)),
      watched INTEGER NOT NULL DEFAULT 0,
      watched_on TEXT,
      review TEXT,
      UNIQUE (title, source)
    )`);
  const cols = db.prepare('PRAGMA table_info(movies)').all() as { name: string }[];
  if (!cols.some((c) => c.name === 'kind')) {
    db.exec(`ALTER TABLE movies ADD COLUMN kind TEXT NOT NULL DEFAULT 'movie' CHECK (kind IN ('movie','series'))`);
  }
  // La lista de seed.ts manda: agrega lo nuevo y corrige datos sin tocar tus notas.
  const upsert = db.prepare(
    `INSERT INTO movies (title, kind, release_date, phase, chrono_order, source) VALUES (?, ?, ?, ?, ?, 'mcu')
     ON CONFLICT (title, source) DO UPDATE SET
       kind = excluded.kind, release_date = excluded.release_date,
       phase = excluded.phase, chrono_order = excluded.chrono_order`,
  );
  MCU_TITLES.forEach(([title, kind, date, phase], i) => upsert.run(title, kind, date, phase, i + 1));
  return db;
}

export const toMovie = (r: Record<string, unknown>): Movie => ({
  id: r.id as number,
  title: r.title as string,
  kind: r.kind as Movie['kind'],
  releaseDate: r.release_date as string,
  phase: r.phase as number | null,
  chronoOrder: r.chrono_order as number | null,
  source: r.source as Movie['source'],
  posterUrl: r.poster_url as string | null,
  rating: r.rating as number | null,
  watched: r.watched === 1,
  watchedOn: r.watched_on as string | null,
  review: r.review as string | null,
});
