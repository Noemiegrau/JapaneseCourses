/* Tests de src/server/app.ts : vrai serveur HTTP sur un port libre, base temporaire. */
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Snapshot } from "../../src/shared/actions.ts";
import { createApp } from "../../src/server/app.ts";
import { Store } from "../../src/server/store.ts";

const TD = "2026-12-08";
const AUDIO = Buffer.from("0123456789abcdefghij"); // 20 octets

let root: string;
let store: Store;
let server: http.Server;
let closeStreams: () => void;
let port: number;

beforeEach(async () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "japonais-app-"));
  fs.mkdirSync(path.join(root, "audio"));
  fs.writeFileSync(path.join(root, "audio", "0123abcd.m4a"), AUDIO);
  fs.mkdirSync(path.join(root, "photos"));
  fs.writeFileSync(path.join(root, "photos", "x.jpg"), "jpg");
  fs.mkdirSync(path.join(root, "donnees"));
  store = new Store(path.join(root, "donnees"));
  const created = createApp({ store, root, urls: () => ["http://192.168.0.2:8091"], port: 0, dev: true });
  closeStreams = created.closeStreams;
  server = http.createServer(created.app);
  await new Promise<void>(res => server.listen(0, "127.0.0.1", res));
  port = (server.address() as AddressInfo).port;
});

afterEach(async () => {
  closeStreams();
  server.closeAllConnections();
  await new Promise<void>(res => server.close(() => res()));
  store.close();
  fs.rmSync(root, { recursive: true, force: true });
});

interface Reply { status: number; headers: http.IncomingHttpHeaders; body: string }
/** Requête HTTP brute (fetch refuse de modifier Host et Origin, d'où `http.request`). */
function call(method: string, url: string, opt: { headers?: Record<string, string>; body?: string } = {}): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: "127.0.0.1", port, method, path: url, headers: { Host: "localhost:" + port, ...opt.headers } }, res => {
      const chunks: Buffer[] = [];
      res.on("data", c => chunks.push(c as Buffer));
      res.on("end", () => resolve({ status: res.statusCode!, headers: res.headers, body: Buffer.concat(chunks).toString() }));
    });
    req.on("error", reject);
    if (opt.body !== undefined) req.write(opt.body);
    req.end();
  });
}
const postJson = (body: unknown, headers: Record<string, string> = {}): Promise<Reply> =>
  call("POST", "/api/actions", { headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
const env = (uid: string, action: unknown): unknown => ({ uid, by: "a", device: "test", action });

describe("GET /api", () => {
  it("/api/etat renvoie la photographie complète, sans mise en cache", async () => {
    const r = await call("GET", "/api/etat");
    expect(r.status).toBe(200);
    expect(r.headers["cache-control"]).toBe("no-store");
    const snap = JSON.parse(r.body) as Snapshot;
    expect(snap.instance).toBe(store.instance);
    expect(snap.version).toBe(0);
    expect(snap.state.stamps).toEqual({});
    expect(snap.history).toEqual([]);
  });

  it("/api/info annonce l'application et ses adresses", async () => {
    const r = await call("GET", "/api/info");
    expect(JSON.parse(r.body)).toEqual({ app: "japonais-90-jours", port: 0, urls: ["http://192.168.0.2:8091"] });
  });

  it("/api/audio liste les sons présents (huit chiffres hexadécimaux .m4a seulement)", async () => {
    fs.writeFileSync(path.join(root, "audio", "pasunid.m4a"), "x");
    const r = await call("GET", "/api/audio");
    expect(JSON.parse(r.body)).toEqual({ ids: ["0123abcd"], rev: expect.stringMatching(/^[0-9a-z]+$/) });
  });

  it("la révision des sons change quand un son est refait (elle sert à contourner le cache des appareils)", async () => {
    const { listAudio } = await import("../../src/server/sons.ts");
    const dir = path.join(root, "audio");
    const avant = listAudio(dir);
    expect(listAudio(dir)).toEqual(avant);
    fs.writeFileSync(path.join(dir, "0123abcd.m4a"), "un autre contenu, plus long");
    const apres = listAudio(dir);
    expect(apres.ids).toEqual(avant.ids);
    expect(apres.rev).not.toBe(avant.rev);
    expect(listAudio(path.join(root, "pas-de-dossier"))).toEqual({ ids: [], rev: expect.any(String) });
  });

  it("une route d'API inconnue renvoie 404 en JSON", async () => {
    const r = await call("GET", "/api/nexistepas");
    expect(r.status).toBe(404);
    expect(JSON.parse(r.body)).toEqual({ error: "inconnu" });
  });
});

describe("POST /api/actions", () => {
  it("applique les actions et renvoie résultats + nouvelle photographie", async () => {
    const r = await postJson({ actions: [env("uid00001", { type: "stamp", day: 0, date: TD })] });
    expect(r.status).toBe(200);
    const out = JSON.parse(r.body) as { results: { uid: string; ok: boolean }[]; snapshot: Snapshot };
    expect(out.results).toEqual([{ uid: "uid00001", ok: true }]);
    expect(out.snapshot.state.stamps).toEqual({ 0: TD });
    expect(out.snapshot.version).toBe(1);
    expect(store.state.stamps).toEqual({ 0: TD });
    expect(JSON.parse((await call("GET", "/api/etat")).body).state.stamps).toEqual({ 0: TD });
  });

  it("rejouer le même lot ne change rien", async () => {
    const body = { actions: [env("uid00001", { type: "stamp", day: 0, date: TD })] };
    await postJson(body);
    const r = await postJson(body);
    expect(JSON.parse(r.body).snapshot.version).toBe(1);
  });

  it("répond « invalid » pour une action mal formée mais traite les autres", async () => {
    const r = await postJson({ actions: [env("uid00001", { type: "stamp", day: 999, date: TD }), env("uid00002", { type: "stamp", day: 1, date: TD }), "n'importe quoi"] });
    expect(r.status).toBe(200);
    const results = JSON.parse(r.body).results as { uid: string; ok: boolean; error?: string }[];
    expect(results.find(x => x.uid === "uid00001")).toMatchObject({ ok: false, error: "invalid" });
    expect(results.find(x => x.uid === "uid00002")).toMatchObject({ ok: true });
    expect(store.state.stamps).toEqual({ 1: TD });
  });

  it("refuse un corps sans liste d'actions, ou une liste de plus de 500 actions (400)", async () => {
    expect((await postJson({})).status).toBe(400);
    expect((await postJson({ actions: "x" })).status).toBe(400);
    expect((await postJson({ actions: Array.from({ length: 501 }, (_, i) => env("uid" + String(i).padStart(5, "0"), { type: "reset" })) })).status).toBe(400);
    expect(store.version).toBe(0);
  });

  it("refuse un JSON invalide (400, sans planter)", async () => {
    const r = await call("POST", "/api/actions", { headers: { "Content-Type": "application/json" }, body: "{pas du json" });
    expect(r.status).toBe(400);
    expect((await call("GET", "/api/etat")).status).toBe(200);
  });

  it("refuse un Content-Type qui n'est pas JSON (415)", async () => {
    const r = await call("POST", "/api/actions", { headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ actions: [] }) });
    expect(r.status).toBe(415);
    const r2 = await call("POST", "/api/actions", { body: "" });
    expect(r2.status).toBe(415);
  });
});

