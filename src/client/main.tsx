/* main.tsx — point d'entrée : feuille de style, synchronisation, son, puis l'application. */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "./app.css";
import { store } from "./store.ts";
import { installSayHandlers, loadAudioIds } from "./audio.ts";
import { makeRouter } from "./App.tsx";
import { toast } from "./ui/toast.tsx";
import { asset } from "./env.ts";

/* anciennes adresses (#/jour/3) : on les convertit avant que le routeur ne lise l'adresse */
if (/^#\/[\w/-]*$/.test(location.hash)) history.replaceState(null, "", asset(location.hash.slice(1)));

store.start();
/* une action refusée par le serveur disparaît de l'écran : on le dit, plutôt que de laisser croire qu'elle est enregistrée */
store.onRejected(() => toast("Cette action n'a pas pu être enregistrée."));
installSayHandlers();
loadAudioIds();

const router = makeRouter();
const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
}
