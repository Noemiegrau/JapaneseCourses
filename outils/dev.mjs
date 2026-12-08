/* dev.mjs — développement : lance le serveur (API, port 8091) et Vite (interface, port 5173) ensemble.
   Ctrl + C arrête les deux ; si l'un s'arrête, l'autre aussi.

   Usage :  npm run dev   (ou node outils/dev.mjs) */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API_PORT = process.env.API_PORT || "8091";
const viteBin = path.join(ROOT, "node_modules", "vite", "bin", "vite.js");

const procs = [
  spawn(process.execPath, ["src/server/index.ts", "--dev", "--port", API_PORT], { cwd: ROOT, stdio: "inherit" }),
  spawn(process.execPath, [viteBin], { cwd: ROOT, stdio: "inherit", env: { ...process.env, API_PORT } }),
];

let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const p of procs) if (p.exitCode === null && p.signalCode === null) p.kill("SIGTERM");
  /* au cas où l'un des deux ne répond pas */
  setTimeout(() => { for (const p of procs) if (p.exitCode === null && p.signalCode === null) p.kill("SIGKILL"); process.exit(code); }, 3000).unref();
  Promise.all(procs.map(p => (p.exitCode !== null || p.signalCode !== null ? null : new Promise(r => p.once("exit", r))))).then(() => process.exit(code));
}
for (const p of procs) {
  p.on("exit", c => stop(typeof c === "number" ? c : 0));
  p.on("error", e => { console.error("Impossible de lancer :", e.message); stop(1); });
}
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => stop(0));
