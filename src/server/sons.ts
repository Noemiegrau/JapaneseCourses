/* sons.ts — la liste des sons enregistrés (dossier audio/) et leur « révision ».

   Les sons sont servis avec une longue durée de cache (un an, « immutable ») : un fichier refait sous le même nom
   resterait donc inaudible sur les appareils qui ont déjà l'ancien. La révision change dès qu'un fichier est ajouté,
   retiré ou refait ; le client l'ajoute à l'adresse de chaque son (…/audio/21526383.m4a?v=<révision>).
   Sert au serveur (/api/audio) et à la publication de la démonstration (audio/index.json). */
import fs from "node:fs";
import path from "node:path";

export interface AudioList { ids: string[]; rev: string }

export function listAudio(dir: string): AudioList {
  let names: string[];
  try { names = fs.readdirSync(dir).filter(f => /^[0-9a-f]{8}\.m4a$/.test(f)).sort(); } catch { names = []; }
  let h = 0x811c9dc5;
  const mix = (s: string): void => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } };
  for (const f of names) {
    let sig = "?";
    try { const st = fs.statSync(path.join(dir, f)); sig = st.size + ":" + Math.round(st.mtimeMs); } catch { /* disparu entre-temps */ }
    mix(f + ":" + sig + ";");
  }
  return { ids: names.map(f => f.slice(0, 8)), rev: h.toString(36) };
}
