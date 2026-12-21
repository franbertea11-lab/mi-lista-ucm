import { useEffect, useMemo, useState } from 'react';
import { api, kindLabel, movieColor, year, type Movie } from './api.ts';
import { Cover } from './components/Cover.tsx';
import { MovieDialog } from './components/MovieDialog.tsx';
import { MovieForm } from './components/MovieForm.tsx';
import { primaryBtn } from './components/Modal.tsx';
import { StarsView } from './components/Stars.tsx';

type View = 'catalogo' | 'ranking' | 'estadisticas';
type Group = 'todas' | 'mias' | number;
type Status = 'todas' | 'vistas' | 'pendientes';
type Kind = 'todo' | Movie['kind'];
type Sort = 'estreno' | 'cronologia' | 'nota';

const VIEWS: [View, string][] = [['catalogo', 'Catálogo'], ['ranking', 'Mi ranking'], ['estadisticas', 'Estadísticas']];
const avg = (ms: Movie[]) => {
  const r = ms.filter((m) => m.rating !== null);
  return r.length ? r.reduce((s, m) => s + m.rating!, 0) / r.length : null;
};
const chip = (active: boolean) =>
  `rounded-full border px-3 py-1 text-sm ${active ? 'border-paper bg-paper text-ink' : 'border-line text-muted hover:text-paper'}`;

