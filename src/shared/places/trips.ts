/* trips.ts — les voyages : des suites de lieux à parcourir dans l'ordre, sur la carte. */
import type { Trip } from "./types.ts";

export const TRIPS: Trip[] = [
  {
    id: "tokyo-un-jour", title: "Tokyo en une journée", jp: "{東京|とうきょう}の{一日|いちにち}",
    intro: "Du marché au petit matin jusqu'aux ruelles éclairées de Shinjuku : une journée entière dans la capitale, quartier après quartier.",
    places: ["tokyo-tsukiji", "tokyo-sensoji", "tokyo-ueno", "tokyo-akihabara", "tokyo-eki", "tokyo-kokyo", "tokyo-meiji-jingu", "tokyo-shibuya", "tokyo-omoide-yokocho"],
  },
  {
    id: "tokaido", title: "La route du Tōkaidō", jp: "{東海道|とうかいどう}",
    intro: "De Tokyo à Osaka par la grande route de l'époque d'Edo, celle des estampes de Hiroshige, devenue la ligne du premier Shinkansen.",
    places: ["tokyo-eki", "yokohama-minato", "kamakura-daibutsu", "hakone", "fuji-kawaguchiko", "nagoya-meshi", "sekigahara", "kyoto-nijo-jo", "osaka-dotonbori"],
  },
  {
    id: "anciennes-capitales", title: "Les anciennes capitales", jp: "{古都|こと}めぐり",
    intro: "Nara, Uji, Kyoto : mille ans de temples, de jardins et de ruelles, là où le Japon classique s'est inventé.",
    places: ["nara-horyuji", "nara-todaiji", "uji-byodoin", "kyoto-fushimi-inari", "kyoto-kiyomizudera", "kyoto-gion", "kyoto-nishiki", "kyoto-kinkakuji", "kyoto-arashiyama"],
  },
  {
    id: "origines", title: "Aux origines du Japon", jp: "{日本|にほん}の はじまり",
    intro: "Des mythes aux premiers villages, des tumulus géants aux premiers temples : remontez le temps jusqu'à la naissance du pays.",
    places: ["takachiho", "aomori-sannai-maruyama", "yoshinogari", "sakai-daisen-kofun", "nara-horyuji", "nara-todaiji", "uji-byodoin"],
  },
  {
    id: "samourais", title: "Sur les traces des samouraïs", jp: "{侍|さむらい}の{道|みち}",
    intro: "Sept siècles de guerriers, dans l'ordre des événements : de la bataille de Dan-no-ura à la dernière révolte de Satsuma.",
    places: ["shimonoseki-dannoura", "kamakura-daibutsu", "fukuoka-genko-borui", "kyoto-honnoji", "sekigahara", "tokyo-kokyo", "osaka-jo", "tokyo-sengakuji", "kyoto-nijo-jo", "aizu-tsuruga-jo", "hakodate-goryokaku", "kagoshima-sakurajima"],
  },
  {
    id: "gourmand", title: "Le tour gourmand", jp: "{食|た}べ{歩|ある}き",
    intro: "Un menu à déchiffrer à chaque étape : ramen du nord, sushi de Tokyo, takoyaki d'Osaka, udon de Shikoku, cuisine d'Okinawa.",
    places: ["sapporo-ramen-yokocho", "tokyo-tsukiji", "tokyo-omoide-yokocho", "nagoya-meshi", "kanazawa-omicho", "kyoto-nishiki", "osaka-dotonbori", "hiroshima-okonomimura", "takamatsu-udon", "fukuoka-yatai", "okinawa-makishi"],
  },
  {
    id: "bains-et-volcans", title: "Bains et volcans", jp: "{温泉|おんせん}めぐり",
    intro: "Le Japon est une terre de feu : sources chaudes, vallées fumantes et volcans actifs, avec les règles du bain à connaître.",
    places: ["noboribetsu-jigokudani", "jigokudani-yaen-koen", "hakone", "matsuyama-dogo-onsen", "beppu-jigoku", "aso", "kagoshima-sakurajima"],
  },
  {
    id: "dieux-et-pelerins", title: "Dieux, bouddhas et pèlerins", jp: "{神|かみ}と{仏|ほとけ}",
    intro: "Grands sanctuaires shintō, monastères de montagne et chemins de pèlerinage : les lieux où l'on prie depuis des siècles.",
    places: ["nikko-toshogu", "tokyo-meiji-jingu", "ise-jingu", "koyasan-okunoin", "naruto-ryozenji", "kotohira-konpira", "miyajima-itsukushima", "izumo-taisha", "dazaifu-tenmangu"],
  },
  {
    id: "nord-au-sud", title: "Du nord au sud", jp: "{北|きた}から{南|みなみ}へ",
    intro: "La grande traversée, de Sapporo à Kagoshima : trois mille kilomètres de paysages, d'accents et de spécialités.",
    places: ["sapporo-tokeidai", "hakodate-goryokaku", "aomori-nebuta", "hiraizumi-chusonji", "matsushima", "tokyo-eki", "kanazawa-kenrokuen", "kyoto-fushimi-inari", "himeji-jo", "hiroshima-heiwa-koen", "fukuoka-yatai", "kumamoto-jo", "kagoshima-sakurajima"],
  },
  {
    id: "iles-du-sud", title: "Les îles du Sud", jp: "{南|みなみ}の{島|しま}",
    intro: "De Nagasaki, porte du Japon sur le monde, jusqu'aux îles de corail des Ryūkyū : un autre Japon, tourné vers la mer.",
    places: ["nagasaki-dejima", "nagasaki-oura", "yakushima", "okinawa-shuri-jo", "okinawa-makishi", "taketomi"],
  },
];
