/* outline.ts — une silhouette simplifiée du Japon (tracé SVG), pour les petites cartes des voyages et du passeport.
   Coordonnées : x = longitude, y = −Mercator(latitude), en degrés. Calculée une seule fois, à la demande. */
import type { MultiPolygon, Polygon, Position } from "geojson";
import japonRaw from "./japon.json";
import { merc } from "./geo.ts";

type Pt = [number, number];
export const proj = (lat: number, lng: number): Pt => [lng, -merc(lat)];

function simplify(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = pts[a]!, [bx, by] = pts[b]!;
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    let best = -1, bestD = tol;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i]!;
      /* anneau fermé : premier et dernier points confondus, on mesure alors la distance au point */
      const d = len < 1e-9 ? Math.hypot(px - ax, py - ay) : Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
      if (d > bestD) { bestD = d; best = i; }
    }
    if (best > 0) { keep[best] = 1; stack.push([a, best], [best, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

let cache: string | null = null;
/** Le tracé (attribut d) de toutes les îles assez grandes, préfecture par préfecture. */
export function outlinePath(): string {
  if (cache) return cache;
  const fc = japonRaw as unknown as { features: { geometry: Polygon | MultiPolygon }[] };
  const parts: string[] = [];
  for (const f of fc.features) {
    const polys: Position[][][] = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of polys) {
      const ring = poly[0]!;
      let minx = 999, maxx = -999, miny = 999, maxy = -999;
      for (const p of ring) { minx = Math.min(minx, p[0]!); maxx = Math.max(maxx, p[0]!); miny = Math.min(miny, p[1]!); maxy = Math.max(maxy, p[1]!); }
      if ((maxx - minx) * (maxy - miny) < 0.004) continue;
      const s = simplify(ring.map(p => proj(p[1]!, p[0]!)), 0.025);
      if (s.length < 3) continue;
      parts.push("M" + s.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L") + "Z");
    }
  }
  cache = parts.join("");
  return cache;
}

/** viewBox (x y largeur hauteur) qui cadre ces points, avec une marge et une taille minimale (en degrés). */
export function viewBoxFor(pts: Pt[], min = 3, ratio = 1.6): string {
  if (!pts.length) pts = [proj(24, 123), proj(45.5, 146)];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  let w = Math.max(min, (x1 - x0) * 1.3), h = Math.max(min / ratio, (y1 - y0) * 1.3);
  if (w / h < ratio) w = h * ratio; else h = w / ratio;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return [cx - w / 2, cy - h / 2, w, h].map(v => v.toFixed(2)).join(" ");
}
