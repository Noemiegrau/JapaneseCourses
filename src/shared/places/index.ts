/* index.ts — tous les lieux de la section « Voyage ». */
import { HOKKAIDO_TOHOKU } from "./hokkaido_tohoku.ts";
import { TOKYO } from "./tokyo.ts";
import { KANTO_CHUBU } from "./kanto_chubu.ts";
import { KYOTO_NARA } from "./kyoto_nara.ts";
import { KANSAI_CHUGOKU } from "./kansai_chugoku.ts";
import { SHIKOKU_KYUSHU } from "./shikoku_kyushu.ts";
import { KYUSHU_OKINAWA } from "./kyushu_okinawa.ts";
import type { Place } from "./types.ts";

export type * from "./types.ts";
export * from "./ruby.ts";
export { TRIPS } from "./trips.ts";

export const PLACES: Place[] = [...HOKKAIDO_TOHOKU, ...TOKYO, ...KANTO_CHUBU, ...KYOTO_NARA, ...KANSAI_CHUGOKU, ...SHIKOKU_KYUSHU, ...KYUSHU_OKINAWA];
export const PLACE_BY_ID: Record<string, Place> = Object.fromEntries(PLACES.map(p => [p.id, p]));
