/* types.ts — la section « Voyage » : des lieux réels du Japon, placés sur la carte, avec des photos et des textes
   japonais à lire (panneaux, menus, billets, annonces…), leur traduction, une note de culture, parfois une histoire. */

export type RegionId = "hokkaido" | "tohoku" | "kanto" | "chubu" | "kansai" | "chugoku" | "shikoku" | "kyushu" | "okinawa";

export type PlaceKind =
  | "temple" | "sanctuaire" | "chateau" | "nature" | "ville" | "gare" | "restaurant" | "marche"
  | "musee" | "onsen" | "histoire" | "festival" | "quartier";

/** Texte japonais avec lecture : chaque mot en kanji s'écrit {漢字|かんじ}. Exemple : « {東京|とうきょう}へ ようこそ ».
    Le reste (kana, ponctuation, chiffres) s'écrit tel quel. Voir ruby.ts pour l'affichage. */
export type Ruby = string;

export interface Photo {
  /** fichier dans le dossier photos/ à la racine du projet, servi sous /photos/… */
  file: string;
  /** description en français (pour les lecteurs d'écran) */
  alt: string;
  /** auteur de la photo */
  credit: string;
  /** licence : « CC BY-SA 4.0 », « CC BY 2.0 », « CC0 », « Domaine public »… */
  license: string;
  /** page de la photo sur Wikimedia Commons */
  source: string;
}

export interface Line {
  jp: Ruby;
  fr: string;
  /** prix affiché, pour un menu : « 850円 » */
  price?: string;
  /** précision en français : qui parle, où c'est écrit… */
  note?: string;
}

export type ReadingType = "panneau" | "menu" | "billet" | "annonce" | "ema" | "omikuji" | "dialogue" | "affiche" | "plan" | "enseigne";

/** Un texte à lire sur place. */
export interface Reading {
  type: ReadingType;
  /** titre en français : « Le menu du restaurant de ramen » */
  title: string;
  /** où l'on voit ce texte, en une phrase de français (facultatif) */
  context?: string;
  /** indice (dans photos) de la photo où CE texte est réellement visible ; à ne renseigner que si c'est vrai */
  photo?: number;
  lines: Line[];
  /** mots utiles : [japonais (avec lecture), français] */
  words?: [Ruby, string][];
}

/** Un moment de l'histoire du Japon lié au lieu. */
export interface Story {
  title: string;
  /** année ou période affichée : « 1600 », « 794–1185 », « VIIIe siècle » */
  when: string;
  /** année servant à classer la frise (négative avant notre ère) */
  year: number;
  /** époque : « 江戸時代 » avec lecture */
  era: Ruby;
  eraFr: string;
  /** le récit, en français, 80 à 160 mots, paragraphes séparés par \n */
  text: string;
  /** une ou deux phrases clés en japonais */
  lines?: Line[];
}

export interface PlaceQuiz {
  /** question en français (ou en japonais simple) sur les textes du lieu */
  q: string;
  options: string[];
  /** indice de la bonne réponse */
  answer: number;
  /** explication courte affichée après la réponse */
  why?: string;
}

export interface Place {
  /** identifiant stable, en minuscules avec tirets : « kyoto-fushimi-inari » */
  id: string;
  name: { jp: Ruby; fr: string };
  region: RegionId;
  /** préfecture : « {京都府|きょうとふ} » */
  pref: Ruby;
  city: { jp: Ruby; fr: string };
  lat: number;
  lng: number;
  kind: PlaceKind;
  /** difficulté de lecture : 1 = presque tout en kana, 2 = kanji simples, 3 = phrases plus longues */
  level: 1 | 2 | 3;
  /** une phrase d'accroche en français */
  tagline: string;
  /** présentation en français, 40 à 90 mots */
  intro: string;
  photos: Photo[];
  readings: Reading[];
  /** note de culture en français, 40 à 100 mots */
  culture?: string;
  story?: Story;
  quiz: PlaceQuiz[];
}

/** Un voyage : une suite de lieux à visiter dans l'ordre. */
export interface Trip {
  id: string;
  title: string;
  jp: Ruby;
  /** présentation en français */
  intro: string;
  places: string[];
}
