/* audio.ts — le son : clips préenregistrés (audio/<id>.m4a), synthèse vocale du navigateur en secours, cloche du minuteur.

   Règles iPhone (Safari) :
   - le son ne démarre que dans un geste (toucher, clic, touche) : Snd.play() doit être appelé directement dans le
     gestionnaire d'événement, jamais après un « await » ;
   - aux premiers gestes, on fait jouer un silence aux deux lecteurs (voix et cloche) : ils restent ensuite autorisés ;
   - la promesse de Snd.play() se termine toujours (fin, erreur, interruption, ou délai de garde).

   API :
     Snd.play(texte, { el? }) → Promise<boolean>   joue un texte japonais (true si la lecture est allée au bout) ;
                                                     « el » reçoit la classe « playing » pendant la lecture
     Snd.stop()                                     coupe la lecture en cours (sa promesse se termine à false)
     Snd.preload([textes])                          met en cache les prochains sons
     Snd.has(texte) / Snd.count()                   un son enregistré existe ? / combien de sons enregistrés
     Snd.bell()                                     la cloche
     Snd.alarm(ms) → Alarm                          silence de « ms » puis cloche, joué par le lecteur de la cloche :
                                                     sonne même si l'iPhone se verrouille entre-temps
     useAudioCount()                                nombre de sons enregistrés (-1 tant que la liste n'est pas arrivée)
     Tout clic sur un élément portant data-say="…" le prononce (voir installSayHandlers, appelé par App). */
import { useSyncExternalStore } from "react";
import { audioId, sayKey } from "../shared/core.ts";
import { store } from "./store.ts";
import { STATIC, asset } from "./env.ts";

/* ---------- petits fichiers WAV fabriqués sur place ---------- */
function wavBytes(n: number, sr: number, bits: 8 | 16, sample: (i: number) => number): Uint8Array {
  const bps = bits / 8, b = new Uint8Array(44 + n * bps), v = new DataView(b.buffer);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * bps, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * bps, true); v.setUint16(32, bps, true); v.setUint16(34, bits, true); w(36, "data"); v.setUint32(40, n * bps, true);
  if (bits === 16) for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample(i))) * 32767, true);
  else for (let i = 0; i < n; i++) { const s = sample(i); b[44 + i] = s === 0 ? 128 : Math.round(128 + Math.max(-1, Math.min(1, s)) * 127); }
  return b;
}
function dataURI(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return "data:audio/wav;base64," + btoa(s);
}
/** la cloche : deux sinus amortis */
const bellAt = (t: number): number =>
  t < 0 ? 0 : 0.5 * Math.exp(-4.5 * t) * (Math.sin(2 * Math.PI * 880 * t) + 0.5 * Math.sin(2 * Math.PI * 1320 * t) * (t > 0.12 ? 1 : 0)) * Math.min(1, t * 200);
const BELL_S = 0.9;
const SIL = dataURI(wavBytes(1200, 22050, 16, () => 0));
const BELL = dataURI(wavBytes(Math.round(22050 * BELL_S), 22050, 16, i => bellAt(i / 22050)));

/* ---------- état ---------- */
const http = typeof location !== "undefined" && /^https?:$/.test(location.protocol);
const el = new Audio(), bellEl = new Audio();
el.preload = "auto";
/** identifiants des sons enregistrés ; null tant que le serveur n'a pas répondu */
let ids: Set<string> | null = null;
const idListeners = new Set<() => void>();
const ready = new Map<string, string>(), loading = new Map<string, Promise<string>>();
let token = 0, curEl: Element | null = null, curDone: ((ok: boolean) => void) | null = null, unlockN = 0;
let voice: SpeechSynthesisVoice | null = null;

function pickVoice(): void {
  try {
    const vs = speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang));
    voice = vs.find(v => /premium|enhanced/i.test(v.name)) || vs.find(v => v.localService) || vs[0] || null;
  } catch { voice = null; }
}

/* iOS n'autorise le son qu'après un vrai geste : aux premiers gestes, on fait jouer un silence aux deux lecteurs. */
function unlock(): void {
  if (unlockN >= 3) return;
  unlockN++;
  try { const n = navigator as Navigator & { audioSession?: { type: string } }; if (n.audioSession) n.audioSession.type = "playback"; } catch { /* pas d'audioSession : rien à faire */ }
  for (const a of [el, bellEl]) {
    if (!a.paused && a.currentSrc) continue;
    if (a === bellEl && alarmOwner) continue;
    try { a.src = SIL; const p = a.play(); if (p) p.catch(() => { /* refusé : un prochain geste réessaiera */ }); } catch { /* idem */ }
  }
}

/* révision des sons : ajoutée à leur adresse, pour qu'un son refait remplace l'ancien gardé en cache par l'appareil.
   Le serveur donne la sienne avec la liste ; d'ici là, une valeur fixe (à augmenter quand des sons sont refaits). */
