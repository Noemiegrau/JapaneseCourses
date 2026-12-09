/* Voyage.tsx — la section « Voyage » : une carte du Japon qui fait voyager en lisant.
   Monté par l'appli sur la route /voyage/* (chargé avec React.lazy). Tout s'affiche dans un portail vers
   document.body (la coquille peut animer ses écrans avec transform, ce qui décalerait un élément fixe), en laissant
   la place de la barre d'onglets (en bas sur téléphone, à gauche à partir de 900 px) et en restant sous elle.

   Routes :  /voyage                    la carte
             /voyage/lieu/:id[?trip=…]  la fiche d'un lieu (sur la carte), éventuellement au sein d'un voyage
             /voyage/liste              tous les lieux, par région
             /voyage/itineraires[/:id]  les voyages, et un voyage tracé sur la carte
             /voyage/frise              les récits d'histoire, du plus ancien au plus récent
             /voyage/passeport          les tampons des deux personnes */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { PLACES, PLACE_BY_ID, TRIPS, rubyPlain } from "../../shared/places/index.ts";
import type { Place } from "../../shared/places/index.ts";
import { today } from "../../shared/core.ts";
import { useStore } from "../store.ts";
import { Hanko, Icon, RubyRo } from "./bits.tsx";
import { JAPAN, NO_FILTERS, REGIONS, applyFilters, dailyPick, kindOf, km, nearest, search } from "./geo.ts";
import type { BoundsTuple, Filters } from "./geo.ts";
import { VoyageMap } from "./mapview.ts";
import type { Pin } from "./mapview.ts";
import { outlinePath } from "./outline.ts";
import { FrisePage, ListPage, PassportPage, TripsPage } from "./pages.tsx";
import { PlaceBody, Thumb } from "./place.tsx";
import type { NextInfo } from "./place.tsx";
import { setReadPrefs, useReadPrefs } from "./prefs.ts";
import { FilterPanel, Results, SearchBox } from "./search.tsx";
import { Sheet, halfHeight } from "./sheet.tsx";
import type { Snap } from "./sheet.tsx";
import { StageBanner, TripBody } from "./trip.tsx";
import "./voyage.css";

type View = "map" | "place" | "list" | "trips" | "trip" | "frise" | "passport";
interface Route { view: View; id: string | null; trip: string | null }
const BASE = "/voyage";
const PANEL_W = 440;
/** Les quatre grandes îles, de Kyūshū à Hokkaidō (vue de départ). */
const MAIN_ISLANDS: BoundsTuple = [[31.2, 130.3], [45.4, 144.4]];

function parse(pathname: string, search: string): Route {
  const i = pathname.indexOf(BASE);
  const segs = (i >= 0 ? pathname.slice(i + BASE.length) : "").split("/").filter(Boolean).map(s => { try { return decodeURIComponent(s); } catch { return s; } });
  const trip = new URLSearchParams(search).get("trip");
  const [a, b] = segs;
  if (a === "lieu" && b) return { view: "place", id: b, trip };
  if (a === "liste") return { view: "list", id: null, trip: null };
  if (a === "itineraires") return b ? { view: "trip", id: null, trip: b } : { view: "trips", id: null, trip: null };
  if (a === "frise") return { view: "frise", id: null, trip: null };
  if (a === "passeport") return { view: "passport", id: null, trip: null };
  return { view: "map", id: null, trip: null };
}

function useMedia(q: string): boolean {
  const [m, setM] = useState(() => typeof matchMedia === "function" && matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q), on = () => setM(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, [q]);
  return m;
}

const NAV: { view: View; path: string; label: string; icon: "map" | "list" | "route" | "time" | "book" }[] = [
  { view: "map", path: "", label: "Carte", icon: "map" },
  { view: "list", path: "/liste", label: "Liste", icon: "list" },
  { view: "trips", path: "/itineraires", label: "Voyages", icon: "route" },
  { view: "frise", path: "/frise", label: "Frise", icon: "time" },
  { view: "passport", path: "/passeport", label: "Passeport", icon: "book" },
];

