import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { MCU_FILMS } from './seed.ts';

export type Movie = {
  id: number;
  title: string;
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
  const insert = db.prepare(
    `INSERT OR IGNORE INTO movies (title, release_date, phase, chrono_order, source) VALUES (?, ?, ?, ?, 'mcu')`,
  );
  for (const [title, date, phase, chrono] of MCU_FILMS) insert.run(title, date, phase, chrono);
  return db;
}

export const toMovie = (r: Record<string, unknown>): Movie => ({
  id: r.id as number,
  title: r.title as string,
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