let rev = "2";
const urlOf = (key: string): string | null => {
  const id = audioId(key);
  const u = asset("audio/" + id + ".m4a") + "?v=" + rev;
  if (ids === null) return http ? u : null;    // liste pas encore arrivée : on tente quand même
  return ids.has(id) ? u : null;
};
function load(key: string): Promise<string | null> {
  const u = ids ? urlOf(key) : null;
  if (!u || !http) return Promise.resolve(u);
  const r = ready.get(u);
  if (r) return Promise.resolve(r);
  let p = loading.get(u);
  if (!p) {
    p = fetch(u).then(res => { if (!res.ok) throw new Error(String(res.status)); return res.blob(); })
      .then(b => URL.createObjectURL(/^audio\//.test(b.type) ? b : new Blob([b], { type: "audio/mp4" })))
      .catch(() => u)
      .then(x => { ready.set(u, x); loading.delete(u); return x; });
    loading.set(u, p);
  }
  return p;
}
function preload(list: readonly unknown[]): void {
  for (const t of list) { const k = sayKey(t); if (k) void load(k); }
}

function stop(): void {
  token++;
  try { el.onended = null; el.onerror = null; el.onloadedmetadata = null; el.pause(); } catch { /* lecteur indisponible */ }
  try { if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); } catch { /* pas de synthèse */ }
  if (curEl) { curEl.classList.remove("playing"); curEl = null; }
  if (curDone) { const d = curDone; curDone = null; d(false); }   // la lecture interrompue se termine (à false)
}

const slow = (): boolean => store.get().prefs.slow;

/* synthèse du navigateur : seulement si le fichier manque */
function tts(key: string, my: number, done: (ok: boolean) => void, arm: (ms: number) => void): void {
  try {
    if (typeof speechSynthesis === "undefined" || typeof SpeechSynthesisUtterance === "undefined") { done(false); return; }
    const u = new SpeechSynthesisUtterance(key);
    u.lang = "ja-JP"; u.rate = slow() ? 0.6 : 0.9;
    if (voice) u.voice = voice;
    u.onend = () => done(true);
    u.onerror = () => done(false);
    /* Safari oublie parfois « end » : délai de garde selon la longueur du texte */
    arm(4000 + key.length * (slow() ? 450 : 300));
    window.setTimeout(() => { if (my === token) speechSynthesis.speak(u); else done(false); }, 70);
  } catch { done(false); }
}

/** Joue un texte japonais. Résout à true quand la lecture est allée au bout, à false sinon (jamais en attente). */
/** `alt` : ce que la voix de l'appareil doit lire s'il n'y a pas de son enregistré (par exemple la lecture en kana). */
function play(raw: unknown, opt: { el?: Element | null; alt?: string } = {}): Promise<boolean> {
  const key = sayKey(raw);
  stop();
  const my = token;
  return new Promise<boolean>(res => {
    if (!key) { res(false); return; }
    let fin = false, guard = 0, fellBack = false;
    const done = (ok: boolean) => {
      if (fin) return;
      fin = true;
      clearTimeout(guard);
      if (curDone === done) curDone = null;
      if (my === token) {
        el.onended = null; el.onerror = null; el.onloadedmetadata = null;
        if (curEl) { curEl.classList.remove("playing"); curEl = null; }
      }
      res(ok && my === token);
    };
    const arm = (ms: number) => {
      clearTimeout(guard);
      guard = window.setTimeout(() => {
        if (my === token) { try { el.pause(); } catch { /* rien */ } try { speechSynthesis.cancel(); } catch { /* rien */ } }
        done(false);
      }, ms);
    };
    const fallback = () => { if (fellBack || fin) return; fellBack = true; el.onerror = null; tts(sayKey(opt.alt) || key, my, done, arm); };
    curDone = done;
    if (opt.el) { curEl = opt.el; curEl.classList.add("playing"); }
    const u = urlOf(key);
    if (!u) { fallback(); return; }
    const start = (src: string) => {
      if (my !== token) { done(false); return; }
      const rate = slow() ? 0.72 : 1;
      el.onended = () => done(true);
      el.onerror = fallback;
      /* garde : le temps de charger, puis la durée réelle du son dès qu'elle est connue */
      el.onloadedmetadata = () => { if (my === token && isFinite(el.duration) && el.duration > 0) arm(el.duration / rate * 1000 + 2500); };
      arm(10000);
      try {
        el.src = src; el.defaultPlaybackRate = rate; el.playbackRate = rate;
        const m = el as unknown as Record<string, unknown>;
        if ("preservesPitch" in el) m.preservesPitch = true; else if ("webkitPreservesPitch" in el) m.webkitPreservesPitch = true;
        const p = el.play();
        if (p) p.catch((err: unknown) => { if (my === token && err instanceof DOMException && err.name === "NotAllowedError") done(false); });
      } catch { fallback(); }
    };
    /* toujours démarrer dans le geste : depuis le cache si le son y est, sinon directement depuis le serveur */
    const cached = ready.get(u);
    if (http && cached) start(cached);
    else { start(u); if (http && ids) void load(key); }
  });
}

function bell(): void {
  if (alarmOwner) alarmOwner.stop();
  try { bellEl.src = BELL; bellEl.currentTime = 0; const p = bellEl.play(); if (p) p.catch(() => { /* refusé */ }); } catch { /* lecteur indisponible */ }
}

/* ---------- alarme : silence puis cloche, dans un seul fichier ---------- */
export interface Alarm {
  /** arrête l'alarme (pause, remise à zéro, écran quitté) */
  stop(): void;
  /** vrai si la cloche de cette alarme ne sonnera pas d'elle-même : lecture refusée, erreur, ou lecteur repris
      par un autre son avant la fin. Faux pendant la lecture et une fois la cloche jouée jusqu'au bout. */
  failed(): boolean;
}
let alarmOwner: Alarm | null = null;
/** Lance, dans le geste de l'utilisateur, un fichier fait de « ms » de silence suivis de la cloche.
    Le lecteur audio continue quand l'iPhone se verrouille, contrairement aux minuteurs JavaScript. */
function alarm(ms: number): Alarm {
  if (alarmOwner) alarmOwner.stop();
  const sr = 8000, lead = Math.max(0, ms) / 1000, n = Math.round(sr * (lead + BELL_S));
  const bytes = wavBytes(n, sr, 8, i => bellAt(i / sr - lead));
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "audio/wav" }));
  let status: "play" | "done" | "failed" = "play";
  const release = () => { window.setTimeout(() => URL.revokeObjectURL(url), 1000); };
  const me: Alarm = {
    stop() {
      if (alarmOwner === me) { alarmOwner = null; try { bellEl.onerror = null; bellEl.onended = null; bellEl.pause(); } catch { /* rien */ } }
      if (status === "play") status = "failed";
      release();
    },
    failed: () => status === "failed" || (status === "play" && alarmOwner !== me),
  };
  alarmOwner = me;
  try {
    bellEl.onerror = () => { if (alarmOwner === me) status = "failed"; };
    bellEl.onended = () => { if (alarmOwner === me) { alarmOwner = null; status = "done"; release(); } };
    bellEl.src = url; bellEl.currentTime = 0;
    const p = bellEl.play();
    if (p) p.catch(() => { if (status === "play") status = "failed"; });
  } catch { status = "failed"; }
  return me;
}