describe("sécurité", () => {
  it("refuse une origine étrangère (403), en lecture comme en écriture", async () => {
    const w = await postJson({ actions: [env("uid00001", { type: "stamp", day: 0, date: TD })] }, { Origin: "http://evil.example" });
    expect(w.status).toBe(403);
    expect(store.state.stamps).toEqual({});
    const rd = await call("GET", "/api/etat", { headers: { Origin: "http://evil.example" } });
    expect(rd.status).toBe(403);
    const bad = await call("GET", "/api/etat", { headers: { Origin: "pas une url" } });
    expect(bad.status).toBe(403);
  });

  it("accepte l'origine de la même adresse que Host", async () => {
    const r = await call("GET", "/api/etat", { headers: { Origin: "http://localhost:" + port } });
    expect(r.status).toBe(200);
  });

  it("refuse un Host étranger (403), contre le « DNS rebinding »", async () => {
    for (const host of ["evil.example.com", "evil.example.com:8091", "localhost.evil.com"]) {
      const r = await call("GET", "/api/etat", { headers: { Host: host } });
      expect(r.status, host).toBe(403);
    }
  });

  it("accepte localhost, une adresse IP et un nom en .local", async () => {
    for (const host of ["localhost:8091", "192.168.1.20:8091", "[::1]:8091", "mon-mac.local", "monmac"]) {
      const r = await call("GET", "/api/etat", { headers: { Host: host } });
      expect(r.status, host).toBe(200);
    }
  });

  it("n'expose pas le dossier de données ni la base (404)", async () => {
    for (const p of ["/donnees/japonais.db", "/japonais.db", "/donnees/", "/src/server/store.ts", "/package.json"]) {
      const r = await call("GET", p);
      expect(r.status, p).toBe(404);
      expect(r.body).not.toContain("SQLite");
    }
  });

  it("ne sort pas du dossier audio avec « .. »", async () => {
    const r = await call("GET", "/audio/..%2Fdonnees%2Fjaponais.db");
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(r.body).not.toContain("SQLite");
    const r2 = await call("GET", "/audio/../donnees/japonais.db");
    expect(r2.status).toBeGreaterThanOrEqual(400);
  });

  it("ajoute les en-têtes de sécurité et cache la signature d'Express", async () => {
    const r = await call("GET", "/api/etat");
    expect(r.headers["x-content-type-options"]).toBe("nosniff");
    expect(r.headers["referrer-policy"]).toBe("no-referrer");
    expect(r.headers["x-powered-by"]).toBeUndefined();
  });
});

describe("/audio et /photos", () => {
  it("sert un son complet, avec Accept-Ranges", async () => {
    const r = await call("GET", "/audio/0123abcd.m4a");
    expect(r.status).toBe(200);
    expect(r.body).toBe(AUDIO.toString());
    expect(r.headers["accept-ranges"]).toBe("bytes");
    expect(r.headers["cache-control"]).toContain("immutable");
  });

  it("répond 206 à une requête Range, avec Content-Range", async () => {
    const r = await call("GET", "/audio/0123abcd.m4a", { headers: { Range: "bytes=0-4" } });
    expect(r.status).toBe(206);
    expect(r.body).toBe("01234");
    expect(r.headers["content-range"]).toBe("bytes 0-4/20");
    const tail = await call("GET", "/audio/0123abcd.m4a", { headers: { Range: "bytes=15-" } });
    expect(tail.status).toBe(206);
    expect(tail.body).toBe("fghij");
  });

  it("répond 416 à un Range hors du fichier", async () => {
    const r = await call("GET", "/audio/0123abcd.m4a", { headers: { Range: "bytes=500-600" } });
    expect(r.status).toBe(416);
  });

  it("un son absent donne 404", async () => {
    expect((await call("GET", "/audio/00000000.m4a")).status).toBe(404);
  });

  it("sert les photos, mais pas un dossier", async () => {
    expect((await call("GET", "/photos/x.jpg")).status).toBe(200);
    expect((await call("GET", "/photos/")).status).toBe(404);
    expect((await call("GET", "/photos/absente.jpg")).status).toBe(404);
  });
});
