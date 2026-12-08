/* index.ts — démarre le serveur local : API + base de données + interface, pour ce Mac et les appareils du même Wi-Fi.

   Usage :  node src/server/index.ts [--port 8090] [--sans-navigateur] [--donnees <dossier>] [--dev]  */
import http from "node:http";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { APP_ID, createApp } from "./app.ts";
import { Store } from "./store.ts";

const ROOT = fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."));
const args = process.argv.slice(2);
const flag = (n: string) => args.includes(n);
const valueOf = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };

const PORT = Number(valueOf("--port") ?? process.env.PORT ?? 8090);
const DEV = flag("--dev");
const DATA = path.resolve(valueOf("--donnees") ?? path.join(ROOT, "donnees"));
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) { console.error("Port invalide."); process.exit(2); }

/* ---------- adresses à donner aux autres appareils ---------- */
function lanAddresses(): string[] {
  const out: string[] = [];
  for (const list of Object.values(os.networkInterfaces())) for (const a of list || []) {
    if (a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254.")) out.push(a.address);
  }
  return out;
}
function localName(): string | null {
  try {
    const n = execFileSync("scutil", ["--get", "LocalHostName"], { encoding: "utf8", timeout: 2000 }).trim();
    return /^[A-Za-z0-9-]+$/.test(n) ? n + ".local" : null;
  } catch {
    const h = os.hostname();
    return h.endsWith(".local") ? h : null;
  }
}
function publicUrls(port: number): string[] {
  const urls: string[] = [], name = localName();
  if (name) urls.push("http://" + name + ":" + port + "/");
  for (const ip of lanAddresses()) urls.push("http://" + ip + ":" + port + "/");
  return urls;
}

/* ---------- un seul serveur à la fois ---------- */
/** Qui répond déjà sur ce port ? « nous » (déjà lancé), « autre » (un autre programme) ou « libre ». */
function probe(port: number): Promise<"nous" | "autre" | "libre"> {
  return new Promise(resolve => {
    const req = http.get({ host: "127.0.0.1", port, path: "/api/info", timeout: 1200 }, res => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (c: string) => { if (body.length < 4096) body += c; });
      res.on("end", () => { try { resolve((JSON.parse(body) as { app?: string }).app === APP_ID ? "nous" : "autre"); } catch { resolve("autre"); } });
    });
    req.on("timeout", () => { req.destroy(); resolve("autre"); });
    req.on("error", (e: NodeJS.ErrnoException) => resolve(e.code === "ECONNREFUSED" ? "libre" : "autre"));
  });
}
function openBrowser(url: string): void {
  if (flag("--sans-navigateur") || DEV) return;
  const cmd = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open";
  try { spawn(cmd, [url], { stdio: "ignore", detached: true }).on("error", () => { /* pas de navigateur : tant pis */ }).unref(); } catch { /* idem */ }
}

async function main(): Promise<void> {
  const here = "http://localhost:" + PORT + "/";
  const who = await probe(PORT);
  if (who === "nous") {
    console.log("\n  日本語 90 jours est déjà lancé : " + here + "\n");
    openBrowser(here);
    return;
  }
  if (who === "autre") {
    console.error("\n  Le port " + PORT + " est déjà utilisé par un autre programme.\n  Fermez-le, ou lancez avec un autre port :  ./Lancer.command --port 8095\n");
    process.exit(1);
  }
  if (!DEV && !fs.existsSync(path.join(ROOT, "dist", "index.html"))) {
    console.error("\n  L'interface n'est pas encore compilée. Lancez :  npm run build\n");
    process.exit(1);
  }

  const store = new Store(DATA);
  const { app, closeStreams } = createApp({ store, root: ROOT, port: PORT, dev: DEV, urls: () => publicUrls(PORT) });
  const server = http.createServer(app);
  server.keepAliveTimeout = 65_000;

  server.on("error", (e: NodeJS.ErrnoException) => {
    console.error(e.code === "EADDRINUSE" ? "\n  Le port " + PORT + " est déjà utilisé.\n" : "\n  Impossible de démarrer : " + e.message + "\n");
    store.close();
    process.exit(1);
  });
  /* « :: » écoute en IPv6 et en IPv4 : les iPhone joignent souvent un nom en .local par IPv6 */
  server.listen(PORT, "::", () => {
    console.log("\n  日本語 90 jours — serveur local démarré\n");
    console.log("  Sur ce Mac        : " + here);
    for (const u of publicUrls(PORT)) console.log("  iPhone / iPad     : " + u);
    console.log("\n  Les appareils doivent être sur le même Wi-Fi. Le QR code est dans l'onglet « Nous ».");
    const rel = path.relative(ROOT, store.file);
    console.log("  Base de données   : " + (rel.startsWith("..") ? store.file : rel) + "  (une copie par jour dans le dossier « sauvegardes » voisin)");
    console.log("  Pour arrêter      : Ctrl + C, ou fermez cette fenêtre.\n");
    openBrowser(here);
  });

  let stopping = false;
  const stop = () => {
    if (stopping) return;
    stopping = true;
    closeStreams();
    server.close(() => { store.close(); console.log("\n  Serveur arrêté. À demain !"); process.exit(0); });
    server.closeAllConnections();
    setTimeout(() => { store.close(); process.exit(0); }, 1500).unref();
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  process.on("SIGHUP", stop);
}

main().catch(e => { console.error("\n  Impossible de démarrer : " + (e as Error).message + "\n"); process.exit(1); });
