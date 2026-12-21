import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.ts';
import { createApp } from './app.ts';

const app = createApp(openDb());
const dist = fileURLToPath(new URL('../../client/dist', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*splat}', (_req, res) => res.sendFile('index.html', { root: dist }));
}
const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`API en http://localhost:${port}`));