/* ---------- liste des sons enregistrés ---------- */
let idsAsked = false;
export function loadAudioIds(): void {
  if (idsAsked || !http) return;
  idsAsked = true;
  /* sans serveur, la liste est un fichier préparé à la publication */
  fetch(STATIC ? asset("audio/index.json") : "/api/audio", { cache: "no-store" })
    .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((j: unknown) => {
      const list = j && typeof j === "object" && Array.isArray((j as { ids?: unknown }).ids) ? (j as { ids: unknown[] }).ids : [];
      const v = (j as { rev?: unknown } | null)?.rev;
      if (typeof v === "string" && /^[0-9a-z]{1,16}$/.test(v)) rev = v;
      ids = new Set(list.filter((x): x is string => typeof x === "string" && /^[0-9a-f]{8}$/.test(x)));
      idListeners.forEach(l => l());
    })
    .catch(() => { idsAsked = false; });
}
const subscribeIds = (l: () => void): (() => void) => { idListeners.add(l); return () => { idListeners.delete(l); }; };
export const useAudioCount = (): number => useSyncExternalStore(subscribeIds, () => (ids ? ids.size : -1));

/* ---------- écouteurs globaux ---------- */
let installed = false;
/** À appeler une fois : déverrouillage du son au premier geste, et lecture de tout élément [data-say] touché. */
export function installSayHandlers(): void {
  if (installed || typeof document === "undefined") return;
  installed = true;
  for (const t of ["touchend", "click", "keydown"]) document.addEventListener(t, unlock, { capture: true, passive: true });
  try { pickVoice(); speechSynthesis.addEventListener("voiceschanged", pickVoice); } catch { /* pas de synthèse */ }
  document.addEventListener("click", e => {
    const t = e.target instanceof Element ? e.target : null;
    const s = t && t.closest("[data-say]");
    if (s && !s.hasAttribute("data-nosay") && !(s instanceof HTMLButtonElement && s.disabled)) void play(s.getAttribute("data-say"), { el: s });
  });
  document.addEventListener("keydown", e => {
    const t = e.target;
    if ((e.key === "Enter" || e.key === " ") && !e.repeat && t instanceof Element && t.matches("[data-say][role=button]")) {
      e.preventDefault();
      void play(t.getAttribute("data-say"), { el: t });
    }
  });
}

export const Snd = {
  play, stop, preload, bell, alarm,
  has: (raw: unknown): boolean => { const k = sayKey(raw); return !!k && !!ids && ids.has(audioId(k)); },
  count: (): number => (ids ? ids.size : 0),
};
