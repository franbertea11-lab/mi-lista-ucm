# Mi lista del UCM

App personal (un solo usuario) para valorar películas y series del UCM con 1–5 estrellas (medias estrellas) y agregar títulos propios. Las series son una sola ficha, con la fecha de su primera temporada.

- Sin servidor: app instalable (PWA) en `client/`, con React 19 + Vite + Tailwind 4 y `vite-plugin-pwa`.
- Los datos viven en `localStorage` del dispositivo (`src/api.ts`): se guardan tus notas por título del UCM y tus títulos propios completos. La lista del UCM sale siempre de `src/seed.ts`.
- Los títulos del UCM no se borran y solo se les cambia el póster. Hay exportar/importar como copia de seguridad.
- `npm run dev` arranca; `npm test` prueba la capa de datos; `npm run build` genera `client/dist` (rutas relativas, sirve en cualquier hosting estático).
- Textos de la interfaz en español.
