/* dev/main.tsx — banc d'essai de la section « Voyage », en attendant la coquille de l'appli.
   Ouvre http://localhost:5191/src/client/map/dev/index.html (routeur par « # » pour que le rechargement d'un lien
   direct marche sans réglage du serveur).
   Options dans l'adresse (avant le #) : ?theme=dark|light, ?vide=1 (aucun lieu), ?demo=1 (copies décalées des lieux
   pour atteindre 80 épingles et tester la fluidité). */
import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Navigate, NavLink, Route, Routes } from "react-router-dom";
import "../../app.css";
import { store } from "../../store.ts";
import { PLACES, PLACE_BY_ID } from "../../../shared/places/index.ts";

const qs = new URLSearchParams(location.search);
const theme = qs.get("theme");
if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
if (qs.get("vide")) { PLACES.length = 0; for (const k in PLACE_BY_ID) delete PLACE_BY_ID[k]; }
if (qs.get("demo")) {
  const base = PLACES.slice();
  for (let i = 0; PLACES.length < 80 && base.length; i++) {
    const p = base[i % base.length]!;
    const c = { ...p, id: "demo-" + i + "-" + p.id, lat: p.lat + 0.08 * Math.sin(i), lng: p.lng + 0.08 * Math.cos(i) };
    PLACES.push(c); PLACE_BY_ID[c.id] = c;
  }
}

store.start();
const Voyage = lazy(() => import("../Voyage.tsx"));

function Tabs() {
  const items = [["/", "Aujourd'hui"], ["/parcours", "Parcours"], ["/voyage", "Voyage"], ["/nous", "Nous"]];
  return (
    <nav id="tabs">
      {items.map(([to, label]) => (
        <NavLink key={to} to={to!} end={to === "/"}>
          <svg className="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /></svg>{label}
        </NavLink>
      ))}
    </nav>
  );
}

/* les fiches de lieux changent pendant qu'on écrit : Vite peut réexécuter ce module, on garde alors la même racine */
const w = window as unknown as { __vyRoot?: ReturnType<typeof createRoot> };
w.__vyRoot ??= createRoot(document.getElementById("root")!);
w.__vyRoot.render(
  <StrictMode>
    <HashRouter>
      <div id="app">
        <main id="view">
          <Routes>
            <Route path="/voyage/*" element={<Suspense fallback={<p>Chargement…</p>}><Voyage /></Suspense>} />
            <Route path="*" element={<div><h1>Autre onglet</h1><p>(banc d'essai)</p><Navigate to="/voyage" replace /></div>} />
          </Routes>
        </main>
        <Tabs />
      </div>
    </HashRouter>
  </StrictMode>,
);
