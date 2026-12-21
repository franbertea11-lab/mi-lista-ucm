import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
} as Storage;
const { api } = await import('./api.ts');
beforeEach(() => store.clear());

test('trae las películas y series del UCM cargadas', async () => {
  const list = await api.list();
  assert.equal(list.length, 57);
  assert.equal(list.filter((m) => m.kind === 'series').length, 18);
  assert.equal(list[0].title, 'Iron Man');
});

test('valora, agrega, rechaza duplicados y protege los del UCM', async () => {
  const ironMan = (await api.list()).find((m) => m.title === 'Iron Man')!;
  const rated = await api.rate(ironMan.id, { rating: 4.5, watched: false, watchedOn: null, review: ' Clásica ' });
  assert.equal(rated.rating, 4.5);
  assert.equal(rated.watched, true);
  assert.equal(rated.review, 'Clásica');
  await assert.rejects(api.rate(ironMan.id, { rating: 6, watched: true, watchedOn: null, review: null }));

  const logan = await api.create({ title: 'Logan', kind: 'movie', releaseDate: '2017-03-03', posterUrl: null });
  assert.equal(logan.source, 'custom');
  await assert.rejects(api.create({ title: 'logan', kind: 'movie', releaseDate: '2017-03-03', posterUrl: null }), /ya está/);
  await assert.rejects(api.remove(ironMan.id), /no se pueden borrar/);
  await api.remove(logan.id);
  assert.equal((await api.list()).length, 57);
});

test('exporta e importa tus notas', async () => {
  const thor = (await api.list()).find((m) => m.title === 'Thor')!;
  await api.rate(thor.id, { rating: 3, watched: true, watchedOn: '2026-12-01', review: null });
  await api.create({ title: 'Logan', kind: 'movie', releaseDate: '2017-03-03', posterUrl: null });
  const backup = api.exportData();
  store.clear();
  assert.equal((await api.list()).find((m) => m.title === 'Thor')!.rating, null);
  const restored = await api.importData(backup);
  assert.equal(restored.find((m) => m.title === 'Thor')!.rating, 3);
  assert.ok(restored.some((m) => m.title === 'Logan'));
  await assert.rejects(api.importData('{"hola": 1}'), /copia de seguridad/);
});
