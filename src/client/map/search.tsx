/* search.tsx — recherche (nom français, japonais, kana) et filtres (genre, niveau de lecture, pas encore visités). */
import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { Place, PlaceKind } from "../../shared/places/index.ts";
import { rubyPlain } from "../../shared/places/index.ts";
import { Hanko, Icon, KindIcon } from "./bits.tsx";
import { KINDS, KIND_ORDER, LEVELS, filterCount } from "./geo.ts";
import type { Filters } from "./geo.ts";
import { Thumb } from "./place.tsx";

export function SearchBox({ value, onChange, onFocus, onEnter, filters, onFilters, filtersOpen, extra }: {
  value: string; onChange: (s: string) => void; onFocus?: () => void; onEnter?: () => void;
  filters: Filters; onFilters: () => void; filtersOpen: boolean; extra?: ReactNode;
}) {
  const n = filterCount(filters);
  return (
    <div className="vy-search">
      <label className="vy-search-f">
        <Icon name="search" />
        <span className="sr">Chercher un lieu</span>
        <input type="search" value={value} placeholder="Chercher un lieu, 京都, きょうと…" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false}
          onChange={e => onChange(e.target.value)} onFocus={onFocus}
          onKeyDown={e => { if (e.key === "Enter") { onEnter?.(); (e.target as HTMLInputElement).blur(); } if (e.key === "Escape") onChange(""); }} />
        {value && <button type="button" className="vy-search-x" onClick={() => onChange("")} aria-label="Effacer la recherche"><Icon name="x" /></button>}
      </label>
      <button type="button" className={"vy-fbtn" + (n ? " on" : "")} aria-expanded={filtersOpen} onClick={onFilters} aria-label={"Filtres" + (n ? " (" + n + " actifs)" : "")}>
        <Icon name="filter" />{n > 0 && <b>{n}</b>}
      </button>
      {extra}
    </div>
  );
}

/** Résultats de recherche sous la barre (sur la carte). */
export function Results({ list, visited, onPick }: { list: Place[]; visited: Record<string, string>; onPick: (id: string) => void }) {
  if (!list.length) return <div className="vy-results"><p className="vy-noresult">Aucun lieu ne correspond.</p></div>;
  return (
    <ul className="vy-results" role="listbox" aria-label="Lieux trouvés">
      {list.slice(0, 8).map(p => (
        <li key={p.id} role="option" aria-selected={false}>
          <button type="button" onClick={() => onPick(p.id)}>
            <Thumb place={p} />
            <span className="vy-res-t"><b lang="ja">{rubyPlain(p.name.jp)}</b><span>{p.name.fr} · {p.city.fr}</span></span>
            {visited[p.id] && <Hanko />}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function FilterPanel({ filters, onChange, onClose, counts }: { filters: Filters; onChange: (f: Filters) => void; onClose: () => void; counts: Record<string, number> }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } };
    const down = (e: PointerEvent) => { const t = e.target as HTMLElement; if (ref.current && !ref.current.contains(t) && !t.closest(".vy-fbtn")) onClose(); };
    window.addEventListener("keydown", k);
    document.addEventListener("pointerdown", down);
    return () => { window.removeEventListener("keydown", k); document.removeEventListener("pointerdown", down); };
  }, [onClose]);
  const toggleKind = (k: PlaceKind) => onChange({ ...filters, kinds: filters.kinds.includes(k) ? filters.kinds.filter(x => x !== k) : filters.kinds.concat(k) });
  const toggleLevel = (l: 1 | 2 | 3) => onChange({ ...filters, levels: filters.levels.includes(l) ? filters.levels.filter(x => x !== l) : filters.levels.concat(l) });
  const kinds = KIND_ORDER.filter(k => counts[k]);
  return (
    <div className="vy-filters" ref={ref} role="dialog" aria-label="Filtres">
      <div className="vy-filters-hd">
        <b>Filtres</b>
        {filterCount(filters) > 0 && <button type="button" className="linkbtn" onClick={() => onChange({ kinds: [], levels: [], todo: false })}>Tout effacer</button>}
        <button type="button" className="ib" onClick={onClose} aria-label="Fermer les filtres"><Icon name="x" /></button>
      </div>
      <p className="vy-filters-l">Genre de lieu</p>
      <div className="vy-kinds">
        {kinds.length === 0 && <span className="mut">Aucun lieu pour l'instant.</span>}
        {kinds.map(k => (
          <button type="button" key={k} aria-pressed={filters.kinds.includes(k)} onClick={() => toggleKind(k)} style={{ "--k": KINDS[k].color } as CSSProperties}>
            <KindIcon kind={k} />{KINDS[k].fr}<small>{counts[k]}</small>
          </button>
        ))}
      </div>
      <p className="vy-filters-l">Niveau de lecture</p>
      <div className="vy-levels">
        {([1, 2, 3] as const).map(l => (
          <button type="button" key={l} aria-pressed={filters.levels.includes(l)} onClick={() => toggleLevel(l)}>
            <b>{l}</b><span>{LEVELS[l]}</span>
          </button>
        ))}
      </div>
      <label className="vy-todo">
        <input type="checkbox" checked={filters.todo} onChange={e => onChange({ ...filters, todo: e.target.checked })} />
        <span>Seulement les lieux pas encore visités</span>
      </label>
    </div>
  );
}
