/* mapview.ts — la carte Leaflet de la section « Voyage », pilotée sans React.
   Couches, de bas en haut :
   - la mer (fond du conteneur, en CSS) et les 47 préfectures (japon.json, SVG stylé en CSS : thèmes clair et sombre) ;
   - les tuiles du GSI (地理院タイル) : carte claire en fondu à partir du zoom 7,5, ou vue aérienne ;
   - le tracé d'un itinéraire ;
   - les noms des régions puis des préfectures, selon le zoom ;
   - les épingles, regroupées en bulles quand elles sont trop proches.
   Sans internet, les tuiles manquent mais le fond vectoriel suffit : rien ne casse. */
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from "geojson";
import japonRaw from "./japon.json";
import { JAPAN, JAPAN_MAX, REGIONS, kindOf } from "./geo.ts";
import type { BoundsTuple } from "./geo.ts";

const JAPON = japonRaw as unknown as FeatureCollection<Polygon | MultiPolygon, { code: number; jp: string; kana: string; fr: string; region: string }>;

export interface Pin {
  id: string;
  lat: number;
  lng: number;
  kind: string;
  /** nom japonais sans annotations, affiché près de l'épingle à fort zoom */
  jp: string;
  /** libellé complet pour les lecteurs d'écran */
  label: string;
  visited: boolean;
  /** numéro d'étape (itinéraire en cours) */
  num?: number;
}
export interface MapHandlers { select(id: string): void }

const GSI_ATTR = '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイル</a>';
const PALE = "https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png";
const PHOTO = "https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg";
/** rayon de regroupement des épingles, en pixels d'écran */
const CLUSTER_R = 46;
/** diamètre d'une bulle selon le nombre de lieux (voir .vy-cl-in dans voyage.css) */
const clusterSize = (n: number): number => (n >= 20 ? 56 : n >= 8 ? 50 : 44);
const Z_PREF = 6.2, Z_TILES = 7.4, Z_TILES_FULL = 8.8, Z_NAMES = 10.5;

const esc = (s: string): string => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const reducedMotion = (): boolean => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- étiquettes des préfectures : position et importance ---------- */
function ringArea(r: Position[]): number {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j]![0]! + r[i]![0]!) * (r[j]![1]! - r[i]![1]!);
  return Math.abs(a / 2);
}
function ringCentroid(r: Position[]): [number, number] {
  let x = 0, y = 0, a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const f = r[j]![0]! * r[i]![1]! - r[i]![0]! * r[j]![1]!;
    x += (r[j]![0]! + r[i]![0]!) * f; y += (r[j]![1]! + r[i]![1]!) * f; a += f;
  }
  if (!a) return [r[0]![1]!, r[0]![0]!];
  return [y / (3 * a), x / (3 * a)];
}
interface PrefLabel { lat: number; lng: number; jp: string; kana: string; area: number }
function prefLabels(): PrefLabel[] {
  return JAPON.features.map((f: Feature<Polygon | MultiPolygon, { jp: string; kana: string }>) => {
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    let best = polys[0]![0]!, bestA = 0;
    for (const p of polys) { const a = ringArea(p[0]!); if (a > bestA) { bestA = a; best = p[0]!; } }
    const [lat, lng] = ringCentroid(best);
    return { lat, lng, jp: f.properties.jp, kana: f.properties.kana, area: bestA };
  }).sort((a, b) => b.area - a.area);
}

interface Group { ids: string[]; pins: Pin[]; lat: number; lng: number; key: string }

export class VoyageMap {
  readonly map: L.Map;
  private el: HTMLElement;
  private h: MapHandlers;
  private pins: Pin[] = [];
  private selected: string | null = null;
  private trip = false;
  private aerial = false;
  private markers = L.layerGroup();
  private pale: L.TileLayer;
  private photo: L.TileLayer;
  private route: L.LayerGroup = L.layerGroup();
  private prefMarkers: { m: L.Marker; l: PrefLabel }[] = [];
  /** pour chaque lieu, la position de la bulle (ou de l'épingle) qui le portait au dernier dessin */
  private lastPos = new Map<string, L.LatLng>();
  private lastZoom = -1;
  private ro: ResizeObserver | null = null;

