# Mi lista del UCM

App personal para valorar las películas y series del Universo Cinematográfico de Marvel, y sumar otros títulos que quieras.

- Trae cargados 57 títulos del UCM: 39 películas y 18 series, desde *Iron Man* hasta *Avengers: Doomsday*.
- Valora cada título de 1 a 5 estrellas (con medias estrellas), márcalo como visto, anota cuándo lo viste y escribe una reseña.
- Agrega tus propias películas o series, y edítalas o bórralas cuando quieras.
- Filtra por tipo, fase o lo que te falta ver, y ordena por estreno, orden cronológico o tu nota.
- Mira tu ranking personal y tus estadísticas por tipo y por fase.

## Requisitos

[Node.js](https://nodejs.org) 22.13 o más nuevo.

## Instalar

```bash
git clone https://github.com/franbertea11-lab/mi-lista-ucm
```

```bash
cd mi-lista-ucm
```

```bash
npm install
```

## Usar

```bash
npm run dev
```

Abre en el navegador la dirección que aparece en la terminal (normalmente http://localhost:5173).

Para usarla sin el modo de desarrollo, prepárala una vez y luego arráncala; queda en http://localhost:3001:

```bash
npm run build
```

```bash
npm start
```

## Tus datos

Tus notas se guardan en `server/data/marvel.db`, solo en tu computadora: ese archivo no se sube a GitHub. Para hacer una copia de seguridad, copia ese archivo con la app cerrada.

Cuando se actualiza la lista de títulos del UCM, la app la aplica sola al arrancar, sin tocar tus notas.

## Pruebas

```bash
npm test -w server
```