const ssGet = (k: string): string | null => { try { return sessionStorage.getItem(k); } catch { return null; } };
const ssSet = (k: string, v: string): void => { try { sessionStorage.setItem(k, v); } catch { /* navigation privée */ } };
function loadFilters(): Filters {
  try {
    const f = JSON.parse(ssGet("japonais90.voyage.filtres") || "null") as Filters | null;
    if (f && Array.isArray(f.kinds) && Array.isArray(f.levels)) return { kinds: f.kinds, levels: f.levels, todo: !!f.todo };
  } catch { /* rien */ }
  return NO_FILTERS;
}

export default function Voyage() {
  const loc = useLocation();
  const nav = useNavigate();
  const route = useMemo(() => parse(loc.pathname, loc.search), [loc.pathname, loc.search]);
  const { state, prefs } = useStore();
  const who = prefs.who;
  const visited = useMemo(() => state.visits[who] || {}, [state.visits, who]);
  const rp = useReadPrefs();
  const wide = useMedia("(min-width: 900px)");

  /* les lieux (de 0 à environ 80), triés du nord au sud pour la liste */
  const places = useMemo(() => PLACES.filter(p => p && typeof p.lat === "number" && typeof p.lng === "number"), []);
  const byId = PLACE_BY_ID;

  const [query, setQuery] = useState(() => ssGet("japonais90.voyage.q") || "");
  const [filters, setFilters] = useState<Filters>(loadFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [regionsOpen, setRegionsOpen] = useState(false);
  const [focus, setFocus] = useState(false);
  const [escaleOff, setEscaleOff] = useState(() => ssGet("japonais90.voyage.escale") === today());
  const [snap, setSnap] = useState<Snap>("half");
  useEffect(() => { ssSet("japonais90.voyage.q", query); }, [query]);
  useEffect(() => { ssSet("japonais90.voyage.filtres", JSON.stringify(filters)); }, [filters]);

  /* ---------- taille de la zone, carte ---------- */
  const rootRef = useRef<HTMLDivElement>(null);
  const mapEl = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<VoyageMap | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const on = () => setSize(s => (s.w === el.clientWidth && s.h === el.clientHeight ? s : { w: el.clientWidth, h: el.clientHeight }));
    on();
    const ro = new ResizeObserver(on);
    ro.observe(el);
    /* la zone ne défile jamais (un focus hors champ pourrait la décaler sur les Safari sans overflow: clip) */
    const noScroll = () => { if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0; } };
    el.addEventListener("scroll", noScroll);
    return () => { ro.disconnect(); el.removeEventListener("scroll", noScroll); };
  }, []);

  /* hauteur de la barre du haut : les commandes de la carte et les pages se placent dessous */
  useLayoutEffect(() => {
    const el = topRef.current, root = rootRef.current;
    if (!el || !root) return;
    const on = () => root.style.setProperty("--vy-toph", Math.round(el.offsetTop + el.offsetHeight) + "px");
    on();
    const ro = new ResizeObserver(on);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const selectRef = useRef<(id: string) => void>(() => {});
  useEffect(() => {
    if (!mapEl.current) return;
    const m = new VoyageMap(mapEl.current, { select: id => selectRef.current(id) });
    mapRef.current = m;
    if (import.meta.env.DEV) (window as unknown as { __vyMap: VoyageMap }).__vyMap = m;
    setReady(true);
    return () => { m.destroy(); mapRef.current = null; };
  }, []);

  /* la page derrière ne défile pas tant que la section est affichée */
  useEffect(() => {
    const h = document.documentElement;
    h.classList.add("vy-lock");
    return () => h.classList.remove("vy-lock");
  }, []);

  /* ---------- voyage en cours ---------- */
  const trip = route.trip ? TRIPS.find(t => t.id === route.trip) || null : null;
  const stops = useMemo(() => (trip ? trip.places.map(id => byId[id]).filter((p): p is Place => !!p) : []), [trip, byId]);
  const place = route.view === "place" && route.id ? byId[route.id] || null : null;
  const stageIdx = place && trip ? stops.findIndex(p => p.id === place.id) : -1;
  const inTrip = (route.view === "trip" && !!trip) || stageIdx >= 0;

  /* ---------- navigation ---------- */
  const go = useCallback((path: string, replace = false) => nav(BASE + path, { replace, state: { vy: true } }), [nav]);
  const openPlace = useCallback((id: string, opts: { trip?: string | null; replace?: boolean } = {}) => {
    setFocus(false); setFiltersOpen(false); setRegionsOpen(false);
    go("/lieu/" + encodeURIComponent(id) + (opts.trip ? "?trip=" + encodeURIComponent(opts.trip) : ""), opts.replace);
  }, [go]);
  const inApp = !!(loc.state as { vy?: boolean } | null)?.vy;
  const closePanel = useCallback(() => {
    if (inApp) nav(-1);
    else go(route.view === "place" && trip && stageIdx >= 0 ? "/itineraires/" + trip.id : "", true);
  }, [inApp, nav, go, route.view, trip, stageIdx]);

  useLayoutEffect(() => {
    selectRef.current = (id: string) => {
      if (inTrip && trip && stops.some(p => p.id === id)) openPlace(id, { trip: trip.id, replace: route.view === "place" });
      else openPlace(id, { replace: route.view === "place" });
    };
  });

  /* ---------- épingles ---------- */
  const shown = useMemo(() => applyFilters(places, filters, visited), [places, filters, visited]);
  const pins = useMemo<Pin[]>(() => {
    const mk = (p: Place, num?: number): Pin => ({
      id: p.id, lat: p.lat, lng: p.lng, kind: p.kind, jp: rubyPlain(p.name.jp), num, visited: !!visited[p.id],
      label: (num != null ? "Étape " + num + " : " : "") + rubyPlain(p.name.jp) + ", " + p.name.fr + " (" + kindOf(p.kind).fr.toLowerCase() + ")" + (visited[p.id] ? ", visité" : ""),
    });
    if (inTrip) return stops.map((p, i) => mk(p, i + 1));
    const list = shown.map(p => mk(p));
    if (place && !shown.includes(place)) list.push(mk(place));
    return list;
  }, [inTrip, stops, shown, place, visited]);

  useEffect(() => { if (ready) mapRef.current!.setPins(pins, place ? place.id : null, inTrip); }, [ready, pins, place, inTrip]);
  useEffect(() => { if (ready) mapRef.current!.setRoute(inTrip ? stops.map(p => [p.lat, p.lng]) : null); }, [ready, inTrip, stops]);
  useEffect(() => { if (ready) mapRef.current!.setAerial(rp.aerial); }, [ready, rp.aerial]);

  /* ---------- déplacements de la carte ---------- */
  const panelOpen = route.view === "place" || (route.view === "trip" && !!trip);
  const insets = useCallback((withPanel: boolean) => {
    /* bas des rangées fixes de la barre du haut (sans les panneaux dépliants : filtres, régions, résultats) */
    let top = 80;
    if (topRef.current) {
      const rootTop = rootRef.current ? rootRef.current.getBoundingClientRect().top : 0;
      for (const el of Array.from(topRef.current.querySelectorAll<HTMLElement>(".vy-nav, .vy-stage, .vy-search, .vy-regions"))) {
        top = Math.max(top, el.getBoundingClientRect().bottom - rootTop + 8);
      }
    }
    if (wide) return { top: Math.min(top, 110), left: 0, right: withPanel ? PANEL_W + 24 : 0, bottom: 0 };
    const esc = document.querySelector(".vy-escale") as HTMLElement | null;
    return { top, left: 0, right: 0, bottom: withPanel ? halfHeight(size.h) : esc ? esc.offsetHeight + 20 : 0 };
  }, [wide, size.h]);
  const fit = useCallback((b: BoundsTuple | [number, number][], withPanel: boolean, animate = true, side = 28) => {
    const m = mapRef.current;
    if (!m) return;
    const i = insets(withPanel);
    /* sur téléphone, la colonne des commandes (à droite) occupe 54 px */
    const ctl = wide ? 0 : 50;
    m.fit(b, { top: i.top + 16, right: i.right + Math.max(side, ctl), bottom: i.bottom + 16, left: i.left + side }, { animate, maxZoom: 13 });
  }, [insets, wide]);

  const first = useRef(true);
  const placeKey = place ? place.id : "";
  const tripKey = route.view === "trip" && trip ? trip.id : "";
  useEffect(() => {
    const m = mapRef.current;
    if (!ready || !m || !size.w) return;
    const animate = !first.current;
    first.current = false;
    if (placeKey) {
      const p = byId[placeKey]!;
      const i = insets(true);
      const fx = (i.left + size.w - i.right) / 2, fy = (i.top + size.h - i.bottom) / 2;
      m.flyTo(p.lat, p.lng, { dx: size.w / 2 - fx, dy: size.h / 2 - fy, animate });
    } else if (tripKey && stops.length) {
      fit(stops.map(p => [p.lat, p.lng] as [number, number]), true, animate);
    } else if (!animate) {
      /* au départ : les quatre grandes îles remplissent l'écran ; Okinawa reste à un glissement (ou bouton) */
      fit(MAIN_ISLANDS, false, false, wide ? 28 : 0);
    }
    // les déplacements ne suivent que le changement de lieu ou de voyage (pas les redimensionnements)
  }, [ready, placeKey, tripKey, size.w > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  /* le lieu ouvert, quand la place change (rotation de l'écran, panneau) : on le garde en vue sans animation */
  useEffect(() => { mapRef.current?.map.invalidateSize({ pan: false }); }, [size.w, size.h]);

  /* ---------- contenu ---------- */
  const results = useMemo(() => (query.trim() ? search(places, query) : []), [places, query]);
  const listPlaces = useMemo(() => (query.trim() ? search(shown, query) : shown), [shown, query]);
  const counts = useMemo(() => { const c: Record<string, number> = {}; for (const p of places) c[p.kind] = (c[p.kind] || 0) + 1; return c; }, [places]);
  const escale = useMemo(() => dailyPick(places, visited, today()), [places, visited]);

  const next: NextInfo | null = useMemo(() => {
    if (!place) return null;
    if (stageIdx >= 0 && stageIdx < stops.length - 1) { const n = stops[stageIdx + 1]!; return { place: n, label: "Étape suivante du voyage", dist: km(place, n) }; }
    const n = nearest(places, place, visited);
    return n ? { place: n, label: visited[n.id] ? "Le lieu le plus proche" : "Le lieu le plus proche à découvrir", dist: km(place, n) } : null;
  }, [place, stageIdx, stops, places, visited]);

  const view = route.view;
  const isMapView = view === "map" || view === "place" || view === "trip";
  const navActive: View = view === "place" ? (inTrip ? "trips" : "map") : view === "trip" ? "trips" : view;
  const showSearch = view === "map" || (wide && view === "place" && !inTrip);
  /* régions : rangée de boutons sur grand écran ; sur téléphone, repliées derrière un bouton */
  const showRegions = view === "map" && wide;
  const onRegion = (b: BoundsTuple) => { setFocus(false); setRegionsOpen(false); fit(b, false); };

  const searchBox = (
    <SearchBox value={query} onChange={q => { setQuery(q); if (isMapView) setFocus(true); }} onFocus={() => { setFocus(true); setFiltersOpen(false); }}
      onEnter={() => { if (isMapView && results[0]) openPlace(results[0].id); }}
      filters={filters} filtersOpen={filtersOpen} onFilters={() => { setFiltersOpen(o => !o); setFocus(false); setRegionsOpen(false); }}
      extra={isMapView && !wide ? (
        <button type="button" className={"vy-fbtn vy-rbtn" + (regionsOpen ? " on" : "")} aria-expanded={regionsOpen} aria-label="Aller vers une région"
          onClick={() => { setRegionsOpen(o => !o); setFiltersOpen(false); setFocus(false); }}>
          <span lang="ja"><ruby>地方<rt>ちほう</rt></ruby></span>
        </button>
      ) : undefined} />
  );
  const filterPanel = filtersOpen && <FilterPanel filters={filters} onChange={setFilters} onClose={() => setFiltersOpen(false)} counts={counts} />;

  const content = (
    <div ref={rootRef} className={"vy-root v-" + view + (wide ? " wide" : "") + (panelOpen ? " panel" : "") + (snap === "full" && panelOpen && !wide ? " sfull" : "")}
      style={{ "--vy-half": halfHeight(size.h) + "px" } as CSSProperties}>
      <div className={"vy-map" + (isMapView ? "" : " off")} ref={mapEl} aria-label="Carte du Japon" role="region" />
      {(view === "trips" || view === "trip" || view === "passport") && (
        <svg className="vy-defs" aria-hidden="true"><defs><path id="vy-ol" d={outlinePath()} /></defs></svg>
      )}

      {/* ---------- barre du haut ---------- */}
      <div className="vy-top" ref={topRef}>
        <nav className="vy-nav" aria-label="Voyage">
          {wide && <span className="vy-brand" lang="ja" aria-hidden="true">旅</span>}
          {NAV.map(n => (
            <button type="button" key={n.view} aria-current={navActive === n.view ? "page" : undefined}
              onClick={() => { setFocus(false); setFiltersOpen(false); setRegionsOpen(false); go(n.path, false); }}>
              <Icon name={n.icon} /><span>{n.label}</span>
            </button>
          ))}
        </nav>
        {isMapView && stageIdx >= 0 && trip && (
          <StageBanner trip={trip} stops={stops} idx={stageIdx}
            onGo={id => openPlace(id, { trip: trip.id, replace: true })}
            onQuit={() => openPlace(place!.id, { replace: true })}
            onOverview={() => go("/itineraires/" + trip.id, true)} />
        )}
        {showSearch && (
          <div className="vy-tools">
            {searchBox}
            {focus && query.trim() !== "" && <Results list={results} visited={visited} onPick={id => openPlace(id)} />}
            {filterPanel}
            {regionsOpen && !wide && (
              <div className="vy-filters vy-regpanel" role="dialog" aria-label="Régions">
                <div className="vy-filters-hd"><b>Aller vers une région</b><button type="button" className="ib" onClick={() => setRegionsOpen(false)} aria-label="Fermer"><Icon name="x" /></button></div>
                <div className="vy-reggrid">
                  {REGIONS.map(r => (
                    <button type="button" key={r.id} onClick={() => onRegion(r.bounds)}>
                      <span lang="ja"><ruby>{r.jp}<rt>{r.kana}</rt></ruby></span><small>{r.fr}</small>
                    </button>
                  ))}
                </div>
                <button type="button" className="btn sm soft vy-regall" onClick={() => onRegion(JAPAN)}><Icon name="compass" />Tout le Japon</button>
              </div>
            )}
          </div>
        )}
        {showRegions && !(focus && query.trim()) && !filtersOpen && (
          <div className="vy-regions" role="group" aria-label="Aller vers une région">
            {REGIONS.map(r => (
              <button type="button" key={r.id} onClick={() => onRegion(r.bounds)} aria-label={r.fr}>
                <span lang="ja"><ruby>{r.jp}<rt>{r.kana}</rt></ruby></span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ---------- commandes de la carte ---------- */}
      {isMapView && (
        <div className="vy-ctl" role="group" aria-label="Commandes de la carte">
          <button type="button" onClick={() => mapRef.current?.zoomBy(1)} aria-label="Zoomer"><Icon name="plus" /></button>
          <button type="button" onClick={() => mapRef.current?.zoomBy(-1)} aria-label="Dézoomer"><Icon name="minus" /></button>
          <button type="button" onClick={() => fit(JAPAN, panelOpen)} aria-label="Tout le Japon" title="Tout le Japon"><Icon name="compass" /></button>
          <button type="button" className={rp.aerial ? "on" : ""} aria-pressed={rp.aerial} onClick={() => setReadPrefs({ aerial: !rp.aerial })} aria-label="Vue aérienne" title="Vue aérienne">
            <Icon name="layers" />
          </button>
        </div>
      )}

      {/* ---------- escale du jour ---------- */}
      {view === "map" && escale && !escaleOff && !focus && !filtersOpen && !regionsOpen && (
        <div className="vy-escale">
          <button type="button" className="vy-escale-b" onClick={() => openPlace(escale.id)}>
            <Thumb place={escale} />
            <span className="vy-escale-t">
              <small><Icon name="sparkle" />Escale du jour</small>
              <b lang="ja"><RubyRo text={escale.name.jp} /></b>
              <span>{escale.name.fr} · {escale.city.fr}</span>
            </span>
            {visited[escale.id] ? <Hanko /> : <Icon name="right" />}
          </button>
          <button type="button" className="vy-escale-x" onClick={() => { setEscaleOff(true); ssSet("japonais90.voyage.escale", today()); }} aria-label="Masquer l'escale du jour"><Icon name="x" /></button>
        </div>
      )}
      {view === "map" && places.length === 0 && (
        <div className="vy-escale vy-soon"><span lang="ja">旅</span><p><b>Les lieux arrivent bientôt.</b> En attendant, promenez-vous : zoomez, changez de région, essayez la vue aérienne.</p></div>
      )}

      {/* ---------- fiche d'un lieu ---------- */}
      {view === "place" && (
        <Sheet wide={wide} height={size.h} resetKey={route.id || ""} label={place ? "Fiche : " + place.name.fr : "Lieu introuvable"} onClose={closePanel} onSnap={setSnap} bleed={!!place}>
          {place
            ? <PlaceBody place={place} who={who} state={state} next={next} onNext={id => openPlace(id, stageIdx >= 0 && trip && stops.some(p => p.id === id) ? { trip: trip.id, replace: true } : { replace: true })} />
            : (
              <div className="vy-missing">
                <span lang="ja">？</span>
                <h1>Ce lieu n'existe pas encore</h1>
                <p className="mut">Sa fiche est peut-être en cours de préparation.</p>
                <button type="button" className="btn pri" onClick={() => go("", true)}>Revenir à la carte</button>
              </div>
            )}
        </Sheet>
      )}
      {view === "trip" && (
        <Sheet wide={wide} height={size.h} resetKey={route.trip || ""} label={trip ? "Voyage : " + trip.title : "Voyage introuvable"} onClose={() => go("/itineraires", !inApp)} onSnap={setSnap}>
          {trip
            ? <TripBody trip={trip} stops={stops} visited={visited} onStop={id => openPlace(id, { trip: trip.id })} />
            : <div className="vy-missing"><span lang="ja">？</span><h1>Ce voyage n'existe pas</h1><button type="button" className="btn pri" onClick={() => go("/itineraires", true)}>Tous les voyages</button></div>}
        </Sheet>
      )}

      {/* ---------- autres écrans ---------- */}
      {!isMapView && (
        <div className="vy-page">
          {view === "list" && (
            <ListPage places={listPlaces} total={places.length} visited={visited} onOpen={id => openPlace(id)}
              head={<div className="vy-tools inpage">{searchBox}{filterPanel}</div>} />
          )}
          {view === "trips" && <TripsPage trips={TRIPS} byId={byId} visited={visited} onOpen={id => go("/itineraires/" + encodeURIComponent(id))} />}
          {view === "frise" && <FrisePage places={places} visited={visited} onOpen={id => openPlace(id)} />}
          {view === "passport" && <PassportPage places={places} state={state} me={who} onOpen={id => openPlace(id)} />}
        </div>
      )}
    </div>
  );
  return createPortal(content, document.body);
}
