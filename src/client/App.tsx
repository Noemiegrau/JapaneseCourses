/* App.tsx — le routeur et la charpente : #app > main#view + nav#tabs (comme l'ancienne version), feuilles, toast,
   tampon, accueil de la première ouverture, thème, restauration du défilement.

   Routes :  /                      journée en cours (accueil)
             /jour/:n               page d'un jour (1–90)
             /jour/:n/:etape        étape guidée (rev | lec | quiz | duo | eco), sans onglets ; remontée à chaque
                                    changement de personne (« Au tour de … »)
             /parcours  /cartes  /libre (révision libre)  /nous  /methode  /historique  /voyage/*
   Chaque route déclare dans « handle » : tab (onglet allumé), flow (écran plein, sans onglets), cls (classe de #view). */
import { Fragment, Suspense, lazy, useEffect, useLayoutEffect, useState } from "react";
import { Link, Navigate, Outlet, ScrollRestoration, createBrowserRouter, useLocation, useMatches, useParams } from "react-router-dom";
import { N } from "../shared/core.ts";
import { STEPS, dueList } from "../shared/state.ts";
import type { Step } from "../shared/state.ts";
import { useStore } from "./store.ts";
import { useToday } from "./util.ts";
import { Icon } from "./ui/Icon.tsx";
import type { IconName } from "./ui/Icon.tsx";
import { SheetHost, closeSheet } from "./ui/Sheet.tsx";
import { ToastHost } from "./ui/toast.tsx";
import { StampFx } from "./ui/Flow.tsx";
import { Day } from "./screens/Day.tsx";
import { Path } from "./screens/Path.tsx";
import { Cards } from "./screens/Cards.tsx";
import { Us } from "./screens/Us.tsx";
import { Method } from "./screens/Method.tsx";
import { Onboarding } from "./screens/Onboarding.tsx";
import { Reviews } from "./screens/Reviews.tsx";
import { Lesson } from "./screens/Lesson.tsx";
import { Quiz } from "./screens/Quiz.tsx";
import { Duo } from "./screens/Duo.tsx";
import { Listening } from "./screens/Listening.tsx";
import { History } from "./screens/History.tsx";
import { BASE } from "./env.ts";

const Voyage = lazy(() => import("./map/Voyage.tsx"));

type TabId = "home" | "path" | "cards" | "voyage" | "us";
export interface RouteHandle { tab?: TabId; flow?: boolean; cls?: string }

const TABS: [TabId, string, IconName, string][] = [
  ["home", "/", "home", "Aujourd'hui"],
  ["path", "/parcours", "path", "Parcours"],
  ["cards", "/cartes", "cards", "Cartes"],
  ["voyage", "/voyage", "map", "Voyage"],
  ["us", "/nous", "users", "Nous"],
];

/** n° de jour de l'adresse (1–90) → 0–89, ou null */
const parseDay = (n: string | undefined): number | null => (n && /^\d{1,3}$/.test(n) && +n >= 1 && +n <= N ? +n - 1 : null);
const isStep = (s: string | undefined): s is Step => !!s && (STEPS as readonly string[]).includes(s);

function DayRoute() {
  const i = parseDay(useParams().n);
  return i == null ? <Navigate to="/" replace /> : <Day day={i} />;
}
function StepRoute() {
  const { n, etape } = useParams();
  const { prefs } = useStore();
  const i = parseDay(n);
  if (i == null) return <Navigate to="/" replace />;
  if (!isStep(etape)) return <Navigate to={"/jour/" + (i + 1)} replace />;
  const key = etape + "." + i + "." + prefs.who;
  switch (etape) {
    case "rev": return <Reviews key={key} day={i} />;
    case "lec": return <Lesson key={key} day={i} />;
    case "quiz": return <Quiz key={key} day={i} />;
    case "duo": return <Duo key={key} day={i} />;
    case "eco": return <Listening key={key} day={i} />;
  }
}
function FreeRoute() {
  const { prefs } = useStore();
  return <Reviews key={prefs.who} day={null} free />;
}

function Tabs({ current, hidden }: { current?: TabId; hidden: boolean }) {
  const { state, prefs } = useStore();
  const td = useToday();
  const due = prefs.ready ? dueList(state, prefs.who, td).length : 0;
  return (
    <nav id="tabs" aria-label="Navigation principale" className={hidden ? "off" : undefined}>
      {TABS.map(([id, to, ico, label]) => (
        <Link key={id} to={to} replace data-tab={id} aria-current={id === current ? "page" : undefined}>
          <Icon name={ico} /><span>{label}</span>
          {id === "cards" && due ? <i className="dot" aria-label={due + " cartes à revoir"}>{due}</i> : null}
        </Link>
      ))}
    </nav>
  );
}

