/* env.ts — où et comment l'appli est servie.
   Sur le Mac : à la racine, avec le serveur et sa base de données.
   En démonstration (pages statiques, par exemple GitHub Pages) : dans un sous-dossier, sans serveur ;
   la progression reste alors dans le navigateur de chaque appareil. */

/** Version sans serveur. Fixé à la compilation (npm run build:pages). */
export const STATIC: boolean = import.meta.env.VITE_STATIC === "1";
/** Préfixe des adresses : « / » sur le Mac, « /JapaneseCourses/ » sur GitHub Pages. */
export const BASE: string = import.meta.env.BASE_URL;
/** Adresse d'un fichier ou d'un écran servi avec l'appli : asset("audio/x.m4a"), asset("nous"). */
export const asset = (path: string): string => BASE + path.replace(/^\/+/, "");
