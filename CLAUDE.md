# Mi lista del UCM

App personal (un solo usuario) para valorar películas y series del UCM con 1–5 estrellas (medias estrellas) y agregar títulos propios. Las series son una sola ficha, con la fecha de su primera temporada.

- `server/`: Express 5 + `node:sqlite` (Node ≥ 22.13), validación con zod. Datos iniciales en `src/seed.ts`. Los títulos del UCM no se borran y solo se les cambia el póster.
- `client/`: React 19 + Vite + Tailwind 4. Vite redirige `/api` al puerto 3001.
- `npm run dev` arranca ambos; `npm test -w server` prueba la API; `npm run build && npm start` sirve todo en un puerto.
- Textos de la interfaz en español.
