import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from './db.ts';
import { createApp } from './app.ts';

async function withServer(fn: (url: string) => Promise<void>) {
  const server = createApp(openDb(':memory:')).listen(0);
  const { port } = server.address() as { port: number };
  try { await fn(`http://localhost:${port}/api`); } finally { server.close(); }
}
const json = (method: string, body: unknown) => ({
  method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
});

test('trae las películas y series del UCM cargadas', () => withServer(async (url) => {
  const movies = await (await fetch(`${url}/movies`)).json();
  assert.equal(movies.length, 57);
  assert.equal(movies.filter((m: { kind: string }) => m.kind === 'series').length, 18);
  assert.equal(movies[0].title, 'Iron Man');
}));

test('valora, agrega, rechaza duplicados y protege las del UCM', () => withServer(async (url) => {
  let r = await fetch(`${url}/movies/1/rating`, json('PUT', { rating: 4.5, watched: false, watchedOn: null, review: ' Clásica ' }));
  const rated = await r.json();
  assert.equal(rated.rating, 4.5);
  assert.equal(rated.watched, true);
  assert.equal(rated.review, 'Clásica');

  r = await fetch(`${url}/movies/1/rating`, json('PUT', { rating: 6, watched: true, watchedOn: null, review: null }));
  assert.equal(r.status, 400);

  r = await fetch(`${url}/movies`, json('POST', { title: 'Logan', kind: 'movie', releaseDate: '2017-03-03' }));
  assert.equal(r.status, 201);
  const logan = await r.json();
  assert.equal(logan.source, 'custom');

  r = await fetch(`${url}/movies`, json('POST', { title: 'logan', kind: 'movie', releaseDate: '2017-03-03' }));
  assert.equal(r.status, 409);

  assert.equal((await fetch(`${url}/movies/1`, { method: 'DELETE' })).status, 403);
  assert.equal((await fetch(`${url}/movies/${logan.id}`, { method: 'DELETE' })).status, 204);
}));