export default function App() {
  const [movies, setMovies] = useState<Movie[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [view, setView] = useState<View>('catalogo');
  const [group, setGroup] = useState<Group>('todas');
  const [kind, setKind] = useState<Kind>('todo');
  const [status, setStatus] = useState<Status>('todas');
  const [sort, setSort] = useState<Sort>('estreno');
  const [openId, setOpenId] = useState<number | null>(null);
  const [form, setForm] = useState<{ movie?: Movie } | null>(null);

  const load = () => api.list().then(setMovies).catch((e) => setLoadError(e.message));
  useEffect(() => { load(); }, []);

  const replace = (m: Movie) => setMovies((ms) => ms!.map((x) => (x.id === m.id ? m : x)));
  const mcu = movies?.filter((m) => m.source === 'mcu') ?? [];
  const open = movies?.find((m) => m.id === openId);

  const shown = useMemo(() => {
    if (!movies) return [];
    const list = movies.filter((m) =>
      (group === 'todas' || (group === 'mias' ? m.source === 'custom' : m.phase === group)) &&
      (kind === 'todo' || m.kind === kind) &&
      (status === 'todas' || (status === 'vistas') === m.watched));
    const by = {
      estreno: (a: Movie, b: Movie) => a.releaseDate.localeCompare(b.releaseDate),
      cronologia: (a: Movie, b: Movie) => (a.chronoOrder ?? 999) - (b.chronoOrder ?? 999) || a.releaseDate.localeCompare(b.releaseDate),
      nota: (a: Movie, b: Movie) => (b.rating ?? -1) - (a.rating ?? -1),
    }[sort];
    return [...list].sort(by);
  }, [movies, group, kind, status, sort]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-6 pt-10">
        <div>
          <h1 className="font-display text-5xl font-extrabold [font-variation-settings:'wdth'_75] sm:text-6xl">Mi lista del UCM</h1>
          {movies && <p className="mt-1 text-muted">Viste {mcu.filter((m) => m.watched).length} de {mcu.length} títulos del UCM: {mcu.filter((m) => m.kind === 'movie').length} películas y {mcu.filter((m) => m.kind === 'series').length} series</p>}
        </div>
        <button className={primaryBtn} onClick={() => setForm({})}>Agregar título</button>
      </header>

      <nav className="mb-8 flex gap-6 border-b border-line" aria-label="Secciones">
        {VIEWS.map(([v, label]) => (
          <button key={v} onClick={() => setView(v)} aria-current={view === v ? 'page' : undefined}
            className={`-mb-px border-b-2 pb-3 font-bold ${view === v ? 'border-[var(--c-cyan)] text-paper' : 'border-transparent text-muted hover:text-paper'}`}>
            {label}
          </button>
        ))}
      </nav>

      {loadError && (
        <p role="alert" className="text-[var(--c-magenta)]">
          {loadError}. <button className="underline" onClick={() => { setLoadError(''); load(); }}>Volver a intentarlo</button>
        </p>
      )}
      {!movies && !loadError && <p className="text-muted">Cargando tu lista…</p>}

      {movies && view === 'catalogo' && <>
        <div className="mb-6 grid gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo">
            {([['todo', 'Películas y series'], ['movie', 'Películas'], ['series', 'Series']] as const).map(([v, label]) => (
              <button key={v} className={chip(kind === v)} onClick={() => setKind(v)}>{label}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Fase">
            <button className={chip(group === 'todas')} onClick={() => setGroup('todas')}>Todas</button>
            {[1, 2, 3, 4, 5, 6].map((p) => (
              <button key={p} className={chip(group === p)} onClick={() => setGroup(p)}>
                <span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: `var(${['--c-cyan', '--c-magenta', '--c-yellow', '--c-green', '--c-violet', '--c-orange'][p - 1]})` }} />
                Fase {p}
              </button>
            ))}
            <button className={chip(group === 'mias')} onClick={() => setGroup('mias')}>Agregadas por mí</button>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <label className="flex items-center gap-2 text-muted">Mostrar
              <select value={status} onChange={(e) => setStatus(e.target.value as Status)} className="rounded-md border border-line bg-panel px-2 py-1 text-paper">
                <option value="todas">Todas</option><option value="vistas">Las que vi</option><option value="pendientes">Las que me faltan</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-muted">Ordenar por
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-md border border-line bg-panel px-2 py-1 text-paper">
                <option value="estreno">Fecha de estreno</option><option value="cronologia">Orden cronológico</option><option value="nota">Mi nota</option>
              </select>
            </label>
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="text-muted">
            {group === 'mias' ? 'Todavía no agregaste nada. Usa «Agregar título» para sumar las películas o series que quieras.' : 'Ningún título coincide con estos filtros.'}
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {shown.map((m) => (
              <li key={m.id}>
                <button onClick={() => setOpenId(m.id)} className="group grid w-full gap-2 text-left">
                  <Cover movie={m} className={`transition-transform group-hover:-translate-y-1 ${m.watched ? '' : 'opacity-75 saturate-50'}`} />
                  <span className="font-bold leading-snug">{m.title}</span>
                  <span className="flex items-center justify-between text-sm text-muted">
                    <StarsView value={m.rating} />
                    {!m.watched && <span>Pendiente</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </>}

      {movies && view === 'ranking' && <Ranking movies={movies} onOpen={setOpenId} />}
      {movies && view === 'estadisticas' && <Stats movies={movies} />}

      {movies && <Backup onImported={setMovies} />}

      {open && !form && (
        <MovieDialog key={open.id} movie={open} onClose={() => setOpenId(null)}
          onRate={async (r) => replace(await api.rate(open.id, r))}
          onEdit={() => setForm({ movie: open })}
          onDelete={async () => { await api.remove(open.id); setMovies((ms) => ms!.filter((x) => x.id !== open.id)); }} />
      )}
      {form && (
        <MovieForm movie={form.movie} onClose={() => setForm(null)}
          onSave={async (input) => {
            if (form.movie) {
              replace(await api.update(form.movie.id, form.movie.source === 'mcu' ? { posterUrl: input.posterUrl } : input));
            } else {
              const created = await api.create(input);
              setMovies((ms) => [...ms!, created]);
            }
          }} />
      )}
    </div>
  );
}

function Ranking({ movies, onOpen }: { movies: Movie[]; onOpen: (id: number) => void }) {
  const rated = movies.filter((m) => m.rating !== null)
    .sort((a, b) => b.rating! - a.rating! || a.releaseDate.localeCompare(b.releaseDate));
  if (!rated.length) return <p className="text-muted">Tu ranking aparece cuando valores tu primer título desde el catálogo.</p>;
  return (
    <ol className="grid max-w-3xl gap-2">
      {rated.map((m, i) => (
        <li key={m.id}>
          <button onClick={() => onOpen(m.id)} className="grid w-full grid-cols-[2.5rem_3rem_1fr] items-center gap-4 rounded-lg p-2 text-left hover:bg-panel">
            <span className="text-right font-display text-3xl font-extrabold text-muted">{i + 1}</span>
            <Cover movie={m} className="[&_.cover-title]:hidden [&>span]:hidden" />
            <span className="grid gap-1">
              <span className="font-bold">{m.title} <span className="font-normal text-muted">({kindLabel(m).toLowerCase()}, {year(m)})</span></span>
              <StarsView value={m.rating} />
              {m.review && <span className="line-clamp-1 text-sm text-muted">{m.review}</span>}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function Stats({ movies }: { movies: Movie[] }) {
  const rated = movies.filter((m) => m.rating !== null).sort((a, b) => b.rating! - a.rating!);
  const total = avg(movies);
  if (!rated.length) return <p className="text-muted">Valora algunos títulos y aquí verás tus promedios por fase y tus favoritas.</p>;
  const groups: [string, Movie[], string][] = [
    ['Películas', movies.filter((m) => m.kind === 'movie'), 'var(--color-paper)'],
    ['Series', movies.filter((m) => m.kind === 'series'), 'var(--color-paper)'],
    ...[1, 2, 3, 4, 5, 6].map((p): [string, Movie[], string] => {
      const ms = movies.filter((m) => m.phase === p);
      return [`Fase ${p}`, ms, movieColor(ms[0])];
    }),
    ['Agregadas por mí', movies.filter((m) => m.source === 'custom'), 'var(--c-muted)'],
  ];
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <section>
        <p className="font-display text-7xl font-extrabold text-star">{total!.toFixed(1)}</p>
        <p className="text-muted">Tu nota media en {rated.length} {rated.length === 1 ? 'título valorado' : 'títulos valorados'}</p>
        <dl className="mt-8 grid gap-4">
          <div><dt className="text-muted">Tu favorita</dt><dd className="text-lg font-bold">{rated[0].title} <StarsView value={rated[0].rating} /></dd></div>
          {rated.length > 1 && <div><dt className="text-muted">La que menos te gustó</dt><dd className="text-lg font-bold">{rated.at(-1)!.title} <StarsView value={rated.at(-1)!.rating} /></dd></div>}
        </dl>
      </section>
      <section>
        <h2 className="mb-3 font-display text-2xl font-extrabold">Por tipo y fase</h2>
        <table className="w-full text-left">
          <thead className="text-sm text-muted"><tr><th className="py-2 font-normal">Grupo</th><th className="font-normal">Vistas</th><th className="font-normal">Nota media</th></tr></thead>
          <tbody>
            {groups.filter(([, ms]) => ms.length).map(([label, ms, color]) => {
              const a = avg(ms);
              return (
                <tr key={label} className="border-t border-line">
                  <td className="py-2"><span className="mr-2 inline-block size-2.5 rounded-full" style={{ background: color }} />{label}</td>
                  <td className="tabular-nums">{ms.filter((m) => m.watched).length} de {ms.length}</td>
                  <td>{a === null ? <span className="text-muted">Sin notas</span> : <span className="tabular-nums">{a.toFixed(1)}</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Backup({ onImported }: { onImported: (ms: Movie[]) => void }) {
  const [message, setMessage] = useState('');
  const download = () => {
    const url = URL.createObjectURL(new Blob([api.exportData()], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `mi-lista-ucm-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Copia descargada. Guárdala donde no se pierda.');
  };
  const restore = async (file: File | undefined) => {
    if (!file) return;
    if (!confirm('Importar reemplaza las notas de este dispositivo por las de la copia. ¿Seguir?')) return;
    try { onImported(await api.importData(await file.text())); setMessage('Notas importadas.'); }
    catch (e) { setMessage((e as Error).message); }
  };
  return (
    <footer className="mt-16 border-t border-line pt-6 text-sm text-muted">
      <p className="max-w-prose">Tus notas se guardan solo en este dispositivo. Descarga una copia de seguridad de vez en cuando, o úsala para pasar tus notas a otro teléfono o computadora.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button onClick={download} className="rounded-md border border-line px-3 py-1.5 text-paper hover:bg-panel">Descargar copia</button>
        <label className="cursor-pointer rounded-md border border-line px-3 py-1.5 text-paper hover:bg-panel focus-within:outline focus-within:outline-3 focus-within:outline-[var(--c-cyan)]">
          Importar copia
          <input type="file" accept="application/json,.json" className="sr-only"
            onChange={(e) => { restore(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {message && <span role="status">{message}</span>}
      </div>
    </footer>
  );
}
