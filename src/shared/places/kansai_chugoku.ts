import type { Place } from "./types.ts";

export const KANSAI_CHUGOKU: Place[] = [
  // ───────────────────────── 1. Dōtonbori ─────────────────────────
  {
    id: "osaka-dotonbori",
    name: { jp: "{道頓堀|どうとんぼり}", fr: "Dōtonbori" },
    region: "kansai",
    pref: "{大阪府|おおさかふ}",
    city: { jp: "{大阪|おおさか}", fr: "Osaka" },
    lat: 34.6687,
    lng: 135.5013,
    kind: "restaurant",
    level: 2,
    tagline: "Néons géants, takoyaki brûlants et ville qui mange sans compter.",
    intro:
      "Le long du canal de Dōtonbori, à Osaka, les enseignes se disputent le regard : un crabe qui bouge les pattes, un coureur Glico, des ballons de takoyaki lumineux. Ici, on mange debout, une brochette ou une boulette à la main. Les Osakais disent « kuidaore » : se ruiner à force de bien manger. Lisez les menus des stands, puis commandez comme sur place : un geste, un mot, et l'odeur de la sauce fera le reste.",
    photos: [
      {
        file: "osaka-dotonbori-1.jpg",
        alt: "Le canal de Dōtonbori la nuit, avec le panneau Glico, la publicité Asahi, des lanternes et des bateaux",
        credit: "Sakai Yayoi",
        license: "CC0",
        source: "https://commons.wikimedia.org/wiki/File:Osaka_Dotonbori_yoru.jpg",
      },
      {
        file: "osaka-dotonbori-2.jpg",
        alt: "La façade d'un restaurant de brochettes panées, avec un immense visage de cuisinier et ses enseignes",
        credit: "Joli Rumi",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:A_restaurant_in_Dotonbori,_Osaka,_Japan.jpg",
      },
    ],
    readings: [
      {
        type: "menu",
        title: "Le menu d'un stand de takoyaki",
        context: "Sur le panneau lumineux, au-dessus du comptoir.",
        lines: [
          { jp: "たこ{焼|や}き 8こ", fr: "Takoyaki, 8 boulettes", price: "650円" },
          { jp: "たこ{焼|や}き 12こ", fr: "Takoyaki, 12 boulettes", price: "900円" },
          { jp: "ねぎマヨ たこ{焼|や}き 8こ", fr: "Takoyaki à l'oignon vert et à la mayonnaise, 8 boulettes", price: "750円" },
          { jp: "お{好|この}み{焼|や}き {豚玉|ぶたたま}", fr: "Okonomiyaki au porc et à l'œuf", price: "950円" },
          { jp: "{焼|や}きそば", fr: "Nouilles sautées", price: "850円" },
          { jp: "{串|くし}カツ 1{本|ぽん}", fr: "Brochette panée et frite, 1 pièce", price: "150円" },
          { jp: "{生|なま}ビール", fr: "Bière pression", price: "600円" },
        ],
        words: [
          ["たこ{焼|や}き", "boulettes de pâte à la pieuvre"],
          ["お{好|この}み{焼|や}き", "crêpe épaisse « comme on aime »"],
          ["{焼|や}きそば", "nouilles sautées"],
          ["{生|なま}ビール", "bière pression"],
        ],
      },
      {
        type: "dialogue",
        title: "Commander dans un restaurant d'okonomiyaki",
        lines: [
          { jp: "いらっしゃいませ。{何名様|なんめいさま}ですか。", fr: "Bienvenue. Pour combien de personnes ?", note: "Serveur" },
          { jp: "{二人|ふたり}です。", fr: "Deux personnes.", note: "Vous" },
          { jp: "こちらへ どうぞ。ご{注文|ちゅうもん}は?", fr: "Par ici, je vous prie. Vous désirez ?", note: "Serveur" },
          { jp: "{豚玉|ぶたたま}を ふたつ ください。", fr: "Deux okonomiyaki au porc, s'il vous plaît.", note: "Vous" },
          { jp: "ソースと マヨネーズは どうしますか。", fr: "Sauce et mayonnaise : comment le voulez-vous ?", note: "Serveur" },
          { jp: "りょうほう おねがいします。", fr: "Les deux, s'il vous plaît.", note: "Vous" },
        ],
        words: [
          ["{何名様|なんめいさま}", "combien de personnes (poli)"],
          ["ご{注文|ちゅうもん}", "commande"],
          ["ください", "s'il vous plaît (donnez-moi)"],
          ["おねがいします", "s'il vous plaît (je vous en prie)"],
        ],
      },
      {
        type: "enseigne",
        title: "L'enseigne d'un restaurant de brochettes",
        context: "Au-dessus de l'entrée, sous le grand visage du cuisinier.",
        photo: 1,
        lines: [
          { jp: "{串|くし}かつだるま", fr: "Kushikatsu Daruma (nom du restaurant)" },
          { jp: "{元祖|がんそ} {串|くし}かつ", fr: "L'inventeur des brochettes panées" },
          { jp: "{大阪名物|おおさかめいぶつ}", fr: "Spécialité d'Osaka" },
          { jp: "{創業|そうぎょう}{昭和|しょうわ}{四年|よねん}", fr: "Fondé la 4e année de Shōwa (1929)" },
        ],
        words: [
          ["{串|くし}", "brochette"],
          ["{名物|めいぶつ}", "spécialité locale"],
          ["{元祖|がんそ}", "le premier, l'inventeur"],
          ["{創業|そうぎょう}", "fondation (d'une entreprise)"],
        ],
      },
    ],
    culture:
      "« Kuidaore » ({食|く}い{倒|だお}れ) vient de « manger jusqu'à s'écrouler » : à Osaka, on se ruinerait en bonne cuisine. Le dicton complet oppose deux villes voisines : « À Kyoto, on se ruine en kimonos ; à Osaka, en nourriture. » Le plat roi est le takoyaki, une boulette de pâte moelleuse avec un morceau de pieuvre, retournée à la pique sur une plaque à alvéoles. On la mange tout de suite, en soufflant dessus : l'intérieur est presque liquide.",
    quiz: [
      {
        q: "Combien coûte le ねぎマヨ たこ{焼|や}き 8こ sur le menu ?",
        options: ["650{円|えん}", "750{円|えん}", "900{円|えん}"],
        answer: 1,
        why: "La ligne indique 750円 : l'oignon vert et la mayonnaise coûtent un peu plus que les takoyaki nature (650円).",
      },
      {
        q: "Dans le dialogue, que commandent les deux clients ?",
        options: ["Deux bières", "Deux brochettes", "Deux okonomiyaki au porc"],
        answer: 2,
        why: "{豚玉|ぶたたま}を ふたつ : {豚玉|ぶたたま} est l'okonomiyaki au porc et à l'œuf.",
      },
      {
        q: "Que dit l'enseigne rouge à droite du visage : {大阪名物|おおさかめいぶつ} ?",
        options: ["Fermé le lundi", "Spécialité d'Osaka", "Paiement par carte"],
        answer: 1,
        why: "{名物|めいぶつ} est la spécialité d'un lieu : {大阪名物|おおさかめいぶつ}, c'est la spécialité d'Osaka.",
      },
    ],
  },

  // ───────────────────────── 2. Château d'Osaka ─────────────────────────
  {
    id: "osaka-jo",
    name: { jp: "{大阪城|おおさかじょう}", fr: "Château d'Osaka" },
    region: "kansai",
    pref: "{大阪府|おおさかふ}",
    city: { jp: "{大阪|おおさか}", fr: "Osaka" },
    lat: 34.6873,
    lng: 135.5262,
    kind: "chateau",
    level: 2,
    tagline: "La forteresse de Hideyoshi, entre douves, murs géants et cerisiers.",
    intro:
      "Le donjon du château d'Osaka se voit de loin, vert et or au-dessus de ses murs. Ceux-ci sont faits d'énormes blocs de pierre, dont certains pèsent plusieurs dizaines de tonnes. Le donjon actuel date de 1931 : l'extérieur reprend l'allure du XVIe siècle, l'intérieur est un musée avec ascenseur. Au sommet, un balcon domine toute la ville. Les panneaux et le billet sont simples à lire : une bonne première visite pour s'entraîner.",
    photos: [
      {
        file: "osaka-jo-vue.jpg",
        alt: "Le donjon du château d'Osaka illuminé la nuit, ses murs blancs, ses toits verts et ses ornements dorés se détachant sur le ciel noir.",
        credit: "Martin Falbisoner",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:Osaka_Castle_at_Night,_November_2016.jpg",
      },
      {
        file: "osaka-jo-1.jpg",
        alt: "Le donjon du château d'Osaka derrière ses douves et ses murs de pierre, au milieu des tours de la ville",
        credit: "663highland",
        license: "CC BY 2.5",
        source: "https://commons.wikimedia.org/wiki/File:Osaka_Castle_02bs3200.jpg",
      },
    ],
    readings: [
      {
        type: "billet",
        title: "Le billet d'entrée du donjon",
        lines: [
          { jp: "{大阪城天守閣|おおさかじょうてんしゅかく}", fr: "Donjon du château d'Osaka" },
          { jp: "{入館券|にゅうかんけん}", fr: "Billet d'entrée" },
          { jp: "{大人|おとな} 1,200{円|えん}", fr: "Adulte : 1 200 yens", note: "Tarif indicatif, il peut changer." },
          { jp: "{本日|ほんじつ}{限|かぎ}り", fr: "Valable aujourd'hui seulement" },
        ],
        words: [
          ["{入館券|にゅうかんけん}", "billet d'entrée"],
          ["{大人|おとな}", "adulte"],
          ["{本日|ほんじつ}", "aujourd'hui (formel)"],
        ],
      },
      {
        type: "panneau",
        title: "Les panneaux dans le parc",
        context: "Aux carrefours des allées du parc du château.",
        lines: [
          { jp: "{天守閣|てんしゅかく}", fr: "Donjon" },
          { jp: "{大手門|おおてもん}", fr: "Porte Ōtemon (porte principale)" },
          { jp: "{桜門|さくらもん}", fr: "Porte Sakuramon" },
          { jp: "{石垣|いしがき}", fr: "Murs de pierre" },
          { jp: "トイレは あちらです", fr: "Les toilettes sont par là" },
        ],
        words: [
          ["{天守閣|てんしゅかく}", "donjon"],
          ["{門|もん}", "porte"],
          ["{石垣|いしがき}", "mur de pierres"],
        ],
      },
      {
        type: "annonce",
        title: "Les horaires du donjon",
        context: "Affichés près de l'entrée.",
        lines: [
          { jp: "{開館時間|かいかんじかん} 9:00~17:00", fr: "Ouvert de 9 h à 17 h" },
          { jp: "{入館|にゅうかん}は 16:30までです", fr: "On entre jusqu'à 16 h 30" },
          { jp: "{年末年始|ねんまつねんし}は {休|やす}みです", fr: "Fermé à la fin et au début de l'année" },
        ],
        words: [
          ["{開館|かいかん}", "ouverture (d'un musée)"],
          ["{休|やす}み", "fermeture, repos"],
        ],
      },
    ],
    culture:
      "Les murs du château sont assemblés sans mortier, avec des pierres ajustées à la main. Beaucoup portent encore des marques gravées : ce sont des signes de clans, pour reconnaître les blocs apportés par les différents seigneurs. Le donjon de pierre et de béton date de 1931, il a été restauré à plusieurs reprises. Au printemps, les cerisiers du parc attirent des milliers de pique-niqueurs : on s'installe sur une bâche, on mange et on boit sous les fleurs (hanami).",
    story: {
      title: "Hideyoshi, puis la fin des Toyotomi",
      when: "1583–1615",
      year: 1615,
      era: "{江戸時代|えどじだい}",
      eraFr: "Époque d'Edo",
      text:
        "En 1583, Toyotomi Hideyoshi, parti de très bas dans l'échelle sociale, devient le maître du Japon et fait bâtir à Osaka un château immense, symbole de sa puissance.\nÀ sa mort en 1598, son fils Hideyori est encore un enfant. Tokugawa Ieyasu, le plus puissant seigneur du pays, prend le pouvoir en 1600 et devient shogun en 1603. Mais les Toyotomi restent à Osaka, derrière leurs murs.\nEn 1614 (siège d'hiver) puis en 1615 (siège d'été), l'armée des Tokugawa attaque le château. Les douves sont comblées, le château tombe et brûle. Hideyori et sa mère se donnent la mort. C'est la fin des Toyotomi, et la paix des Tokugawa peut commencer pour plus de deux siècles.",
      lines: [
        { jp: "{大阪城|おおさかじょう}は {豊臣秀吉|とよとみひでよし}の しろでした。", fr: "Le château d'Osaka était le château de Toyotomi Hideyoshi." },
        { jp: "1615{年|ねん}に {豊臣家|とよとみけ}は おわりました。", fr: "En 1615, la maison Toyotomi a pris fin." },
      ],
    },
    quiz: [
      {
        q: "Jusqu'à quelle heure peut-on entrer dans le donjon ?",
        options: ["Jusqu'à 16 h 30", "Jusqu'à 9 h", "Jusqu'à 17 h 30"],
        answer: 0,
        why: "{入館|にゅうかん}は 16:30までです : l'entrée s'arrête à 16 h 30, le musée ferme à 17 h.",
      },
      {
        q: "Que veut dire {本日|ほんじつ}{限|かぎ}り sur le billet ?",
        options: ["Valable un an", "Valable aujourd'hui seulement", "Réservé aux enfants"],
        answer: 1,
        why: "{本日|ほんじつ} signifie « aujourd'hui » : le billet n'est pas valable un autre jour.",
      },
      {
        q: "Que désigne {石垣|いしがき} sur un panneau ?",
        options: ["Les toilettes", "Le billet", "Les murs de pierre"],
        answer: 2,
        why: "{石|いし} = pierre, {垣|がき} = mur : {石垣|いしがき} est un mur de pierres.",
      },
    ],
  },

  // ───────────────────────── 3. Tumulus Daisen ─────────────────────────
  {
    id: "sakai-daisen-kofun",
    name: { jp: "{大仙陵古墳|だいせんりょうこふん}", fr: "Tumulus Daisen" },
    region: "kansai",
    pref: "{大阪府|おおさかふ}",
    city: { jp: "{堺|さかい}", fr: "Sakai" },
    lat: 34.5646,
    lng: 135.4871,
    kind: "histoire",
    level: 2,
    tagline: "Une colline en forme de trou de serrure, vieille de 1 600 ans.",
    intro:
      "À Sakai, au sud d'Osaka, une forêt entourée de trois douves cache l'une des plus grandes tombes du monde. C'est le tumulus Daisen, attribué à l'empereur Nintoku, qui aurait régné au Ve siècle. On ne peut pas monter dessus, ni y entrer : on le contourne à pied, devant un petit lieu de recueillement. Pour en voir la forme, il faut monter à l'observatoire de l'hôtel de ville, d'où l'on devine le « trou de serrure ».",
    photos: [
      {
        file: "sakai-daisen-kofun-vue.jpg",
        alt: "L'entrée du lieu de recueillement devant le tumulus Daisen : un torii blanc au bout d'une cour de gravier, entre de grands pins, sous un ciel bleu.",
        credit: "Sakai Yayoi",
        license: "CC0",
        source: "https://commons.wikimedia.org/wiki/File:Haisho_of_Daisen_Kofun,_Mozu_Kofun_Group,_Sakai,_Osaka.jpg",
      },
      {
        file: "sakai-daisen-kofun-1.jpg",
        alt: "Vue d'en haut : le tumulus, une colline boisée, au milieu des maisons et des immeubles de Sakai",
        credit: "Saigen Jiro",
        license: "CC0",
        source: "https://commons.wikimedia.org/wiki/File:Daisenryo_Kofun_zenkei-2.jpg",
      },
      {
        file: "sakai-daisen-kofun-2.jpg",
        alt: "Le lieu de recueillement devant le tumulus : un torii blanc, une cour de gravier et des pins, derrière une chaîne",
        credit: "Sakai Yayoi",
        license: "CC0",
        source: "https://commons.wikimedia.org/wiki/File:Haisho_of_Daisen-Kofun,_Mozu_Kofun_Group.jpg",
      },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les panneaux près du tumulus",
        context: "Devant le lieu de recueillement et le long des douves.",
        lines: [
          { jp: "{仁徳天皇陵古墳|にんとくてんのうりょうこふん}", fr: "Tumulus de l'empereur Nintoku" },
          { jp: "{世界遺産|せかいいさん}", fr: "Patrimoine mondial" },
          { jp: "{拝所|はいしょ}", fr: "Lieu de recueillement" },
          { jp: "{立|た}ち{入|い}り{禁止|きんし}", fr: "Entrée interdite" },
          { jp: "{古墳|こふん}の {上|うえ}に のぼらないで ください。", fr: "Ne montez pas sur le tumulus, s'il vous plaît." },
        ],
        words: [
          ["{古墳|こふん}", "tumulus ancien"],
          ["{世界遺産|せかいいさん}", "patrimoine mondial"],
          ["{立|た}ち{入|い}り{禁止|きんし}", "entrée interdite"],
        ],
      },
      {
        type: "panneau",
        title: "L'observatoire de l'hôtel de ville",
        context: "Dans l'ascenseur et à l'étage.",
        lines: [
          { jp: "{堺市役所|さかいしやくしょ}", fr: "Hôtel de ville de Sakai" },
          { jp: "21{階|かい} {展望|てんぼう}ロビー", fr: "21e étage, hall panoramique" },
          { jp: "{入場無料|にゅうじょうむりょう}", fr: "Entrée gratuite" },
          { jp: "ここから {古墳|こふん}が {見|み}えます。", fr: "D'ici, on voit les tumulus." },
        ],
        words: [
          ["{無料|むりょう}", "gratuit"],
          ["{展望|てんぼう}", "vue panoramique"],
          ["{見|み}える", "être visible"],
        ],
      },
    ],
    culture:
      "Un tumulus japonais « en trou de serrure » ({前方後円墳|ぜんぽうこうえんふん}) réunit un cercle et un trapèze. Avec ses presque 500 mètres de long, Daisen est l'un des plus vastes monuments funéraires du monde. Il est géré par l'Agence de la Maison impériale, qui ne permet pas de fouille : on ne sait donc pas avec certitude qui y repose. Autour, on a trouvé de petites statues d'argile ({埴輪|はにわ}) : des maisons, des chevaux, des gens, plantés en cercle.",
    story: {
      title: "L'époque des grands tumulus",
      when: "IIIe–VIe siècles",
      year: 400,
      era: "{古墳時代|こふんじだい}",
      eraFr: "Époque des tumulus (kofun)",
      text:
        "Entre le IIIe et le VIe siècle, les chefs puissants du Japon se font enterrer sous de vraies collines faites par la main de l'homme. C'est l'époque des kofun, « vieux tumulus ».\nLa forme la plus célèbre est la tombe en trou de serrure : un cercle prolongé d'un trapèze, entouré d'eau. Des milliers de personnes devaient travailler pendant des années pour la construire. Sur les pentes, on plaçait des cylindres d'argile et des figurines, les haniwa.\nLes plus grands tumulus se trouvent dans la région d'Osaka et de Nara, là où le pouvoir de l'État naissant s'est installé. Daisen, à Sakai, est le plus vaste de tous, daté du Ve siècle environ. Son occupant exact n'est pas connu avec certitude.",
      lines: [
        { jp: "{古墳|こふん}は むかしの おはかです。", fr: "Un kofun est une tombe très ancienne." },
        { jp: "{形|かたち}は {鍵穴|かぎあな}に にて います。", fr: "Sa forme ressemble à un trou de serrure." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire {立|た}ち{入|い}り{禁止|きんし} ?",
        options: ["Photographie interdite", "Entrée interdite", "Fermé aujourd'hui"],
        answer: 1,
        why: "{立|た}ち{入|い}り = entrer dans un lieu, {禁止|きんし} = interdit.",
      },
      {
        q: "Combien d'étages faut-il monter au hall panoramique de l'hôtel de ville ?",
        options: ["11", "31", "21"],
        answer: 2,
        why: "Le panneau dit 21{階|かい} : on y monte gratuitement ({入場無料|にゅうじょうむりょう}).",
      },
      {
        q: "Que demande le panneau {古墳|こふん}の {上|うえ}に のぼらないで ください ?",
        options: ["De ne pas monter sur le tumulus", "De ne pas jeter de déchets", "De parler à voix basse"],
        answer: 0,
        why: "のぼらないで ください = « ne montez pas ».",
      },
    ],
  },

  // ───────────────────────── 4. Château de Himeji ─────────────────────────
  {
    id: "himeji-jo",
    name: { jp: "{姫路城|ひめじじょう}", fr: "Château de Himeji" },
    region: "kansai",
    pref: "{兵庫県|ひょうごけん}",
    city: { jp: "{姫路|ひめじ}", fr: "Himeji" },
    lat: 34.8394,
    lng: 134.6939,
    kind: "chateau",
    level: 2,
    tagline: "Le héron blanc : le plus beau château d'origine du Japon.",
    intro:
      "Blanc, aérien, étagé comme un oiseau qui déploie ses ailes : on surnomme le château de Himeji le « héron blanc ». C'est l'un des rares grands châteaux du Japon dont le donjon d'origine, du début du XVIIe siècle, est toujours debout. À l'intérieur, on se déchausse, on monte des escaliers presque verticaux et on passe par des couloirs conçus pour tromper l'ennemi. Les consignes sont écrites partout : un bon terrain d'entraînement à la lecture.",
    photos: [
      {
        file: "himeji-jo-1.jpg",
        alt: "Le donjon blanc du château de Himeji derrière un mur de pierre et de plâtre, en automne",
        credit: "Martin Falbisoner",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:Himeji_Castle,_November_2016_-02.jpg",
      },
      {
        file: "himeji-jo-2.jpg",
        alt: "Une plaque de bois gravée « Trésor national, château de Himeji » fixée à un pilier de porte",
        credit: "Corpse Reviver",
        license: "CC BY 3.0",
        source: "https://commons.wikimedia.org/wiki/File:Himeji_Castle_No09_007.jpg",
      },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les consignes avant d'entrer dans le donjon",
        context: "À l'entrée du donjon principal, en japonais et en anglais.",
        lines: [
          { jp: "{靴|くつ}を {脱|ぬ}いで {袋|ふくろ}に {入|い}れて ください。", fr: "Enlevez vos chaussures et mettez-les dans le sac." },
          { jp: "{階段|かいだん}が {急|きゅう}です。{気|き}を つけて ください。", fr: "L'escalier est raide. Faites attention." },
          { jp: "{頭|あたま}に {注意|ちゅうい}", fr: "Attention à la tête" },
          { jp: "{火気厳禁|かきげんきん}", fr: "Flamme strictement interdite" },
          { jp: "{順路|じゅんろ}", fr: "Sens de la visite" },
        ],
        words: [
          ["{靴|くつ}", "chaussures"],
          ["{階段|かいだん}", "escalier"],
          ["{気|き}を つける", "faire attention"],
          ["{順路|じゅんろ}", "sens de la visite"],
        ],
      },
      {
        type: "billet",
        title: "Le billet d'entrée",
        lines: [
          { jp: "{世界遺産|せかいいさん} {姫路城|ひめじじょう}", fr: "Patrimoine mondial, château de Himeji" },
          { jp: "{入城券|にゅうじょうけん}", fr: "Billet d'entrée au château" },
          { jp: "{大人|おとな} 1{名|めい}", fr: "Adulte, 1 personne", note: "Les tarifs varient selon les publics et ont changé ces dernières années." },
          { jp: "{本日|ほんじつ}のみ {有効|ゆうこう}", fr: "Valable aujourd'hui seulement" },
        ],
        words: [
          ["{入城券|にゅうじょうけん}", "billet d'entrée au château"],
          ["{有効|ゆうこう}", "valable"],
        ],
      },
      {
        type: "panneau",
        title: "Pourquoi « le château du héron blanc » ?",
        context: "La plaque en bois à la porte Hishi-no-mon, puis un panneau d'explication.",
        photo: 1,
        lines: [
          { jp: "{國寶|こくほう}{姫路城|ひめじじょう}", fr: "Château de Himeji, trésor national", note: "Plaque en anciens caractères : 國 = 国, 寶 = 宝." },
          { jp: "{姫路城|ひめじじょう}は {白鷺城|しらさぎじょう}とも いいます。", fr: "Le château de Himeji s'appelle aussi « château du héron blanc »." },
          { jp: "かべが {白|しろ}いからです。", fr: "C'est parce que ses murs sont blancs." },
          { jp: "{国宝|こくほう}", fr: "Trésor national" },
        ],
        words: [
          ["{白|しろ}い", "blanc"],
          ["{国宝|こくほう}", "trésor national"],
          ["{城|しろ}", "château"],
        ],
      },
    ],
    culture:
      "Les murs blancs de Himeji sont couverts de {漆喰|しっくい}, un enduit à la chaux, qui protégeait le bois du feu. Le château est aussi un casse-tête défensif : des portes en labyrinthe, des chemins qui reviennent sur eux-mêmes, des meurtrières de formes différentes (rondes, carrées, triangulaires) pour les arquebuses et les arcs. Vous avancez dans les pas des soldats d'autrefois, et la raideur des escaliers n'est pas un hasard : un ennemi qui monte est un ennemi lent.",
    quiz: [
      {
        q: "Que doit-on faire de ses chaussures avant d'entrer dans le donjon ?",
        options: ["Les laisser dehors sans sac", "Les mettre dans un sac", "Les garder aux pieds"],
        answer: 1,
        why: "{靴|くつ}を {脱|ぬ}いで {袋|ふくろ}に {入|い}れて ください : on les enlève et on les glisse dans un sac.",
      },
      {
        q: "Pourquoi le château est-il surnommé {白鷺城|しらさぎじょう} ?",
        options: ["Parce qu'il y a beaucoup d'oiseaux", "Parce que ses murs sont blancs", "Parce qu'il est près d'un lac"],
        answer: 1,
        why: "かべが {白|しろ}いからです : c'est la blancheur des murs qui rappelle le héron.",
      },
      {
        q: "Que signifie {階段|かいだん}が {急|きゅう}です ?",
        options: ["L'escalier est fermé", "L'escalier est glissant", "L'escalier est raide"],
        answer: 2,
        why: "{急|きゅう} veut dire ici « raide, abrupt ».",
      },
    ],
  },

  // ───────────────────────── 5. Mont Kōya, Okunoin ─────────────────────────
  {
    id: "koyasan-okunoin",
    name: { jp: "{高野山|こうやさん} {奥之院|おくのいん}", fr: "Mont Kōya, Okunoin" },
    region: "kansai",
    pref: "{和歌山県|わかやまけん}",
    city: { jp: "{高野町|こうやちょう}", fr: "Kōya" },
    lat: 34.2158,
    lng: 135.6007,
    kind: "temple",
    level: 3,
    tagline: "Deux kilomètres de cèdres et de tombes, jusqu'au maître endormi.",
    intro:
      "Au sommet du mont Kōya, un chemin pavé s'enfonce entre des cèdres géants et des dizaines de milliers de stèles couvertes de mousse. Il mène au mausolée de Kūkai, fondateur du bouddhisme shingon, que les fidèles disent encore en méditation. Beaucoup de visiteurs dorment sur place, dans un temple-auberge ({宿坊|しゅくぼう}) : repas végétarien, futon et prières du matin. On marche lentement ici : c'est un lieu de recueillement, pas un parc.",
    photos: [
      {
        file: "koyasan-okunoin-vue.jpg",
        alt: "L'entrée de l'allée de l'Okunoin à Kōyasan : deux grands piliers de pierre et une allée bordée de cèdres.",
        credit: "Indiana jo",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:Koya_Pilgrimage_Routes(Nyonin-michi)13.jpg",
      },
      {
        file: "koyasan-okunoin-1.jpg",
        alt: "Stèles et lanternes de pierre couvertes de mousse, au pied de cèdres géants, dans le cimetière d'Okunoin",
        credit: "Josep M. Gracia",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:OKU_-_Stone_memorials_among_cedar_trees_at_Okunoin_Cemetery,_Koyasan,_Japan,_2015.jpg",
      },
      {
        file: "koyasan-okunoin-2.jpg",
        alt: "Des rangées de plaquettes de bois plantées dans un ruisseau, à Okunoin",
        credit: "Adam Jones from Kelowna, BC, Canada",
        license: "CC BY-SA 2.0",
        source: "https://commons.wikimedia.org/wiki/File:Choishi_Path_-_Okunoin_Cemetery_-_Koyasan_-_Japan_-_22_(47949824922).jpg",
      },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les consignes du cimetière d'Okunoin",
        context: "À l'entrée, près du pont qui précède le mausolée.",
        lines: [
          { jp: "{御廟橋|ごびょうばし}から さきは {聖域|せいいき}です。", fr: "Au-delà du pont Gobyōbashi, c'est un lieu sacré." },
          { jp: "{撮影|さつえい}・{飲食|いんしょく}・{喫煙|きつえん}は できません。", fr: "Photographier, manger, boire et fumer sont interdits." },
          { jp: "{帽子|ぼうし}を とって ください。", fr: "Veuillez retirer votre chapeau." },
          { jp: "{一礼|いちれい}して おはいりください。", fr: "Entrez après une inclinaison." },
          { jp: "{静|しず}かに おねがいします。", fr: "Merci de rester silencieux." },
        ],
        words: [
          ["{撮影|さつえい}", "prise de photos"],
          ["{帽子|ぼうし}", "chapeau"],
          ["{静|しず}かに", "silencieusement"],
          ["{聖域|せいいき}", "lieu sacré"],
        ],
      },
      {
        type: "dialogue",
        title: "L'arrivée au temple-auberge",
        context: "À l'accueil d'un {宿坊|しゅくぼう}.",
        lines: [
          { jp: "ようこそ。ご{予約|よやく}の お{名前|なまえ}を おねがいします。", fr: "Bienvenue. Votre nom de réservation, s'il vous plaît.", note: "Moine" },
          { jp: "{田中|たなか}です。{二人|ふたり}で {泊|と}まります。", fr: "Tanaka. Nous passons la nuit à deux.", note: "Vous" },
          { jp: "こちらへ どうぞ。{夕食|ゆうしょく}は 6{時|じ}です。", fr: "Par ici, je vous prie. Le dîner est à 6 heures.", note: "Moine" },
          { jp: "あしたの {朝|あさ}、6{時|じ}に お{勤|つと}めが あります。", fr: "Demain matin, à 6 heures, il y a l'office.", note: "Moine" },
          { jp: "はい、わかりました。ありがとうございます。", fr: "Oui, c'est compris. Merci beaucoup.", note: "Vous" },
        ],
        words: [
          ["{宿坊|しゅくぼう}", "temple-auberge"],
          ["{夕食|ゆうしょく}", "dîner"],
          ["お{勤|つと}め", "office (prières)"],
          ["{泊|と}まる", "passer la nuit"],
        ],
      },
    ],
    culture:
      "Le soir, le repas du temple est une cuisine végétarienne appelée {精進料理|しょうじんりょうり} : tofu, légumes de montagne, sésame, sans viande ni poisson. Le matin, on est invité à assister à l'office : les moines chantent devant l'autel, et l'on peut rester au fond de la salle. Dans le cimetière, on passe par le pont Gobyōbashi, on s'incline, puis on ne photographie plus. Sur les tombes, vous verrez des petites statues vêtues de bavoirs rouges : les offrandes des familles.",
    story: {
      title: "Kūkai fonde le monastère",
      when: "816",
      year: 816,
      era: "{平安時代|へいあんじだい}",
      eraFr: "Époque de Heian",
      text:
        "Kūkai, né en 774, est un moine japonais parti étudier en Chine. À son retour, en 806, il rapporte la doctrine du bouddhisme ésotérique : le shingon. Il devient un maître célèbre, proche de la cour.\nEn 816, l'empereur lui donne la permission d'établir un monastère sur le mont Kōya, un haut plateau entouré de huit sommets, loin de la capitale. Kūkai y fonde la communauté qui existe encore aujourd'hui.\nIl meurt en 835. Selon la tradition des fidèles, il n'est pas mort mais en méditation éternelle, dans son mausolée d'Okunoin, en attendant le futur Bouddha. On lui a donné après sa mort le titre de Kōbō Daishi. Depuis des siècles, des pèlerins viennent le saluer, et d'innombrables familles ont voulu reposer près de lui.",
      lines: [
        { jp: "{空海|くうかい}は {高野山|こうやさん}を ひらきました。", fr: "Kūkai a fondé le mont Kōya." },
        { jp: "{人々|ひとびと}は 「{弘法大師|こうぼうだいし}は いまも ここに いる」と {信|しん}じて います。", fr: "Les gens croient que Kōbō Daishi est encore ici aujourd'hui." },
      ],
    },
    quiz: [
      {
        q: "Que n'a-t-on pas le droit de faire au-delà du pont Gobyōbashi ?",
        options: ["Marcher", "Photographier, manger, boire, fumer", "Prier"],
        answer: 1,
        why: "{撮影|さつえい}・{飲食|いんしょく}・{喫煙|きつえん}は できません : photo, nourriture et boisson, tabac.",
      },
      {
        q: "À quelle heure est le dîner au temple ?",
        options: ["À 5 heures", "À 7 heures", "À 6 heures"],
        answer: 2,
        why: "{夕食|ゆうしょく}は 6{時|じ}です : le dîner est à 6 heures.",
      },
      {
        q: "Que se passe-t-il demain matin à 6 heures ?",
        options: ["Il y a l'office des moines", "Le temple ferme", "Le petit-déjeuner est servi"],
        answer: 0,
        why: "お{勤|つと}め désigne les prières du matin.",
      },
    ],
  },

  // ───────────────────────── 6. Ise Jingū ─────────────────────────
  {
    id: "ise-jingu",
    name: { jp: "{伊勢神宮|いせじんぐう}", fr: "Grand sanctuaire d'Ise" },
    region: "kansai",
    pref: "{三重県|みえけん}",
    city: { jp: "{伊勢|いせ}", fr: "Ise" },
    lat: 34.4550,
    lng: 136.7253,
    kind: "sanctuaire",
    level: 2,
    tagline: "Le sanctuaire le plus sacré, rebâti à neuf tous les vingt ans.",
    intro:
      "On entre à Ise par le pont Uji, en bois, au-dessus de la rivière Isuzu. Derrière, des allées de cèdres mènent au sanctuaire de la déesse du soleil Amaterasu, la plus vénérée du Japon. Ici, pas de statue ni de décor : seulement du bois nu, un toit de chaume, et un grand silence. À la sortie, la rue Okage Yokochō vous attend, avec ses maisons d'époque Edo, ses nouilles épaisses et ses gâteaux au riz.",
    photos: [
      { file: "ise-jingu-vue.jpg", alt: "Le pont Uji en bois clair et son torii, au pied des collines boisées, sous un ciel bleu", credit: "Yanajin33", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Ise_Shrine_Uji-bashi1.jpg" },
      {
        file: "ise-jingu-2.jpg",
        alt: "L'entrée de la rue Okage Yokochō : un chat de pierre, un panneau de bois « Ceci est Okage Yokochō » et une lanterne de pierre",
        credit: "Oilstreet",
        license: "CC BY 2.5",
        source: "https://commons.wikimedia.org/wiki/File:Okage_Yokocho02-r.jpg",
      },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les consignes dans le sanctuaire",
        context: "Texte courant sur les panneaux d'accueil.",
        lines: [
          { jp: "{神宮|じんぐう} {内宮|ないくう}", fr: "Sanctuaire d'Ise, sanctuaire intérieur (Naikū)" },
          { jp: "{五十鈴川|いすずがわ}", fr: "Rivière Isuzu" },
          { jp: "ここから {神域|しんいき}です。", fr: "À partir d'ici, c'est le domaine du dieu." },
          { jp: "{鳥居|とりい}の {前|まえ}で {一礼|いちれい}しましょう。", fr: "Inclinez-vous devant le torii." },
          { jp: "{正宮|しょうぐう}の {前|まえ}では {写真|しゃしん}を とらないで ください。", fr: "Devant le pavillon principal, ne prenez pas de photos." },
        ],
        words: [
          ["{内宮|ないくう}", "sanctuaire intérieur"],
          ["{鳥居|とりい}", "portique du sanctuaire"],
          ["{写真|しゃしん}", "photo"],
          ["{神域|しんいき}", "domaine sacré"],
        ],
      },
      {
        type: "panneau",
        title: "L'entrée d'Okage Yokochō",
        context: "À l'entrée de la rue, près du chat de pierre et de la lanterne.",
        photo: 1,
        lines: [
          { jp: "これより おかげ{横丁|よこちょう}", fr: "À partir d'ici : Okage Yokochō" },
          { jp: "おかげ{横丁|よこちょう}", fr: "Okage Yokochō", note: "Gravé sur le chat de pierre." },
          { jp: "{常夜燈|じょうやとう}", fr: "Lanterne de pierre, allumée toute la nuit" },
          { jp: "{道中安全|どうちゅうあんぜん}", fr: "Voyage sans danger", note: "Gravé à la base de la lanterne." },
        ],
        words: [
          ["これより", "à partir d'ici"],
          ["{横丁|よこちょう}", "ruelle commerçante"],
          ["{道中|どうちゅう}", "le voyage, la route"],
          ["{安全|あんぜん}", "sécurité"],
        ],
      },
      {
        type: "menu",
        title: "Le menu d'une boutique d'Okage Yokochō",
        context: "Sur un panneau en bois, dans la rue commerçante.",
        lines: [
          { jp: "{伊勢|いせ}うどん", fr: "Nouilles épaisses d'Ise, sauce sombre", price: "650円" },
          { jp: "{手|て}こね{寿司|ずし}", fr: "Sushi de poisson mariné à la main", price: "1,100円" },
          { jp: "{赤福餅|あかふくもち} 2こ", fr: "Mochi à la pâte de haricots rouges, 2 pièces", price: "300円" },
          { jp: "{松阪牛|まつさかぎゅう}コロッケ", fr: "Croquette de bœuf de Matsusaka", price: "500円" },
          { jp: "{伊勢茶|いせちゃ}", fr: "Thé d'Ise", price: "300円" },
        ],
        words: [
          ["{伊勢|いせ}うどん", "udon d'Ise"],
          ["{赤福餅|あかふくもち}", "mochi Akafuku"],
          ["コロッケ", "croquette"],
          ["{茶|ちゃ}", "thé"],
        ],
      },
    ],
    culture:
      "Tous les vingt ans, les bâtiments d'Ise sont reconstruits à l'identique sur un terrain voisin : c'est le {式年遷宮|しきねんせんぐう}. La tradition dure depuis plus de 1 300 ans, et la dernière reconstruction, la 62e, date de 2013 ; la suivante est prévue en 2033. Le bois des anciens bâtiments est réutilisé dans d'autres sanctuaires. L'idée n'est pas de conserver une vieille œuvre, mais de renouveler sans cesse : le sanctuaire est toujours neuf, et toujours le même.",
    quiz: [
      {
        q: "Que demande le panneau {鳥居|とりい}の {前|まえ}で {一礼|いちれい}しましょう ?",
        options: ["De payer à l'entrée", "De retirer ses chaussures", "De s'incliner devant le torii"],
        answer: 2,
        why: "{一礼|いちれい} = une inclinaison. On salue le lieu avant de franchir le torii.",
      },
      {
        q: "Combien coûtent les 2 {赤福餅|あかふくもち} sur le menu ?",
        options: ["300{円|えん}", "500{円|えん}", "650{円|えん}"],
        answer: 0,
        why: "La ligne indique 300円 pour 2こ.",
      },
      {
        q: "Où ne doit-on pas prendre de photos ?",
        options: ["Dans la rue des boutiques", "Devant le pavillon principal", "Sur le pont"],
        answer: 1,
        why: "{正宮|しょうぐう}の {前|まえ}では {写真|しゃしん}を とらないで ください : devant le pavillon principal, pas de photo.",
      },
    ],
  },

  // ───────────────────────── 7. Port de Kobe ─────────────────────────
  {
    id: "kobe-meriken",
    name: { jp: "メリケンパーク", fr: "Parc Meriken et port de Kobe" },
    region: "kansai",
    pref: "{兵庫県|ひょうごけん}",
    city: { jp: "{神戸|こうべ}", fr: "Kobe" },
    lat: 34.6772,
    lng: 135.1876,
    kind: "ville",
    level: 2,
    tagline: "Port ouvert sur le monde, et mémoire du séisme de 1995.",
    intro:
      "Kobe est l'une des premières villes du Japon à s'être ouverte aux navires étrangers, au XIXe siècle. Au parc Meriken, on se promène entre la tour rouge du port, le musée maritime et des quais de brique. Un petit coin du port a été conservé tel qu'il était après le séisme de 1995, avec ses quais fissurés. Plus loin, les restaurants de la ville servent le célèbre bœuf de Kobe, au gras fondant. Les prix sont élevés, mais les lire fait déjà partie du voyage.",
    photos: [
      {
        file: "kobe-meriken-vue.jpg",
        alt: "Le port de Kobe au crépuscule : la tour du port illuminée en orange et le musée maritime en forme de voile blanche, reflétés dans l'eau.",
        credit: "Martin Falbisoner",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:Kobe_Port_Tower_and_Maritime_Museum,_November_2016.jpg",
      },
      {
        file: "kobe-meriken-1.jpg",
        alt: "Un quai du port de Kobe resté fissuré et affaissé après le séisme de 1995, avec un lampadaire penché",
        credit: "Saigen Jiro",
        license: "CC0",
        source: "https://commons.wikimedia.org/wiki/File:Port_of_Kobe_Earthquake_Memorial_Park,_gaikan-2.jpg",
      },
      {
        file: "kobe-meriken-2.jpg",
        alt: "Les panneaux de photos et d'explications du parc mémorial du séisme, au parc Meriken",
        credit: "Mti",
        license: "CC BY-SA 3.0",
        source: "https://commons.wikimedia.org/wiki/File:Port_of_Kobe_Earthquake_Memorial_Park_No,6.JPG",
      },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le mémorial du séisme au port",
        context: "Sur un panneau d'explication, près des quais conservés.",
        lines: [
          { jp: "{神戸港震災|こうべこうしんさい}メモリアルパーク", fr: "Parc mémorial du séisme du port de Kobe" },
          { jp: "1995{年|ねん}1{月|がつ}17{日|にち} {午前|ごぜん}5{時|じ}46{分|ふん}", fr: "17 janvier 1995, 5 h 46 du matin" },
          { jp: "ここは {地震|じしん}で こわれた {岸壁|がんぺき}です。", fr: "Voici un quai détruit par le séisme." },
          { jp: "あの {日|ひ}を わすれません。", fr: "Nous n'oublierons pas ce jour." },
        ],
        words: [
          ["{地震|じしん}", "tremblement de terre"],
          ["{岸壁|がんぺき}", "quai"],
          ["{午前|ごぜん}", "le matin (avant midi)"],
          ["わすれません", "nous n'oublions pas"],
        ],
      },
      {
        type: "menu",
        title: "Le menu d'un restaurant de bœuf de Kobe",
        context: "Un restaurant de steak près du port.",
        lines: [
          { jp: "{神戸牛|こうべぎゅう}ステーキ 100g", fr: "Steak de bœuf de Kobe, 100 g", price: "8,500円" },
          { jp: "{神戸牛|こうべぎゅう}ステーキ ランチ", fr: "Steak de bœuf de Kobe, menu du midi", price: "6,500円" },
          { jp: "{神戸牛|こうべぎゅう}ハンバーグ", fr: "Hamburger de bœuf de Kobe", price: "2,800円" },
          { jp: "{神戸牛|こうべぎゅう}カレー", fr: "Curry au bœuf de Kobe", price: "2,200円" },
          { jp: "サラダ", fr: "Salade", price: "500円" },
          { jp: "ライス", fr: "Riz", price: "300円" },
          { jp: "{赤|あか}ワイン グラス", fr: "Vin rouge, au verre", price: "900円" },
        ],
        words: [
          ["{神戸牛|こうべぎゅう}", "bœuf de Kobe"],
          ["ステーキ", "steak"],
          ["ランチ", "menu du midi"],
          ["{赤|あか}ワイン", "vin rouge"],
        ],
      },
    ],
    culture:
      "Au Japon, le bœuf est vendu selon un code de qualité, par exemple A5 pour le plus haut niveau. Le {神戸牛|こうべぎゅう} (« Kobe beef ») est une marque réservée à du bœuf de race Tajima élevé dans la préfecture de Hyōgo, qui respecte des règles strictes. Son gras se mêle à la viande en fines veinures. On le sert en petits morceaux, cuit sur une plaque devant vous, sans sauce lourde : un peu de sel, de moutarde ou de raifort suffit.",
    story: {
      title: "Le séisme du 17 janvier 1995",
      when: "17 janvier 1995",
      year: 1995,
      era: "{平成時代|へいせいじだい}",
      eraFr: "Époque Heisei",
      text:
        "Le 17 janvier 1995, à 5 h 46 du matin, un violent séisme frappe la région de Kobe et l'île d'Awaji. Les habitants dorment encore. Des maisons s'effondrent, des incendies se déclarent, des voies rapides s'écroulent.\nPlus de 6 000 personnes perdent la vie. Le port de Kobe, l'un des plus importants du pays, est gravement endommagé : les quais s'enfoncent et se fissurent.\nSur la zone du port, un morceau de quai détruit a été gardé intact, avec des explications, comme mémoire pour les générations suivantes. Chaque décembre, la ville s'illumine pendant le festival Luminarie, né pour accompagner la reconstruction et pour penser à celles et ceux qui sont partis. Kobe a été relevée, mais n'a pas oublié.",
      lines: [
        { jp: "1995{年|ねん}1{月|がつ}17{日|にち}、{神戸|こうべ}で {大|おお}きな {地震|じしん}が ありました。", fr: "Le 17 janvier 1995, il y a eu un grand séisme à Kobe." },
        { jp: "この {場所|ばしょ}は {記念|きねん}の ために のこして います。", fr: "Cet endroit est conservé en mémoire." },
      ],
    },
    quiz: [
      {
        q: "Combien coûte le {神戸牛|こうべぎゅう}カレー sur le menu ?",
        options: ["2,200{円|えん}", "2,800{円|えん}", "8,500{円|えん}"],
        answer: 0,
        why: "Le curry est à 2,200円 ; le hamburger à 2,800円 ; le steak de 100 g à 8,500円.",
      },
      {
        q: "À quelle heure le séisme a-t-il eu lieu ?",
        options: ["À 17 h 46", "À 5 h 46", "À 6 h 46"],
        answer: 1,
        why: "{午前|ごぜん}5{時|じ}46{分|ふん} : 5 h 46 du matin.",
      },
      {
        q: "Que veut dire {岸壁|がんぺき} dans le panneau du mémorial ?",
        options: ["Un bateau", "Un quai", "Une maison"],
        answer: 1,
        why: "Le panneau dit : « Voici un quai ({岸壁|がんぺき}) détruit par le séisme ».",
      },
    ],
  },

  // ───────────────────────── 8. Parc de la Paix, Hiroshima ─────────────────────────
  {
    id: "hiroshima-heiwa-koen",
    name: { jp: "{広島平和記念公園|ひろしまへいわきねんこうえん}", fr: "Parc du Mémorial de la Paix de Hiroshima" },
    region: "chugoku",
    pref: "{広島県|ひろしまけん}",
    city: { jp: "{広島|ひろしま}", fr: "Hiroshima" },
    lat: 34.3955,
    lng: 132.4536,
    kind: "histoire",
    level: 2,
    tagline: "Un lieu de mémoire et de paix, face au Dôme de la bombe atomique.",
    intro:
      "Au cœur de Hiroshima, un parc long et calme s'étend entre deux rivières. Au bord de l'eau, le Dôme de la bombe atomique, ruine laissée telle quelle, est classé au patrimoine mondial. Le cénotaphe, le musée de la Paix et la statue des enfants sont à quelques minutes à pied. Venez sans hâte, lisez avec soin, et laissez du silence. Les textes sont courts, et chaque mot compte.",
    photos: [
      {
        file: "hiroshima-heiwa-koen-1.jpg",
        alt: "Le Dôme de la bombe atomique, ruine de briques et de béton avec sa coupole de métal, sous un ciel bleu",
        credit: "Balon Greyjoy",
        license: "CC0",
        source: "https://commons.wikimedia.org/wiki/File:20181111_Atomic_Bomb_Dome-5.jpg",
      },
      {
        file: "hiroshima-heiwa-koen-2.jpg",
        alt: "Le cénotaphe en arc de pierre, des fleurs au premier plan et le Dôme au loin",
        credit: "Balon Greyjoy",
        license: "CC0",
        source: "https://commons.wikimedia.org/wiki/File:20181111_Hiroshima_Memorial_Cenotaph-1.jpg",
      },
    ],
    readings: [
      {
        type: "panneau",
        title: "L'inscription du cénotaphe",
        context: "Gravée sur la pierre du cénotaphe, au centre du parc.",
        lines: [
          { jp: "{安|やす}らかに {眠|ねむ}って {下|くだ}さい", fr: "Reposez en paix" },
          { jp: "{過|あやま}ちは {繰返|くりかえ}しませぬから", fr: "Car nous ne répéterons pas l'erreur" },
        ],
        words: [
          ["{眠|ねむ}る", "dormir, reposer"],
          ["{過|あやま}ち", "erreur, faute"],
          ["{繰返|くりかえ}す", "recommencer"],
        ],
      },
      {
        type: "plan",
        title: "Le plan du parc",
        context: "Sur le panneau d'orientation à l'entrée du parc.",
        lines: [
          { jp: "{原爆|げんばく}ドーム", fr: "Dôme de la bombe atomique" },
          { jp: "{平和記念資料館|へいわきねんしりょうかん}", fr: "Musée du Mémorial de la Paix" },
          { jp: "{原爆死没者慰霊碑|げんばくしぼつしゃいれいひ}", fr: "Cénotaphe pour les victimes de la bombe atomique" },
          { jp: "{平和|へいわ}の {灯|ともしび}", fr: "Flamme de la paix" },
          { jp: "{原爆|げんばく}の {子|こ}の {像|ぞう}", fr: "Statue des enfants de la bombe atomique" },
        ],
        words: [
          ["{平和|へいわ}", "paix"],
          ["{原爆|げんばく}", "bombe atomique"],
          ["{資料館|しりょうかん}", "musée de documents"],
          ["{像|ぞう}", "statue"],
        ],
      },
      {
        type: "billet",
        title: "Le billet du musée",
        lines: [
          { jp: "{広島平和記念資料館|ひろしまへいわきねんしりょうかん}", fr: "Musée du Mémorial de la Paix de Hiroshima" },
          { jp: "{入館券|にゅうかんけん}", fr: "Billet d'entrée" },
          { jp: "{大人|おとな} 200{円|えん}", fr: "Adulte : 200 yens", note: "Tarif indicatif." },
        ],
        words: [
          ["{入館券|にゅうかんけん}", "billet d'entrée"],
          ["{大人|おとな}", "adulte"],
        ],
      },
    ],
    culture:
      "Parmi les histoires du parc, celle de Sadako Sasaki. Elle avait deux ans en 1945 ; devenue une écolière, elle tombe malade de leucémie. À l'hôpital, elle plie des grues en papier, car une légende dit que mille grues exaucent un vœu. Elle meurt en 1955, à douze ans. Ses camarades font élever la statue des enfants, et aujourd'hui, des écoliers du monde entier envoient des grues en papier, offertes en guirlandes devant la statue. Plier une grue ({折|お}り{鶴|づる}) est devenu un geste de paix.",
    story: {
      title: "6 août 1945",
      when: "6 août 1945",
      year: 1945,
      era: "{昭和時代|しょうわじだい}",
      eraFr: "Époque Shōwa",
      text:
        "Le 6 août 1945, à 8 h 15 du matin, une bombe atomique explose au-dessus de Hiroshima. En quelques secondes, la ville est ravagée par le souffle et la chaleur. Des dizaines de milliers de personnes meurent aussitôt ; d'autres, brûlées ou malades, meurent dans les jours et les mois suivants. À la fin de 1945, on compte environ 140 000 morts.\nLe bâtiment de l'ancienne Halle de promotion industrielle, proche du point d'explosion, reste debout en ruine : c'est le Dôme. Après la guerre, la ville est reconstruite, et un parc est dessiné à l'endroit le plus touché.\nDepuis 1949, Hiroshima se déclare ville de paix. Chaque 6 août, on observe une minute de silence à 8 h 15, et l'on appelle à un monde sans armes nucléaires.",
      lines: [
        { jp: "1945{年|ねん}8{月|がつ}6{日|にち}、{広島|ひろしま}に {原子爆弾|げんしばくだん}が {落|お}とされました。", fr: "Le 6 août 1945, une bombe atomique a été larguée sur Hiroshima." },
        { jp: "{平和|へいわ}を {祈|いの}ります。", fr: "Nous prions pour la paix." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire {安|やす}らかに {眠|ねむ}って {下|くだ}さい ?",
        options: ["Faites bon voyage", "Reposez en paix", "Entrez en silence"],
        answer: 1,
        why: "{眠|ねむ}る = dormir, et par extension reposer. C'est la première ligne de l'inscription du cénotaphe.",
      },
      {
        q: "Combien coûte l'entrée adulte du musée sur le billet ?",
        options: ["50{円|えん}", "500{円|えん}", "200{円|えん}"],
        answer: 2,
        why: "Le billet indique {大人|おとな} 200{円|えん}.",
      },
      {
        q: "Sur le plan du parc, que veut dire {平和|へいわ}の {灯|ともしび} ?",
        options: ["La flamme de la paix", "Le pont de la paix", "La cloche de la paix"],
        answer: 0,
        why: "{平和|へいわ} = paix, {灯|ともしび} = flamme, lumière (le kanji se lit aussi ひ).",
      },
    ],
  },

  // ───────────────────────── 9. Okonomimura, Hiroshima ─────────────────────────
  {
    id: "hiroshima-okonomimura",
    name: { jp: "お{好|この}み{村|むら}", fr: "Okonomimura" },
    region: "chugoku",
    pref: "{広島県|ひろしまけん}",
    city: { jp: "{広島|ひろしま}", fr: "Hiroshima" },
    lat: 34.3943,
    lng: 132.4592,
    kind: "restaurant",
    level: 2,
    tagline: "Trois étages de comptoirs et de plaques brûlantes.",
    intro:
      "Dans un immeuble du centre de Hiroshima, plusieurs étages sont occupés par de petits restaurants qui ne servent qu'une chose : l'okonomiyaki. À la manière de Hiroshima, il est monté en couches : une crêpe fine, du chou, du porc, des nouilles, un œuf. On s'assoit au comptoir, face à la plaque, et on regarde le cuisinier travailler. Menu et conversation sont courts : c'est l'endroit idéal pour oser parler japonais.",
    photos: [
      {
        file: "hiroshima-okonomimura-vue.jpg",
        alt: "Un okonomiyaki de style Hiroshima fraîchement cuit sur la plaque chauffante, nappé de sauce brune et saupoudré de bonite et d'algues.",
        credit: "EllieBellie25",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:Prepared_okonomiyaki_in_Hiroshima.jpg",
      },
      {
        file: "hiroshima-okonomimura-1.jpg",
        alt: "L'enseigne lumineuse « Okonomimura » au-dessus de la rue, la nuit",
        credit: "そらみみ",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:Signboard_of_Okonomimura_Building.jpg",
      },
      {
        file: "hiroshima-okonomimura-2.jpg",
        alt: "L'enseigne géante rouge et jaune d'Okonomimura au-dessus de la rue, de jour, avec un restaurant en dessous",
        credit: "Taisyo",
        license: "CC BY 3.0",
        source: "https://commons.wikimedia.org/wiki/File:%E3%81%8A%E5%A5%BD%E3%81%BF%E6%9D%912.jpg",
      },
    ],
    readings: [
      {
        type: "menu",
        title: "Le menu d'un comptoir d'okonomiyaki",
        context: "Écrit à la craie ou sur une feuille plastifiée, au comptoir.",
        lines: [
          { jp: "{肉玉|にくたま}そば", fr: "Okonomiyaki porc, œuf, nouilles sautées", price: "1,000円" },
          { jp: "{肉玉|にくたま}うどん", fr: "Okonomiyaki porc, œuf, nouilles udon", price: "1,000円" },
          { jp: "イカ{天|てん} {肉玉|にくたま}そば", fr: "Avec des beignets de calmar", price: "1,200円" },
          { jp: "{牡蠣|かき}{入|い}り {肉玉|にくたま}そば", fr: "Avec des huîtres (en saison)", price: "1,600円" },
          { jp: "チーズ トッピング", fr: "Supplément fromage", price: "150円" },
          { jp: "{生|なま}ビール", fr: "Bière pression", price: "600円" },
        ],
        words: [
          ["{肉玉|にくたま}", "viande et œuf"],
          ["そば", "nouilles de blé sautées"],
          ["{牡蠣|かき}", "huître"],
          ["トッピング", "supplément"],
        ],
      },
      {
        type: "dialogue",
        title: "Commander au comptoir",
        lines: [
          { jp: "いらっしゃい!{何|なに}に しますか。", fr: "Bienvenue ! Qu'est-ce que vous prenez ?", note: "Cuisinier" },
          { jp: "{肉玉|にくたま}そばを ひとつ ください。", fr: "Un « nikutama soba », s'il vous plaît.", note: "Vous" },
          { jp: "そばですか、うどんですか。", fr: "Avec des soba ou des udon ?", note: "Cuisinier" },
          { jp: "そばで おねがいします。", fr: "Des soba, s'il vous plaît.", note: "Vous" },
          { jp: "ネギは {入|い}れますか。", fr: "Vous voulez de l'oignon vert ?", note: "Cuisinier" },
          { jp: "はい、おねがいします。", fr: "Oui, s'il vous plaît.", note: "Vous" },
        ],
        words: [
          ["ください", "donnez-moi"],
          ["{入|い}れる", "mettre dedans"],
          ["そばで", "avec des soba"],
          ["{何|なに}に しますか", "qu'est-ce que vous prenez ?"],
        ],
      },
      {
        type: "enseigne",
        title: "L'enseigne géante au-dessus de la rue",
        context: "Au-dessus de la rue qui mène à l'immeuble, en lettres rouges et jaunes.",
        photo: 2,
        lines: [
          { jp: "{新天地|しんてんち}", fr: "Shintenchi (le nom du quartier)" },
          { jp: "{元祖|がんそ}", fr: "L'original, l'inventeur" },
          { jp: "{広島名物|ひろしまめいぶつ}", fr: "Spécialité de Hiroshima" },
          { jp: "お{好|この}み{焼|や}き", fr: "Okonomiyaki" },
          { jp: "お{好|この}み{村|むら}", fr: "Okonomimura (le « village des okonomiyaki »)" },
        ],
        words: [
          ["{名物|めいぶつ}", "spécialité locale"],
          ["{元祖|がんそ}", "l'original"],
          ["{村|むら}", "village"],
        ],
      },
    ],
    culture:
      "Deux grandes familles d'okonomiyaki s'affrontent : à Osaka, on mélange tout dans un bol avant de cuire ; à Hiroshima, on empile les ingrédients un à un sur la plaque. D'abord une crêpe fine, puis du chou, du porc, des germes de soja, des nouilles, et enfin un œuf, le tout retourné avec deux spatules. La sauce est plus sucrée et plus épaisse qu'à Osaka. Et on le mange souvent directement sur la plaque, avec une petite spatule, pour garder la chaleur.",
    quiz: [
      {
        q: "Qu'est-ce que le cuisinier demande en premier au client ?",
        options: ["S'il veut de l'eau", "Ce qu'il veut commander", "S'il a réservé"],
        answer: 1,
        why: "{何|なに}に しますか = « Qu'est-ce que vous prenez ? ».",
      },
      {
        q: "Combien coûte le {牡蠣|かき}{入|い}り {肉玉|にくたま}そば ?",
        options: ["1,000{円|えん}", "1,200{円|えん}", "1,600{円|えん}"],
        answer: 2,
        why: "L'okonomiyaki aux huîtres coûte 1,600円 : les huîtres sont plus chères.",
      },
      {
        q: "Que veut dire {広島名物|ひろしまめいぶつ} sur l'enseigne ?",
        options: ["Spécialité de Hiroshima", "Ouvert à Hiroshima", "Fondé à Hiroshima"],
        answer: 0,
        why: "{名物|めいぶつ} = spécialité d'un lieu : l'okonomiyaki est la spécialité de Hiroshima.",
      },
    ],
  },

  // ───────────────────────── 10. Miyajima ─────────────────────────
  {
    id: "miyajima-itsukushima",
    name: { jp: "{厳島神社|いつくしまじんじゃ}", fr: "Sanctuaire d'Itsukushima" },
    region: "chugoku",
    pref: "{広島県|ひろしまけん}",
    city: { jp: "{宮島|みやじま}", fr: "Miyajima" },
    lat: 34.2960,
    lng: 132.3199,
    kind: "sanctuaire",
    level: 2,
    tagline: "Un sanctuaire sur pilotis et son grand torii rouge dans la mer.",
    intro:
      "On y arrive en ferry, en dix minutes depuis le continent, vers une île où les cerfs se promènent librement. À marée haute, le sanctuaire d'Itsukushima flotte sur l'eau et son grand torii rouge se dresse dans la mer. À marée basse, on peut marcher jusqu'à lui sur le sable. Regardez les horaires des marées avant de venir : tout le décor change. Et goûtez les gâteaux en forme de feuille d'érable.",
    photos: [
      {
        file: "miyajima-itsukushima-1.jpg",
        alt: "Le grand torii rouge d'Itsukushima dressé dans la mer à marée haute, devant les collines de l'île",
        credit: "JordyMeow",
        license: "CC BY-SA 3.0",
        source: "https://commons.wikimedia.org/wiki/File:Itsukushima_Gate.jpg",
      },
      {
        file: "miyajima-itsukushima-2.jpg",
        alt: "Un gâteau en forme de feuille d'érable (momiji manjū) à la pâte de haricots rouges, avec un thé vert",
        credit: "Daderot",
        license: "Public domain",
        source: "https://commons.wikimedia.org/wiki/File:Food_in_Miyajima_-_DSC02180.JPG",
      },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le tableau des marées",
        context: "Affiché à l'entrée du sanctuaire. Les horaires ci-dessous sont un exemple.",
        lines: [
          { jp: "{今日|きょう}の {潮|しお}", fr: "Les marées d'aujourd'hui" },
          { jp: "{干潮|かんちょう} 6:18  {満潮|まんちょう} 12:41", fr: "Marée basse 6 h 18, marée haute 12 h 41" },
          { jp: "{干潮|かんちょう} 18:35", fr: "Marée basse 18 h 35" },
          { jp: "{満潮|まんちょう}の とき、{鳥居|とりい}は {海|うみ}の {中|なか}に {立|た}ちます。", fr: "À marée haute, le torii se dresse dans la mer." },
          { jp: "{干潮|かんちょう}の とき、{鳥居|とりい}の {近|ちか}くまで {歩|ある}けます。", fr: "À marée basse, on peut marcher jusqu'au torii." },
        ],
        words: [
          ["{満潮|まんちょう}", "marée haute"],
          ["{干潮|かんちょう}", "marée basse"],
          ["{鳥居|とりい}", "portique de sanctuaire"],
          ["{歩|ある}く", "marcher"],
        ],
      },
      {
        type: "billet",
        title: "Le ferry vers l'île",
        context: "Au guichet de {宮島口|みやじまぐち}, sur le continent.",
        lines: [
          { jp: "{宮島口|みやじまぐち} → {宮島|みやじま}", fr: "De Miyajimaguchi à Miyajima" },
          { jp: "{乗船券|じょうせんけん} {大人|おとな} {片道|かたみち}", fr: "Billet de bateau, adulte, aller simple" },
          { jp: "200{円|えん}", fr: "200 yens" },
          { jp: "{宮島訪問税|みやじまほうもんぜい} 100{円|えん}", fr: "Taxe de visite de Miyajima : 100 yens" },
        ],
        words: [
          ["{乗船券|じょうせんけん}", "billet de bateau"],
          ["{片道|かたみち}", "aller simple"],
          ["{大人|おとな}", "adulte"],
        ],
      },
      {
        type: "menu",
        title: "La boutique de gâteaux",
        context: "Dans la rue commerçante, devant le port.",
        lines: [
          { jp: "もみじ{饅頭|まんじゅう} こしあん 1こ", fr: "Gâteau en feuille d'érable, pâte de haricots rouges lisse", price: "120円" },
          { jp: "もみじ{饅頭|まんじゅう} つぶあん 1こ", fr: "Idem, pâte de haricots avec des morceaux", price: "120円" },
          { jp: "もみじ{饅頭|まんじゅう} クリーム 1こ", fr: "Idem, à la crème", price: "130円" },
          { jp: "もみじ{饅頭|まんじゅう} {抹茶|まっちゃ} 1こ", fr: "Idem, au thé vert", price: "140円" },
          { jp: "{揚|あ}げもみじ", fr: "Gâteau frit sur bâtonnet", price: "250円" },
          { jp: "{焼|や}き{牡蠣|かき}", fr: "Huître grillée", price: "500円" },
        ],
        words: [
          ["{饅頭|まんじゅう}", "gâteau fourré"],
          ["こしあん", "pâte de haricots rouges lisse"],
          ["{揚|あ}げる", "frire"],
          ["{焼|や}く", "griller"],
        ],
      },
    ],
    culture:
      "Sur l'île, on ne naissait ni ne mourait : l'île entière étant considérée comme divine, on y évitait les naissances et les enterrements. C'est pourquoi le sanctuaire a été construit sur l'eau, sur pilotis, plutôt que sur la terre : les fidèles arrivaient par bateau et passaient sous le torii. Aujourd'hui, la marée rythme la visite, et les mochi en forme de feuille d'érable (momiji) sont le souvenir classique de l'île.",
    story: {
      title: "Taira no Kiyomori et le sanctuaire sur l'eau",
      when: "vers 1168",
      year: 1168,
      era: "{平安時代|へいあんじだい}",
      eraFr: "Époque de Heian",
      text:
        "Au XIIe siècle, le chef guerrier Taira no Kiyomori monte au sommet du pouvoir. Les Taira sont des samouraïs de la mer, riches grâce au commerce avec la Chine, et ils prient la déesse protectrice des navigateurs : celle d'Itsukushima.\nKiyomori fait agrandir et embellir le sanctuaire, avec des galeries et des pavillons posés sur l'eau, vers 1168. Il y fait aussi déposer des sûtras magnifiquement ornés, offerts par sa famille.\nQuand la famille Taira est vaincue en 1185, le sanctuaire reste cher aux Japonais. Il est aujourd'hui l'un des plus beaux du pays, classé au patrimoine mondial depuis 1996. Le grand torii que l'on voit aujourd'hui date de 1875.",
      lines: [
        { jp: "{平清盛|たいらのきよもり}は {厳島神社|いつくしまじんじゃ}を {大切|たいせつ}に しました。", fr: "Taira no Kiyomori a pris grand soin du sanctuaire d'Itsukushima." },
        { jp: "{神社|じんじゃ}は {海|うみ}の {上|うえ}に あります。", fr: "Le sanctuaire se trouve sur la mer." },
      ],
    },
    quiz: [
      {
        q: "Quand peut-on marcher jusqu'au torii ?",
        options: ["À marée haute", "À marée basse", "Seulement en bateau"],
        answer: 1,
        why: "{干潮|かんちょう}の とき、{鳥居|とりい}の {近|ちか}くまで {歩|ある}けます : à marée basse, on peut marcher jusqu'au torii.",
      },
      {
        q: "Combien coûte le billet de ferry adulte, aller simple ?",
        options: ["100{円|えん}", "200{円|えん}", "500{円|えん}"],
        answer: 1,
        why: "Le billet indique 200{円|えん}. La taxe de visite (100{円|えん}) est à part.",
      },
      {
        q: "Quel gâteau est le plus cher sur la liste de la boutique ?",
        options: ["もみじ{饅頭|まんじゅう} こしあん", "{焼|や}き{牡蠣|かき}", "{揚|あ}げもみじ"],
        answer: 1,
        why: "L'huître grillée est à 500円, plus chère que les gâteaux (120 à 250円).",
      },
    ],
  },

  // ───────────────────────── 11. Izumo Taisha ─────────────────────────
  {
    id: "izumo-taisha",
    name: { jp: "{出雲大社|いずもたいしゃ}", fr: "Izumo Taisha" },
    region: "chugoku",
    pref: "{島根県|しまねけん}",
    city: { jp: "{出雲|いずも}", fr: "Izumo" },
    lat: 35.4019,
    lng: 132.6853,
    kind: "sanctuaire",
    level: 2,
    tagline: "Le sanctuaire des liens du destin, où l'on frappe quatre fois dans les mains.",
    intro:
      "À Izumo, dans la préfecture de Shimane, se trouve l'un des plus anciens sanctuaires du pays, consacré à Ōkuninushi, dieu des liens entre les êtres. On y vient demander une belle rencontre, un mariage, mais aussi des liens d'amitié ou de travail. La grande corde de paille ({注連縄|しめなわ}) du pavillon des danses sacrées est immense. Ici, on salue deux fois, on frappe quatre fois dans les mains, puis on salue une dernière fois.",
    photos: [
      {
        file: "izumo-taisha-vue.jpg",
        alt: "L'énorme corde sacrée en paille de riz suspendue à la salle de danse (kagura-den) du sanctuaire d'Izumo.",
        credit: "Naokijp",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:Izumo_Taisha_Kagura-den_Hall_002.jpg",
      },
      {
        file: "izumo-taisha-1.jpg",
        alt: "Le pavillon de prière d'Izumo Taisha avec sa grande corde de paille tressée",
        credit: "Saigen Jiro",
        license: "CC0",
        source: "https://commons.wikimedia.org/wiki/File:Haiden_of_Izumo-taisha-1.JPG",
      },
      {
        file: "izumo-taisha-2.jpg",
        alt: "Une galerie couverte de bois donnant sur une cour de galets et sur les bâtiments du sanctuaire",
        credit: "Nesnad",
        license: "CC BY 4.0",
        source: "https://commons.wikimedia.org/wiki/File:Izumo_grand_shrine_-_forbidden_zone.jpg",
      },
    ],
    readings: [
      {
        type: "panneau",
        title: "La façon de prier",
        context: "Sur un panneau devant le pavillon principal.",
        lines: [
          { jp: "{参拝|さんぱい}の しかた", fr: "Comment faire sa prière" },
          { jp: "{二礼|にれい}", fr: "Deux révérences" },
          { jp: "{四拍手|しはくしゅ}", fr: "Quatre claquements de mains" },
          { jp: "{一礼|いちれい}", fr: "Une révérence" },
          { jp: "{出雲大社|いずもたいしゃ}では {拍手|はくしゅ}を 4{回|かい} します。", fr: "À Izumo Taisha, on frappe quatre fois dans les mains." },
        ],
        words: [
          ["{参拝|さんぱい}", "prière au sanctuaire"],
          ["{拍手|はくしゅ}", "claquement de mains"],
          ["{礼|れい}", "révérence"],
          ["{回|かい}", "fois"],
        ],
      },
      {
        type: "ema",
        title: "Des vœux sur les plaquettes de bois",
        context: "Exemples de vœux d'{縁結|えんむす}び, écrits au dos des plaquettes.",
        lines: [
          { jp: "{良|よ}い {縁|えん}に めぐまれますように。", fr: "Que je sois comblé de belles rencontres." },
          { jp: "{彼|かれ}と ずっと いっしょに いられますように。", fr: "Que je puisse rester toujours avec lui." },
          { jp: "{家族|かぞく}が {元気|げんき}で {過|す}ごせますように。", fr: "Que ma famille reste en bonne santé." },
          { jp: "{仕事|しごと}が うまく いきますように。", fr: "Que mon travail se passe bien." },
        ],
        words: [
          ["{縁|えん}", "lien, destin"],
          ["{家族|かぞく}", "famille"],
          ["{元気|げんき}", "en forme, en bonne santé"],
          ["{仕事|しごと}", "travail"],
        ],
      },
      {
        type: "affiche",
        title: "L'affiche du mois des dieux",
        context: "Une affiche annonce l'événement religieux d'automne.",
        lines: [
          { jp: "{神在月|かみありづき}", fr: "Le mois où les dieux sont là" },
          { jp: "{全国|ぜんこく}の かみさまが {出雲|いずも}に あつまります。", fr: "Les dieux de tout le pays se réunissent à Izumo." },
          { jp: "{神迎祭|かみむかえさい}", fr: "Fête de l'accueil des dieux" },
          { jp: "{稲佐|いなさ}の{浜|はま}で かみさまを おむかえします。", fr: "On accueille les dieux à la plage d'Inasa." },
        ],
        words: [
          ["{全国|ぜんこく}", "tout le pays"],
          ["{浜|はま}", "plage"],
          ["あつまる", "se réunir"],
        ],
      },
    ],
    culture:
      "Partout ailleurs au Japon, le dixième mois du calendrier lunaire s'appelle {神無月|かんなづき}, « le mois sans dieux » : on dit que les dieux quittent leurs sanctuaires pour se réunir à Izumo. Mais à Izumo, on l'appelle {神在月|かみありづき}, « le mois avec les dieux ». Là-bas, on y discute, dit-on, de tous les liens de l'année : mariages, amitiés, et rencontres. D'où la réputation du lieu pour les belles rencontres.",
    quiz: [
      {
        q: "Combien de fois frappe-t-on dans les mains à Izumo Taisha ?",
        options: ["2 fois", "3 fois", "4 fois"],
        answer: 2,
        why: "{四拍手|しはくしゅ} : 四 = 4, {拍手|はくしゅ} = claquement de mains.",
      },
      {
        q: "Que veut dire {神在月|かみありづき} ?",
        options: ["Le mois avec les dieux", "Le mois du riz", "Le mois des vœux"],
        answer: 0,
        why: "{神|かみ} = dieu, {在|あ}る = être présent, {月|つき} = mois.",
      },
      {
        q: "Que souhaite la personne qui écrit {仕事|しごと}が うまく いきますように ?",
        options: ["Une belle rencontre", "Que son travail se passe bien", "Une famille en bonne santé"],
        answer: 1,
        why: "{仕事|しごと} = travail. うまく いく = bien se passer.",
      },
    ],
  },

  // ───────────────────────── 12. Shimonoseki, Dan-no-ura ─────────────────────────
  {
    id: "shimonoseki-dannoura",
    name: { jp: "{関門海峡|かんもんかいきょう}・{壇|だん}ノ{浦|うら}", fr: "Détroit de Kanmon et Dan-no-ura" },
    region: "chugoku",
    pref: "{山口県|やまぐちけん}",
    city: { jp: "{下関|しものせき}", fr: "Shimonoseki" },
    lat: 33.9591,
    lng: 130.9415,
    kind: "histoire",
    level: 2,
    tagline: "Un détroit étroit, un marché de fugu et une bataille de 1185.",
    intro:
      "À la pointe de l'île principale, Shimonoseki fait face à Kyūshū, de l'autre côté du détroit de Kanmon, large de moins d'un kilomètre. Les cargos y passent sans cesse, avec de forts courants. Sur le quai, le marché Karato est célèbre pour son poisson-globe, qu'on appelle ici « fuku », et pour ses plateaux de sushi du week-end. C'est aussi au large de ce détroit, en 1185, qu'a eu lieu la bataille de Dan-no-ura.",
    photos: [
      {
        file: "shimonoseki-dannoura-vue.jpg",
        alt: "Le détroit de Kanmon vu du quai de Karato, avec un cargo et le pont Kanmon sous un ciel bleu.",
        credit: "そらみみ (Soramimi)",
        license: "CC BY-SA 4.0",
        source: "https://commons.wikimedia.org/wiki/File:Kammon_Strait_and_Kammonkyo_Bridge_from_Karato_Market.jpg",
      },
      {
        file: "shimonoseki-dannoura-2.jpg",
        alt: "La stèle du champ de bataille de Dan-no-ura au bord du détroit, avec le pont Kanmon derrière",
        credit: "Cheng-en Cheng",
        license: "CC BY-SA 2.0",
        source: "https://commons.wikimedia.org/wiki/File:2014-09-01_stele_of_the_site_of_Battle_of_Dan-no-ura_in_Mimosusogawa_Park_with_Kanmon_Bridge_in_background.jpg",
      },
      {
        file: "shimonoseki-dannoura-3.jpg",
        alt: "Le marché de Karato, au bord de l'eau, avec son enseigne « Karato Ichiba »",
        credit: "663highland",
        license: "CC BY 2.5",
        source: "https://commons.wikimedia.org/wiki/File:141122_Karato_Fish_Market_Shimonoseki_Yamaguchi_pref_Japan01s3.jpg",
      },
    ],
    readings: [
      {
        type: "panneau",
        title: "La stèle du champ de bataille",
        context: "Une pierre gravée au bord du détroit, avec le pont Kanmon derrière.",
        photo: 1,
        lines: [
          { jp: "{壇|だん}の{浦|うら}{古戦場址|こせんじょうし}", fr: "Site de l'ancien champ de bataille de Dan-no-ura" },
          { jp: "{平成|へいせい}16{年|ねん}12{月|がつ}{吉日|きちじつ}", fr: "Un jour faste de décembre de la 16e année de Heisei (2004)" },
          { jp: "{下関市長|しものせきしちょう}", fr: "Le maire de Shimonoseki" },
          { jp: "{立入禁止|たちいりきんし}", fr: "Entrée interdite", note: "Panneau rouge, à droite de la pierre." },
        ],
        words: [
          ["{古戦場|こせんじょう}", "ancien champ de bataille"],
          ["{市長|しちょう}", "maire"],
          ["{立入禁止|たちいりきんし}", "entrée interdite"],
        ],
      },
      {
        type: "menu",
        title: "Le menu d'un stand de fugu au marché Karato",
        context: "Ici, le fugu s'écrit ふく.",
        lines: [
          { jp: "ふくの {握|にぎ}り", fr: "Sushi de fugu", price: "1,500円" },
          { jp: "ふく{刺|さ}し", fr: "Fugu en fines tranches (sashimi)", price: "1,800円" },
          { jp: "ふくの {唐揚|からあ}げ", fr: "Fugu frit à la japonaise", price: "800円" },
          { jp: "ふく{雑炊|ぞうすい}", fr: "Soupe de riz au fugu", price: "700円" },
          { jp: "ひれ{酒|ざけ}", fr: "Saké chaud avec une nageoire grillée de fugu", price: "700円" },
        ],
        words: [
          ["ふく", "fugu (nom local)"],
          ["{握|にぎ}り", "sushi pressé"],
          ["{唐揚|からあ}げ", "friture à la japonaise"],
          ["{酒|さけ}", "alcool de riz, saké"],
        ],
      },
      {
        type: "panneau",
        title: "Le tunnel piéton sous le détroit",
        context: "À l'entrée du tunnel, côté Shimonoseki.",
        lines: [
          { jp: "{関門|かんもん}トンネル {人道|じんどう}", fr: "Tunnel de Kanmon, passage piéton" },
          { jp: "{歩行者|ほこうしゃ} {無料|むりょう}", fr: "Piétons : gratuit" },
          { jp: "{山口県|やまぐちけん}と {福岡県|ふくおかけん}の {県境|けんざかい}", fr: "Frontière entre les préfectures de Yamaguchi et de Fukuoka" },
          { jp: "{門司|もじ}へ", fr: "Vers Moji" },
        ],
        words: [
          ["{歩行者|ほこうしゃ}", "piéton"],
          ["{県境|けんざかい}", "limite de préfecture"],
          ["{無料|むりょう}", "gratuit"],
        ],
      },
    ],
    culture:
      "Le fugu contient un poison mortel, et seuls des cuisiniers diplômés ont le droit de le préparer. À Shimonoseki, on ne dit pas {河豚|ふぐ} mais ふく, un mot qui sonne comme {福|ふく}, « bonheur » : une façon de chasser l'angoisse. Le fugu se mange cru en lamelles si fines qu'on voit l'assiette à travers, ou en soupe, ou frit. Le marché Karato est surtout animé le vendredi, le samedi et le dimanche, quand des stands y vendent des sushi à emporter.",
    story: {
      title: "1185 : la bataille de Dan-no-ura",
      when: "1185",
      year: 1185,
      era: "{平安時代|へいあんじだい}",
      eraFr: "Époque de Heian",
      text:
        "À la fin du XIIe siècle, deux clans de samouraïs se disputent le pays : les Taira et les Minamoto. C'est la guerre de Genpei. Les Taira, chassés de la capitale, se replient vers l'ouest, sur leurs navires.\nAu printemps 1185, dans le détroit de Kanmon, les deux flottes s'affrontent. Les Taira connaissent bien les courants, mais quand la marée tourne, les Minamoto prennent l'avantage, sous le commandement de Minamoto no Yoshitsune. C'est la défaite.\nLe petit empereur Antoku, âgé de six ans, disparaît dans les flots avec sa grand-mère et de nombreux Taira. La famille est anéantie.\nCette victoire permet à Minamoto no Yoritomo de fonder, à Kamakura, le premier gouvernement de samouraïs du Japon. Une époque se termine ; une autre, dominée par les guerriers, commence.",
      lines: [
        { jp: "1185{年|ねん}、{壇|だん}ノ{浦|うら}で たたかいが ありました。", fr: "En 1185, il y eut une bataille à Dan-no-ura." },
        { jp: "{平家|へいけ}は ここで ほろびました。", fr: "Le clan Taira a péri ici." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire ふくの {唐揚|からあ}げ sur le menu ?",
        options: ["Fugu en sashimi", "Fugu frit", "Soupe de fugu"],
        answer: 1,
        why: "{唐揚|からあ}げ désigne une friture japonaise ; ふく est le nom local du fugu.",
      },
      {
        q: "Combien coûte le ふく{雑炊|ぞうすい} ?",
        options: ["700{円|えん}", "1,500{円|えん}", "800{円|えん}"],
        answer: 0,
        why: "La soupe de riz au fugu coûte 700円.",
      },
      {
        q: "Que dit le panneau {歩行者|ほこうしゃ} {無料|むりょう} ?",
        options: ["Les piétons paient 100 yens", "Le tunnel est fermé aux piétons", "Le passage est gratuit pour les piétons"],
        answer: 2,
        why: "{無料|むりょう} = gratuit, {歩行者|ほこうしゃ} = piéton.",
      },
    ],
  },
];