/** Petit signal discret : Mac injoignable, ou modifications qui attendent d'être envoyées depuis plus de 2 s. */
function SyncNote({ flowing }: { flowing: boolean }) {
  const { sync, pending, loaded } = useStore();
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!pending) return;
    const t = window.setTimeout(() => setLate(true), 2000);
    return () => { clearTimeout(t); setLate(false); };
  }, [pending]);
  if (!loaded || (sync !== "off" && !(pending && late))) return null;
  const txt = (sync === "off" ? "Hors ligne" : "Envoi en cours") + (pending ? " · " + pending + " en attente" : "");
  return <div className={"syncnote" + (flowing ? " fl" : "")} role="status">{txt}</div>;
}

function Boot() {
  const { sync } = useStore();
  return (
    <div className="boot">
      <span className="hanko" lang="ja">済</span>
      <p>{sync === "off" ? "Le Mac ne répond pas. Vérifiez qu'il est allumé, que Lancer.command est ouvert et que vous êtes sur le même Wi-Fi." : "Chargement…"}</p>
    </div>
  );
}

function Layout() {
  const v = useStore();
  const loc = useLocation();
  const matches = useMatches();
  const h = (matches[matches.length - 1]?.handle || {}) as RouteHandle;
  const theme = v.prefs.theme;
  useLayoutEffect(() => {
    const r = document.documentElement;
    if (theme === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", theme);
  }, [theme]);
  /* la transcription en lettres latines sous le japonais : masquée par le style quand le réglage est éteint */
  const ro = v.prefs.romaji;
  useLayoutEffect(() => { document.documentElement.setAttribute("data-ro", ro ? "on" : "off"); }, [ro]);
  /* changement d'écran : la feuille ouverte par openSheet se ferme */
  useEffect(() => { closeSheet(); }, [loc.pathname]);
  const flowing = !!h.flow;
  /* un écran neuf à chaque adresse (animation d'entrée, état remis à zéro), sauf à l'intérieur de « Voyage » */
  const screenKey = loc.pathname.startsWith("/voyage") ? "voyage" : loc.pathname;
  return (
    <>
      <div id="app">
        <main id="view" tabIndex={-1} className={((flowing ? "flowing " : "") + (h.cls || "")).trim() || undefined}>
          {v.loaded ? <Fragment key={screenKey}><Outlet /></Fragment> : <Boot />}
        </main>
        {v.loaded ? <Tabs current={h.tab} hidden={flowing} /> : null}
      </div>
      <SheetHost />
      <StampFx />
      <ToastHost />
      <SyncNote flowing={flowing} />
      {v.fresh && !v.prefs.ready ? <Onboarding /> : null}
      <ScrollRestoration />
    </>
  );
}

function VoyageRoute() {
  return (
    <Suspense fallback={<div className="boot"><p>Chargement de la carte…</p></div>}>
      <Voyage />
    </Suspense>
  );
}

/** Crée le routeur (à appeler une fois, après avoir corrigé l'adresse de départ). */
export const makeRouter = () => createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Day home />, handle: { tab: "home" } satisfies RouteHandle },
      { path: "/jour/:n", element: <DayRoute />, handle: { tab: "path" } satisfies RouteHandle },
      { path: "/jour/:n/:etape", element: <StepRoute />, handle: { flow: true } satisfies RouteHandle },
      { path: "/parcours", element: <Path />, handle: { tab: "path" } satisfies RouteHandle },
      { path: "/cartes", element: <Cards />, handle: { tab: "cards" } satisfies RouteHandle },
      { path: "/libre", element: <FreeRoute />, handle: { flow: true } satisfies RouteHandle },
      { path: "/nous", element: <Us />, handle: { tab: "us" } satisfies RouteHandle },
      { path: "/methode", element: <Method />, handle: { tab: "us" } satisfies RouteHandle },
      { path: "/historique", element: <History />, handle: { tab: "us" } satisfies RouteHandle },
      { path: "/voyage/*", element: <VoyageRoute />, handle: { tab: "voyage" } satisfies RouteHandle },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
], BASE === "/" ? undefined : { basename: BASE.replace(/\/$/, "") });
