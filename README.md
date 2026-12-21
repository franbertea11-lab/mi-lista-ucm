# Mi lista del UCM

App personal para valorar las películas y series del Universo Cinematográfico de Marvel, y sumar otros títulos que quieras.

- Trae cargados 57 títulos del UCM: 39 películas y 18 series, desde *Iron Man* hasta *Avengers: Doomsday*.
- Valora cada título de 1 a 5 estrellas (con medias estrellas), márcalo como visto, anota cuándo lo viste y escribe una reseña.
- Agrega tus propias películas o series, y edítalas o bórralas cuando quieras.
- Filtra por tipo, fase o lo que te falta ver, y ordena por estreno, orden cronológico o tu nota.
- Mira tu ranking personal y tus estadísticas por tipo y por fase.

## Instalarla en el celular

La app está publicada en https://franbertea11-lab.github.io/mi-lista-ucm/ y se actualiza sola cada vez que se sube un cambio a `main`. Ábrela en el celular y:

- **Android (Chrome):** menú ⋮ → *Agregar a la pantalla principal* o *Instalar app*.
- **iPhone (Safari):** botón Compartir → *Agregar a inicio*.

Queda con su ícono y funciona sin conexión.

## Tus datos

Tus notas se guardan solo en el dispositivo donde usas la app; no se suben a ningún lado. Usa **Descargar copia** (al final de la página) de vez en cuando para tener una copia de seguridad, y **Importar copia** para recuperarlas o pasarlas a otro dispositivo. Si borras los datos del navegador sin tener una copia, se pierden.

## Para desarrollar

Requiere [Node.js](https://nodejs.org) 22.13 o más nuevo.

```bash
npm install
```

```bash
npm run dev
```

Para generar la versión publicable (queda en `client/dist`, lista para cualquier hosting estático):

```bash
npm run build
```

Para probar la capa de datos:

```bash
npm test
```