  constructor(el: HTMLElement, h: MapHandlers) {
    this.el = el; this.h = h;
    const map = this.map = L.map(el, {
      zoomControl: false, attributionControl: true, minZoom: 4, maxZoom: 17, zoomSnap: 0.25, zoomDelta: 1,
      wheelPxPerZoomLevel: 110, maxBounds: L.latLngBounds(JAPAN_MAX), maxBoundsViscosity: 0.9, bounceAtZoomLimits: false,
      worldCopyJump: false, keyboard: true,
    });
    map.attributionControl.setPrefix(false).addAttribution(GSI_ATTR);

    for (const [name, z] of [["vy-land", 200], ["vy-tiles", 250], ["vy-route", 390], ["vy-labels", 420]] as const) {
      const p = map.createPane(name);
      p.style.zIndex = String(z);
      if (name !== "vy-route") p.style.pointerEvents = "none";
    }

    /* fond vectoriel : les préfectures, en SVG pour être colorées par la feuille de style (thème clair ou sombre) */
    /* (les options passent aux polygones : smoothFactor simplifie les côtes selon le zoom) */
    const landOpts = {
      pane: "vy-land", interactive: false, smoothFactor: 1.4,
      renderer: L.svg({ pane: "vy-land", padding: 0.6 }),
      style: (f?: { properties: { region: string } }) => ({ className: "vy-pref vy-r-" + (f ? f.properties.region : ""), weight: 0.8 }),
    };
    L.geoJSON(JAPON, landOpts as L.GeoJSONOptions).addTo(map);

    /* tuiles du GSI : jamais bloquantes (une tuile en erreur est simplement cachée) */
    const hideBroken = (e: L.TileErrorEvent) => { (e.tile as HTMLElement).style.visibility = "hidden"; };
    this.pale = L.tileLayer(PALE, { pane: "vy-tiles", minZoom: 5, maxZoom: 17, maxNativeZoom: 18, className: "vy-pale", crossOrigin: false, keepBuffer: 1 });
    this.photo = L.tileLayer(PHOTO, { pane: "vy-tiles", minZoom: 2, maxZoom: 17, maxNativeZoom: 18, className: "vy-photo", keepBuffer: 1 });
    /* sans internet : aucune tuile n'arrive, on garde alors les noms des préfectures à tous les zooms */
    let gotTile = false;
    const onErr = (e: L.TileErrorEvent) => { hideBroken(e); if (!gotTile && !el.classList.contains("vy-notiles")) { el.classList.add("vy-notiles"); this.placePrefLabels(); } };
    const onLoad = () => { if (!gotTile) { gotTile = true; el.classList.remove("vy-notiles"); } };
    for (const t of [this.pale, this.photo]) { t.on("tileerror", onErr); t.on("tileload", onLoad); }

    /* noms des régions et des préfectures */
    for (const r of REGIONS) {
      L.marker(r.label, {
        pane: "vy-labels", interactive: false, keyboard: false,
        icon: L.divIcon({ className: "vy-lb vy-lb-r", iconSize: [0, 0], html: '<span lang="ja"><ruby>' + esc(r.jp) + "<rt>" + esc(r.kana) + "</rt></ruby><small>" + esc(r.fr) + "</small></span>" }),
      }).addTo(map);
    }
    for (const l of prefLabels()) {
      const m = L.marker([l.lat, l.lng], {
        pane: "vy-labels", interactive: false, keyboard: false,
        icon: L.divIcon({ className: "vy-lb vy-lb-p", iconSize: [0, 0], html: '<span lang="ja"><ruby>' + esc(l.jp) + "<rt>" + esc(l.kana) + "</rt></ruby></span>" }),
      }).addTo(map);
      this.prefMarkers.push({ m, l });
    }

    this.route.addTo(map);
    this.markers.addTo(map);
    this.fitMinZoom();
    map.fitBounds(L.latLngBounds(JAPAN), { animate: false });

    map.on("zoom", () => this.zoomClasses());
    map.on("zoomend", () => { this.updateTiles(); this.render(); this.placePrefLabels(); });
    map.on("moveend", () => this.placePrefLabels());
    this.zoomClasses(); this.updateTiles(); this.render(); this.placePrefLabels();

    if (typeof ResizeObserver !== "undefined") {
      let raf = 0;
      this.ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { map.invalidateSize({ pan: false }); this.fitMinZoom(); }); });
      this.ro.observe(el);
    }
  }

  destroy(): void {
    this.ro?.disconnect();
    this.map.remove();
  }

  /** Zoom minimal : celui qui montre tout le pays. */
  private fitMinZoom(): void {
    const s = this.map.getSize();
    if (!s.x || !s.y) return;
    const z = Math.floor(this.map.getBoundsZoom(L.latLngBounds(JAPAN), false, L.point(16, 16)) * 4) / 4;
    this.map.setMinZoom(Math.max(2, Math.min(z, 6)));
  }

  private zoomClasses(): void {
    const z = this.map.getZoom(), c = this.el.classList;
    c.toggle("vy-zr", z < Z_PREF);
    c.toggle("vy-zp", z >= Z_PREF && z < Z_TILES_FULL + 0.2);
    c.toggle("vy-zn", z >= Z_NAMES);
    const op = this.aerial ? 1 : Math.max(0, Math.min(1, (z - Z_TILES) / (Z_TILES_FULL - Z_TILES)));
    this.map.getPane("vy-tiles")!.style.opacity = String(op);
    c.toggle("vy-tiled", op > 0.5);
  }

  private updateTiles(): void {
    const z = this.map.getZoom();
    const wantPale = !this.aerial && z >= Z_TILES - 0.3, wantPhoto = this.aerial;
    if (wantPale !== this.map.hasLayer(this.pale)) { if (wantPale) this.pale.addTo(this.map); else this.pale.remove(); }
    if (wantPhoto !== this.map.hasLayer(this.photo)) { if (wantPhoto) this.photo.addTo(this.map); else this.photo.remove(); }
    this.zoomClasses();
  }

  setAerial(on: boolean): void {
    if (this.aerial === on) return;
    this.aerial = on;
    this.el.classList.toggle("vy-aerial", on);
    this.updateTiles();
  }

  /** Masque les noms de préfectures qui se chevauchent (les plus grandes gardent leur nom). */
  private placePrefLabels(): void {
    if (!this.el.classList.contains("vy-zp") && !this.el.classList.contains("vy-notiles")) return;
    const boxes: [number, number, number, number][] = [];
    const size = this.map.getSize();
    for (const { m, l } of this.prefMarkers) {
      const p = this.map.latLngToContainerPoint([l.lat, l.lng]);
      const w = l.jp.length * 14 + 10, hgt = 30;
      const b: [number, number, number, number] = [p.x - w / 2, p.y - hgt / 2, p.x + w / 2, p.y + hgt / 2];
      const off = p.x < -60 || p.y < -30 || p.x > size.x + 60 || p.y > size.y + 30;
      const hit = !off && boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      if (!hit && !off) boxes.push(b);
      m.getElement()?.classList.toggle("vy-hid", hit);
    }
  }

  /* ---------- épingles ---------- */
  setPins(pins: Pin[], selected: string | null, trip: boolean): void {
    this.pins = pins; this.selected = selected; this.trip = trip;
    this.render();
  }

  private groups(): Group[] {
    const z = this.map.getZoom();
    const pts = this.pins.map(p => ({ p, xy: this.map.project([p.lat, p.lng], z) }));
    /* 1. regroupement glouton : le lieu ouvert n'est jamais regroupé ; les autres du nord au sud (résultat stable) */
    pts.sort((a, b) => (a.p.id === this.selected ? -1 : b.p.id === this.selected ? 1 : b.p.lat - a.p.lat || (a.p.id < b.p.id ? -1 : 1)));
    interface G { mem: { p: Pin; xy: L.Point }[]; x: number; y: number; sel: boolean }
    const used = new Set<number>(), gs: G[] = [];
    for (let i = 0; i < pts.length; i++) {
      if (used.has(i)) continue;
      used.add(i);
      const seed = pts[i]!, mem = [seed], sel = seed.p.id === this.selected;
      /* voyage en cours : pas de regroupement d'office, seulement si des étapes se chevauchent (étape 2) */
      if (!sel && !this.trip) {
        for (let j = i + 1; j < pts.length; j++) {
          if (used.has(j) || pts[j]!.p.id === this.selected) continue;
          if (seed.xy.distanceTo(pts[j]!.xy) < CLUSTER_R) { used.add(j); mem.push(pts[j]!); }
        }
      }
      gs.push({ mem, x: 0, y: 0, sel });
    }
    const center = (g: G) => { let x = 0, y = 0; for (const m of g.mem) { x += m.xy.x; y += m.xy.y; } g.x = x / g.mem.length; g.y = y / g.mem.length; };
    /* emprise à l'écran : une épingle monte au-dessus de son point, une bulle est centrée dessus */
    const box = (g: G): [number, number, number, number] => {
      if (g.mem.length === 1) return [g.x - 21, g.y - 50, g.x + 21, g.y + 4];
      const r = (this.trip ? 50 : clusterSize(g.mem.length)) / 2 + 2;
      return [g.x - r, g.y - r, g.x + r, g.y + r];
    };
    gs.forEach(center);
    /* 2. aucune bulle ni épingle ne doit en recouvrir une autre : on fusionne tant qu'il reste un chevauchement */
    for (let guard = 0; guard < 200; guard++) {
      let hit: [number, number] | null = null;
      for (let a = 0; a < gs.length && !hit; a++) {
        const A = box(gs[a]!);
        for (let b = a + 1; b < gs.length; b++) {
          if (gs[a]!.sel || gs[b]!.sel) continue;
          const B = box(gs[b]!);
          if (A[0] < B[2] && A[2] > B[0] && A[1] < B[3] && A[3] > B[1]) { hit = [a, b]; break; }
        }
      }
      if (!hit) break;
      const [a, b] = hit;
      gs[a]!.mem.push(...gs[b]!.mem);
      gs.splice(b, 1);
      center(gs[a]!);
    }
    return gs.map(g => {
      if (g.mem.length === 1) { const p = g.mem[0]!.p; return { ids: [p.id], pins: [p], lat: p.lat, lng: p.lng, key: p.id }; }
      const c = this.map.unproject([g.x, g.y], z);
      const ids = g.mem.map(m => m.p.id).sort();
      return { ids, pins: g.mem.map(m => m.p), lat: c.lat, lng: c.lng, key: "c:" + ids.join(",") };
    });
  }

  private render(): void {
    const z = this.map.getZoom(), zoomedIn = this.lastZoom >= 0 && z > this.lastZoom + 0.01, zoomedOut = this.lastZoom >= 0 && z < this.lastZoom - 0.01;
    const groups = this.groups();
    this.markers.clearLayers();
    const nextPos = new Map<string, L.LatLng>();
    for (const g of groups) {
      const ll = L.latLng(g.lat, g.lng);
      for (const id of g.ids) nextPos.set(id, ll);
      /* d'où vient ce groupe ? une épingle qui sort d'une bulle part de la position de la bulle */
      let from: L.LatLng | null = null;
      if (zoomedIn) { const prev = this.lastPos.get(g.ids[0]!); if (prev && !prev.equals(ll, 1e-9)) from = prev; }
      const m = g.ids.length === 1 ? this.pinMarker(g.pins[0]!, ll, from, zoomedIn || zoomedOut) : this.clusterMarker(g, ll, zoomedIn || zoomedOut);
      this.markers.addLayer(m);
    }
    this.lastPos = nextPos;
    this.lastZoom = z;
  }

  private pinMarker(p: Pin, ll: L.LatLng, from: L.LatLng | null, pop: boolean): L.Marker {
    const k = kindOf(p.kind), sel = p.id === this.selected;
    let style = "--k:" + k.color + ";";
    let cls = "vy-pin-in";
    if (from) {
      const a = this.map.latLngToLayerPoint(from), b = this.map.latLngToLayerPoint(ll);
      style += "--dx:" + Math.round(a.x - b.x) + "px;--dy:" + Math.round(a.y - b.y) + "px;";
      cls += " split";
    } else if (pop) cls += " pop";
    const body = p.num != null ? '<b class="vy-pin-n">' + p.num + "</b>" : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + k.icon + '"/></svg>';
    const html = '<div class="' + cls + '" style="' + style + '"><span class="vy-pin-b">' + body + "</span>"
      + (p.visited ? '<span class="vy-pin-v" lang="ja">済</span>' : "")
      + '<span class="vy-pin-lb" lang="ja">' + esc(p.jp) + "</span></div>";
    const m = L.marker(ll, {
      icon: L.divIcon({ className: "vy-pin" + (sel ? " sel" : "") + (p.visited ? " vis" : "") + (p.num != null ? " num" : ""), iconSize: [0, 0], html }),
      keyboard: true, riseOnHover: true, zIndexOffset: sel ? 2000 : p.num != null ? 500 : 0, title: "",
    });
    m.on("click", () => this.h.select(p.id));
    m.on("add", () => {
      const el = m.getElement();
      if (el) { el.setAttribute("aria-label", p.label); el.removeAttribute("title"); }
    });
    return m;
  }

  private clusterMarker(g: Group, ll: L.LatLng, pop: boolean): L.Marker {
    const n = g.pins.length;
    if (g.pins.every(p => p.num != null)) {
      /* étapes d'un voyage trop proches : une seule pastille « 5–7 » */
      const nums = g.pins.map(p => p.num!).sort((a, b) => a - b);
      const consec = nums.every((v, i) => !i || v === nums[i - 1]! + 1);
      const txt = consec ? nums[0] + "–" + nums[nums.length - 1] : nums.join("·");
      const html = '<div class="vy-cl-in vy-cl-trip' + (pop ? " pop" : "") + '"><b>' + txt + "</b></div>";
      const m = L.marker(ll, { icon: L.divIcon({ className: "vy-cl", iconSize: [0, 0], html }), keyboard: true, zIndexOffset: 1000 });
      m.on("click", () => this.zoomOnGroup(g));
      m.on("add", () => m.getElement()?.setAttribute("aria-label", "Étapes " + nums.join(", ") + " regroupées. Zoomer."));
      return m;
    }
    /* l'anneau montre les genres des lieux regroupés */
    const count = new Map<string, number>();
    for (const p of g.pins) count.set(kindOf(p.kind).color, (count.get(kindOf(p.kind).color) || 0) + 1);
    let acc = 0;
    const stops: string[] = [];
    for (const [c, v] of count) { const a = (acc / n) * 360, b = ((acc + v) / n) * 360; stops.push(c + " " + a.toFixed(1) + "deg " + b.toFixed(1) + "deg"); acc += v; }
    const done = g.pins.filter(p => p.visited).length;
    const size = n >= 20 ? "xl" : n >= 8 ? "l" : "m";
    const html = '<div class="vy-cl-in ' + size + (pop ? " pop" : "") + '" style="--ring:conic-gradient(' + stops.join(",") + ')"><b>' + n + "</b>"
      + (done ? '<span class="vy-cl-v" lang="ja">済' + (done > 1 ? done : "") + "</span>" : "") + "</div>";
    const m = L.marker(ll, { icon: L.divIcon({ className: "vy-cl", iconSize: [0, 0], html }), keyboard: true, riseOnHover: true, zIndexOffset: 1000 });
    m.on("click", () => this.zoomOnGroup(g));
    m.on("add", () => m.getElement()?.setAttribute("aria-label", n + " lieux regroupés : " + g.pins.map(p => p.jp).join("、") + ". Zoomer."));
    return m;
  }

  private zoomOnGroup(g: Group): void {
    const b = L.latLngBounds(g.pins.map(p => [p.lat, p.lng] as [number, number]));
    const z = this.map.getZoom();
    let target = this.map.getBoundsZoom(b, false, L.point(140, 160));
    target = Math.min(17, Math.max(target, z + 1));
    const anim = !reducedMotion();
    this.map.flyTo(b.getCenter(), target, { animate: anim, duration: 0.6 });
  }

  /* ---------- itinéraire ---------- */
  setRoute(pts: [number, number][] | null): void {
    this.route.clearLayers();
    if (!pts || pts.length < 2) return;
    const r = L.svg({ pane: "vy-route" });
    L.polyline(pts, { pane: "vy-route", renderer: r, className: "vy-route-halo", interactive: false, weight: 9 }).addTo(this.route);
    L.polyline(pts, { pane: "vy-route", renderer: r, className: "vy-route-line", interactive: false, weight: 3.5, dashArray: "2 9" }).addTo(this.route);
  }

  /* ---------- déplacements ---------- */
  /** Vole vers un point, en le plaçant au centre de la zone visible (décalée par le panneau du lieu). */
  flyTo(lat: number, lng: number, opts: { zoom?: number; dx?: number; dy?: number; animate?: boolean } = {}): void {
    const map = this.map, cur = map.getZoom();
    const zoom = opts.zoom ?? Math.min(15, Math.max(cur, 12.5));
    const c = map.unproject(map.project([lat, lng], zoom).add([opts.dx || 0, opts.dy || 0]), zoom);
    const anim = opts.animate !== false && !reducedMotion();
    if (!anim) { map.setView(c, zoom, { animate: false }); return; }
    const far = map.getCenter().distanceTo(c) > 40000 || Math.abs(cur - zoom) > 2.5;
    if (far) map.flyTo(c, zoom, { duration: Math.min(2.2, 1.1 + Math.abs(cur - zoom) * 0.08) });
    else map.setView(c, zoom, { animate: true });
  }

  /** Cadre une zone (région, itinéraire, tout le pays) en laissant de la place aux panneaux. */
  fit(b: BoundsTuple | [number, number][], pad: { top: number; right: number; bottom: number; left: number }, opts: { animate?: boolean; maxZoom?: number } = {}): void {
    const bounds = L.latLngBounds(b as L.LatLngExpression[]);
    const o: L.FitBoundsOptions = { paddingTopLeft: L.point(pad.left, pad.top), paddingBottomRight: L.point(pad.right, pad.bottom), maxZoom: opts.maxZoom ?? 15 };
    if (opts.animate === false || reducedMotion()) this.map.fitBounds(bounds, { ...o, animate: false });
    else this.map.flyToBounds(bounds, { ...o, duration: 1.1 });
  }

  zoomBy(d: number): void { this.map.setZoom(this.map.getZoom() + d, { animate: !reducedMotion() }); }
}
