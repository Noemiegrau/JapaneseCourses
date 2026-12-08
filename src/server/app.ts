/* app.ts — l'application Express : l'API (/api/…), les sons (/audio/…), les photos (/photos/…) et l'interface compilée. */
import express from "express";
import type { NextFunction, Request, Response } from "express";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { checkEnvelope } from "../shared/actions.ts";
import type { Envelope } from "../shared/actions.ts";
import type { Store } from "./store.ts";

export const APP_ID = "japonais-90-jours";

export interface AppOptions {
  store: Store;
  /** dossier du projet (contient audio/, photos/ et dist/) */
  root: string;
  /** adresses à afficher pour les autres appareils */
  urls: () => string[];
  port: number;
  /** en développement, l'interface est servie par Vite */
  dev?: boolean;
}

/** Nom d'hôte acceptable : ce Mac, une adresse IP, ou un nom en .local. Refuse le reste (attaques par « DNS rebinding »). */
function hostOk(host: string | undefined): boolean {
  if (!host) return false;
  let name = host.trim().toLowerCase();
  if (name.startsWith("[")) name = name.slice(1, name.indexOf("]")); else name = name.replace(/:\d+$/, "");
  return name === "localhost" || name.endsWith(".local") || net.isIP(name) !== 0 || !name.includes(".");
}

export function createApp(opt: AppOptions): { app: express.Express; notify: () => void; closeStreams: () => void } {
  const { store } = opt;
  const app = express();
  app.disable("x-powered-by");
  app.set("etag", "strong");

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (!hostOk(req.headers.host)) { res.status(403).type("text/plain").send("Adresse non autorisée."); return; }
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });

  /* ---------- API ---------- */
  const api = express.Router();
  api.use((req, res, next) => {
    /* une autre page web ouverte sur ce Mac ne doit pas pouvoir écrire ici */
    const origin = req.headers.origin;
    if (origin) {
      let ok = false;
      try { ok = new URL(origin).host.toLowerCase() === String(req.headers.host).toLowerCase(); } catch { ok = false; }
      if (!ok) { res.status(403).json({ error: "origine refusée" }); return; }
    }
    if (req.method !== "GET" && req.method !== "HEAD" && !req.is("application/json")) { res.status(415).json({ error: "JSON attendu" }); return; }
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  api.use(express.json({ limit: "2mb" }));

  api.get("/info", (_req, res) => {
    res.json({ app: APP_ID, port: opt.port, urls: opt.urls() });
  });

  api.get("/etat", (_req, res) => {
    res.json(store.snapshot());
  });

  /* liste des sons enregistrés (lue dans le dossier audio/ : c'est lui qui fait foi) */
  let audioCache: { at: number; body: { ids: string[] } } | null = null;
  api.get("/audio", (_req, res) => {
    if (!audioCache || Date.now() - audioCache.at > 30_000) {
      let ids: string[] = [];
      try { ids = fs.readdirSync(path.join(opt.root, "audio")).filter(f => /^[0-9a-f]{8}\.m4a$/.test(f)).map(f => f.slice(0, 8)); } catch { ids = []; }
      audioCache = { at: Date.now(), body: { ids } };
    }
    res.json(audioCache.body);
  });

  api.post("/actions", (req, res) => {
    const list: unknown = (req.body as { actions?: unknown } | undefined)?.actions;
    if (!Array.isArray(list) || list.length > 500) { res.status(400).json({ error: "liste d'actions attendue" }); return; }
    const envs: Envelope[] = [], rejected: string[] = [];
    for (const raw of list) {
      const env = checkEnvelope(raw);
      if (env) envs.push(env);
      else if (raw && typeof raw === "object" && typeof (raw as { uid?: unknown }).uid === "string") rejected.push((raw as { uid: string }).uid.slice(0, 40));
    }
    const before = store.version;
    /* si l'écriture échoue, on répond 500 : l'appareil garde ses actions et les renverra */
    const results = store.apply(envs);
    for (const uid of rejected) results.push({ uid, ok: false, error: "invalid" });
    res.json({ results, snapshot: store.snapshot() });
    if (store.version !== before) notify();
  });

  /* flux d'événements : prévient les appareils dès que la progression change */
  const streams = new Set<Response>();
  const frame = () => "data: " + JSON.stringify({ instance: store.instance, version: store.version }) + "\n\n";
  function notify(): void {
    const f = frame();
    for (const r of streams) { try { r.write(f); } catch { streams.delete(r); } }
  }
  api.get("/flux", (req, res) => {
    res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store", Connection: "keep-alive", "X-Accel-Buffering": "no" });
    res.write("retry: 2000\n\n" + frame());
    streams.add(res);
    req.on("close", () => { streams.delete(res); });
  });
  const beat = setInterval(() => { for (const r of streams) { try { r.write(": .\n\n"); } catch { streams.delete(r); } } }, 20_000);
  beat.unref();

  api.use((_req, res) => { res.status(404).json({ error: "inconnu" }); });
  app.use("/api", api);

  /* ---------- sons ---------- */
  app.use("/audio", express.static(path.join(opt.root, "audio"), { index: false, dotfiles: "deny", immutable: true, maxAge: "365d", fallthrough: false }));

  /* ---------- photos de la section « Voyage » ---------- */
  app.use("/photos", express.static(path.join(opt.root, "photos"), { index: false, dotfiles: "deny", maxAge: "30d", fallthrough: false }));

  /* ---------- interface ---------- */
  if (!opt.dev) {
    const dist = path.join(opt.root, "dist");
    app.use(express.static(dist, {
      index: false, dotfiles: "deny",
      setHeaders: (res, file) => {
        /* les fichiers de dist/assets portent une empreinte dans leur nom : ils ne changent jamais */
        res.setHeader("Cache-Control", file.includes(path.sep + "assets" + path.sep) ? "public, max-age=31536000, immutable" : "no-cache");
      },
    }));
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") { next(); return; }
      if (path.extname(req.path)) { res.status(404).type("text/plain").send("Introuvable."); return; }
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(dist, "index.html"), err => { if (err) next(err); });
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const e = err as { status?: number; statusCode?: number; message?: string; type?: string };
    const status = e.status || e.statusCode || 500;
    if (status >= 500) console.error("  ! erreur :", e.message || err);
    if (res.headersSent) { res.end(); return; }
    res.status(status).json({ error: status === 404 ? "introuvable" : status < 500 ? "requête invalide" : "erreur du serveur" });
  });

  return { app, notify, closeStreams: () => { clearInterval(beat); for (const r of streams) { try { r.end(); } catch { /* déjà fermé */ } } streams.clear(); } };
}
