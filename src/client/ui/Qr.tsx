/* Qr.tsx — QR code (mode octets, correction L, versions 1 à 5 : jusqu'à 106 octets), dessiné en SVG.
   <Qr text="http://mac.local:8090/" />   (rien si le texte est trop long) */
import { useMemo } from "react";

export function qrMatrix(text: string): boolean[][] | null {
  const data = Array.from(new TextEncoder().encode(text));
  const V: ({ d: number; e: number } | null)[] = [null, { d: 19, e: 7 }, { d: 34, e: 10 }, { d: 55, e: 15 }, { d: 80, e: 20 }, { d: 108, e: 26 }];
  let v = 1;
  while (v <= 5 && data.length > V[v]!.d - 2) v++;
  if (v > 5) return null;
  const n = 17 + 4 * v, nd = V[v]!.d, ne = V[v]!.e;
  const bits: number[] = [];
  const put = (val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(data.length, 8); data.forEach(b => put(b, 8));
  for (let i = 0; i < 4 && bits.length < nd * 8; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const cw: number[] = [];
  for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let p = 0xEC; cw.length < nd; p ^= 0xEC ^ 0x11) cw.push(p);
  /* Reed-Solomon sur GF(256) */
  const mul = (x: number, y: number) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const gen: number[] = new Array<number>(ne).fill(0); gen[ne - 1] = 1;
  let root = 1;
  for (let i = 0; i < ne; i++) { for (let j = 0; j < ne; j++) { gen[j] = mul(gen[j]!, root); if (j + 1 < ne) gen[j]! ^= gen[j + 1]!; } root = mul(root, 2); }
  const rem: number[] = new Array<number>(ne).fill(0);
  for (const b of cw) { const f = b ^ rem.shift()!; rem.push(0); gen.forEach((g, i) => { rem[i]! ^= mul(g, f); }); }
  const all = cw.concat(rem);
  const M = Array.from({ length: n }, () => new Array<boolean>(n).fill(false)), F = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const setF = (x: number, y: number, on: boolean) => { if (x < 0 || y < 0 || x >= n || y >= n) return; M[y]![x] = on; F[y]![x] = true; };
  for (let i = 0; i < n; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]] as const) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); setF(cx + dx, cy + dy, d !== 2 && d !== 4); }
  if (v >= 2) { const a = n - 7; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(a + dx, a + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
  const fmtBits = (mask: number) => { const d = (1 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); return ((d << 10) | r) ^ 0x5412; };
  const drawFmt = (mask: number) => {
    const b = fmtBits(mask), g = (i: number) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) setF(8, i, g(i));
    setF(8, 7, g(6)); setF(8, 8, g(7)); setF(7, 8, g(8));
    for (let i = 9; i < 15; i++) setF(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) setF(n - 1 - i, 8, g(i));
    for (let i = 8; i < 15; i++) setF(8, n - 15 + i, g(i));
    setF(8, n - 8, true);
  };
  drawFmt(0);
  let k = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - vert : vert;
      if (!F[y]![x] && k < all.length * 8) { M[y]![x] = ((all[k >>> 3]! >>> (7 - (k & 7))) & 1) === 1; k++; }
    }
  }
  const MASK: ((x: number, y: number) => boolean)[] = [(x, y) => (x + y) % 2 === 0, (_x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => (x * y) % 2 + (x * y) % 3 === 0, (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0];
  const applyMask = (m: number) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!F[y]![x] && MASK[m]!(x, y)) M[y]![x] = !M[y]![x]; };
  const penalty = () => {
    let p = 0, dark = 0;
    const line = (get: (a: number, b: number) => boolean) => {
      for (let a = 0; a < n; a++) {
        let run = 1;
        for (let b = 1; b <= n; b++) { if (b < n && get(a, b) === get(a, b - 1)) run++; else { if (run >= 5) p += run - 2; run = 1; } }
        for (let b = 0; b + 10 < n; b++) { let s = ""; for (let i = 0; i <= 10; i++) s += get(a, b + i) ? "1" : "0"; if (s === "10111010000" || s === "00001011101") p += 40; }
      }
    };
    line((y, x) => M[y]![x]!); line((x, y) => M[y]![x]!);
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) if (M[y]![x] === M[y]![x + 1] && M[y]![x] === M[y + 1]![x] && M[y]![x] === M[y + 1]![x + 1]) p += 3;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (M[y]![x]) dark++;
    return p + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
  };
  let best = 0, bestP = Infinity;
  for (let m = 0; m < 8; m++) { applyMask(m); drawFmt(m); const p = penalty(); if (p < bestP) { bestP = p; best = m; } applyMask(m); }
  applyMask(best); drawFmt(best);
  return M;
}

export function Qr({ text }: { text: string }) {
  const d = useMemo(() => {
    const M = qrMatrix(text);
    if (!M) return null;
    let s = "";
    for (let y = 0; y < M.length; y++) for (let x = 0; x < M.length; x++) if (M[y]![x]) s += "M" + x + " " + y + "h1v1h-1z";
    return { n: M.length, s };
  }, [text]);
  if (!d) return null;
  return (
    <svg viewBox={"0 0 " + d.n + " " + d.n} shapeRendering="crispEdges" role="img" aria-label="QR code de l'adresse">
      <path fill="#000" d={d.s} />
    </svg>
  );
}
