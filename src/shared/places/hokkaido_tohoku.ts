import type { Place } from "./types.ts";

export const HOKKAIDO_TOHOKU: Place[] = [
  {
    id: "sapporo-ramen-yokocho",
    name: { jp: "{元祖|がんそ}ラーメン{横丁|よこちょう}", fr: "Ruelle du ramen de Sapporo" },
    region: "hokkaido",
    pref: "{北海道|ほっかいどう}",
    city: { jp: "{札幌|さっぽろ}", fr: "Sapporo" },
    lat: 43.0556,
    lng: 141.3532,
    kind: "restaurant",
    level: 2,
    tagline: "Une ruelle de comptoirs fumants, berceau du ramen au miso.",
    intro:
      "Dans le quartier de Susukino, une ruelle étroite aligne de minuscules restaurants où l'on mange du ramen au comptoir, épaule contre épaule. Sapporo est la patrie du ramen au miso, apparu dans les années 1950 : un bouillon dense, des nouilles frisées, et souvent une noix de beurre et du maïs, pour lutter contre le froid de Hokkaidō. Ici, on lit le menu, on commande en deux phrases et on mange vite, tant que c'est brûlant.",
    photos: [
      { file: "sapporo-ramen-yokocho-vue.jpg", alt: "Un bol de ramen au miso de Sapporo garni de maïs, de crabe, de pétoncle et de chashu", credit: "Schellack", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:Sapporo_miso_ramen.jpg" },
      { file: "sapporo-ramen-yokocho-1.jpg", alt: "Entrée de la ruelle du ramen à Sapporo, avec la grande enseigne jaune « ラーメン横丁 » au crépuscule", credit: "アルトクール", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Sapporo_Ramen-Yokocho_North_exit.JPG" },
      { file: "sapporo-ramen-yokocho-2.jpg", alt: "Façade éclairée de néons rouges à l'entrée de la ruelle, de nuit, avec un restaurant et ses noren rouges", credit: "Wing1990hk", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:Sapporo_Raumen_Yokocho_Entrance_201406.jpg" },
    ],
    readings: [
      {
        type: "menu",
        title: "Le menu d'un comptoir de ramen",
        context: "Sur le mur derrière le cuisinier, ou sur le distributeur de tickets à l'entrée.",
        lines: [
          { jp: "{味噌|みそ}ラーメン", fr: "Ramen au miso", price: "950円" },
          { jp: "{醤油|しょうゆ}ラーメン", fr: "Ramen à la sauce soja", price: "900円" },
          { jp: "{塩|しお}ラーメン", fr: "Ramen au sel", price: "900円" },
          { jp: "{味噌|みそ}バターコーンラーメン", fr: "Ramen au miso, beurre et maïs", price: "1,150円" },
          { jp: "チャーシュー{麺|めん}", fr: "Ramen avec supplément de porc braisé", price: "1,250円" },
          { jp: "{餃子|ぎょうざ}", fr: "Raviolis grillés", price: "500円" },
          { jp: "ライス", fr: "Bol de riz", price: "150円" },
          { jp: "{大盛|おおも}り", fr: "Grande portion (supplément)", price: "100円" },
        ],
        words: [
          ["{味噌|みそ}", "miso"],
          ["{大盛|おおも}り", "grande portion"],
          ["{餃子|ぎょうざ}", "gyōza, raviolis grillés"],
          ["{麺|めん}", "nouilles"],
        ],
      },
      {
        type: "dialogue",
        title: "Commander au comptoir",
        context: "Vous entrez à deux dans un petit restaurant.",
        lines: [
          { jp: "いらっしゃいませ。{何人|なんにん}ですか。", fr: "Bienvenue. Vous êtes combien ?", note: "Serveur" },
          { jp: "{二人|ふたり}です。", fr: "Deux personnes.", note: "Vous" },
          { jp: "ご{注文|ちゅうもん}は？", fr: "Que désirez-vous commander ?", note: "Serveur" },
          { jp: "{味噌|みそ}ラーメンを ふたつ ください。", fr: "Deux ramen au miso, s'il vous plaît.", note: "Vous" },
          { jp: "{大盛|おおも}りに しますか。", fr: "Voulez-vous une grande portion ?", note: "Serveur" },
          { jp: "いいえ、{普通|ふつう}で お{願|ねが}いします。", fr: "Non, une portion normale, s'il vous plaît.", note: "Vous" },
        ],
        words: [
          ["{注文|ちゅうもん}", "commande"],
          ["ふたつ", "deux (objets)"],
          ["{普通|ふつう}", "normal, ordinaire"],
          ["ください", "s'il vous plaît (donnez-moi)"],
        ],
      },
      {
        type: "enseigne",
        title: "La grande enseigne de la ruelle",
        context: "Au-dessus de l'entrée de la ruelle, en lettres jaunes et rouges.",
        photo: 1,
        lines: [
          { jp: "{元祖|がんそ}", fr: "Le premier, l'original" },
          { jp: "さっぽろ", fr: "Sapporo" },
          { jp: "{名所|めいしょ}", fr: "Lieu célèbre" },
          { jp: "ラーメン{横丁|よこちょう}", fr: "Ruelle du ramen" },
          { jp: "{白樺山荘|しらかばさんそう}", fr: "Shirakaba Sansō (nom d'un restaurant, sur son noren)" },
        ],
        words: [
          ["{元祖|がんそ}", "l'original, le fondateur"],
          ["{名所|めいしょ}", "lieu célèbre"],
          ["{横丁|よこちょう}", "ruelle, petite rue"],
        ],
      },
      {
        type: "enseigne",
        title: "Les pancartes de la porte",
        context: "Accrochées à l'entrée de chaque boutique.",
        lines: [
          { jp: "{営業中|えいぎょうちゅう}", fr: "Ouvert" },
          { jp: "{準備中|じゅんびちゅう}", fr: "En préparation (pas encore ouvert)" },
          { jp: "{札幌|さっぽろ}ラーメン", fr: "Ramen de Sapporo" },
        ],
        words: [
          ["{営業中|えいぎょうちゅう}", "ouvert"],
          ["{準備中|じゅんびちゅう}", "en préparation"],
        ],
      },
    ],
    culture:
      "Dans beaucoup de petits restaurants de ramen, on achète d'abord un ticket au distributeur (食券) puis on le tend au cuisinier. On peut demander 大盛り, une portion plus grande, parfois pour une centaine de yens de plus. Et on aspire ses nouilles sans honte : le bruit est un compliment et refroidit chaque bouchée trop chaude. Les gens ne s'attardent pas : la file derrière vous attend.",
    quiz: [
      {
        q: "Combien coûte le {味噌|みそ}ラーメン sur ce menu ?",
        options: ["900{円|えん}", "950{円|えん}", "1,150{円|えん}", "1,250{円|えん}"],
        answer: 1,
        why: "Le menu indique « 味噌ラーメン 950円 » ; 900円 est le prix du ramen au sel ou au soja.",
      },
      {
        q: "Que veut dire {準備中|じゅんびちゅう} sur la porte ?",
        options: ["Ouvert", "Complet", "En préparation : pas encore ouvert", "Fermé définitivement"],
        answer: 2,
        why: "準備 = préparation, 中 = en cours : on prépare l'ouverture.",
      },
      {
        q: "Que demande le serveur avec « {大盛|おおも}りに しますか » ?",
        options: ["Si vous voulez de l'eau", "Si vous voulez une grande portion", "Si vous payez en espèces", "Si vous êtes deux"],
        answer: 1,
        why: "大盛り désigne une grande portion.",
      },
    ],
  },
  {
    id: "sapporo-tokeidai",
    name: { jp: "{札幌市時計台|さっぽろしとけいだい}", fr: "Tour de l'horloge de Sapporo" },
    region: "hokkaido",
    pref: "{北海道|ほっかいどう}",
    city: { jp: "{札幌|さっぽろ}", fr: "Sapporo" },
    lat: 43.0625,
    lng: 141.3535,
    kind: "ville",
    level: 2,
    tagline: "Une petite maison de bois blanche, au milieu des tours de Sapporo.",
    intro:
      "Entre les immeubles de bureaux du centre de Sapporo se tient une charmante construction de bois blanc, surmontée d'une tour à horloge. Elle date de 1878 et servait de salle d'exercices à l'école d'agriculture de Sapporo. Aujourd'hui, c'est un petit musée : on paie à l'entrée, on découvre l'histoire de l'école au rez-de-chaussée, puis la grande salle à l'étage, d'où l'on entend l'horloge sonner les heures.",
    photos: [
      { file: "sapporo-tokeidai-vue2.jpg", alt: "La façade de bois blanc de la tour de l'horloge de Sapporo, avec son cadran et son toit rouge, entre les arbres", credit: "redlegsfan21", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:Sapporo_Clock_Tower_(16144265946).jpg" },
      { file: "sapporo-tokeidai-vue.jpg", alt: "La tour de l'horloge de Sapporo illuminée de nuit, dans la neige, avec ses deux étoiles rouges", credit: "ノボホショコロトソ", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Sapporo_Clock_Tower_%E6%9C%AD%E5%B9%8C%E5%B8%82%E6%99%82%E8%A8%88%E5%8F%B0_01.jpg" },
      { file: "sapporo-tokeidai-2.jpg", alt: "Le bâtiment de bois blanc à toit rouge et sa tour à horloge, au milieu des immeubles du centre-ville", credit: "Bjørn Christian Tørrissen", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Sapporo-Clock-Tower-2018.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le panneau d'entrée",
        context: "À côté du guichet, à l'entrée de la tour.",
        lines: [
          { jp: "{札幌市時計台|さっぽろしとけいだい}", fr: "Tour de l'horloge de Sapporo" },
          { jp: "{入場料|にゅうじょうりょう} {大人|おとな} 200{円|えん}", fr: "Entrée : adulte 200 yens" },
          { jp: "{開館|かいかん} 8:45～17:10", fr: "Ouvert de 8 h 45 à 17 h 10" },
          { jp: "{休館日|きゅうかんび} {毎月|まいつき}{第|だい}4{月曜日|げつようび}", fr: "Fermé le quatrième lundi de chaque mois" },
          { jp: "{年末年始|ねんまつねんし}", fr: "Et pendant les fêtes de fin d'année" },
        ],
        words: [
          ["{入場料|にゅうじょうりょう}", "prix d'entrée"],
          ["{大人|おとな}", "adulte"],
          ["{休館日|きゅうかんび}", "jour de fermeture"],
          ["{月曜日|げつようび}", "lundi"],
        ],
      },
      {
        type: "plan",
        title: "L'indication des étages",
        context: "Dans l'escalier et à l'entrée des salles.",
        lines: [
          { jp: "{入口|いりぐち}", fr: "Entrée" },
          { jp: "{一階|いっかい} {展示室|てんじしつ}", fr: "Rez-de-chaussée : salle d'exposition" },
          { jp: "{二階|にかい} ホール", fr: "1er étage : grande salle" },
          { jp: "{出口|でぐち}", fr: "Sortie" },
        ],
        words: [
          ["{一階|いっかい}", "rez-de-chaussée (1er niveau)"],
          ["{二階|にかい}", "étage (2e niveau)"],
          ["{展示室|てんじしつ}", "salle d'exposition"],
        ],
      },
    ],
    culture:
      "Au Japon, les étages se comptent à partir du niveau de la rue : 一階 (いっかい) est le rez-de-chaussée, 二階 (にかい) le premier étage à la française. Beaucoup de lieux indiquent aussi leurs horaires avec 開館 (ouverture) et 休館日 (jour de fermeture) : un petit piège pour planifier une visite, car beaucoup de musées ferment le lundi, ou le jour suivant quand le lundi est férié.",
    story: {
      title: "Hokkaidō, de Ezo à la colonisation Meiji",
      when: "1869–1877",
      year: 1876,
      era: "{明治時代|めいじじだい}",
      eraFr: "Époque Meiji",
      text:
        "Jusqu'au XIXe siècle, l'île s'appelait Ezo et était la terre des Aïnous, un peuple autochtone avec sa langue et sa culture. En 1869, le nouveau gouvernement Meiji la rebaptise Hokkaidō et crée un bureau de colonisation (開拓使). Il y envoie des colons et des experts étrangers, surtout américains, pour développer l'agriculture et les infrastructures. Cette colonisation a profondément bouleversé la vie des Aïnous.\nEn 1876, on fonde à Sapporo une école d'agriculture. Le professeur américain William S. Clark y enseigne pendant environ huit mois, de 1876 à 1877. À son départ, il aurait lancé à ses élèves : « Boys, be ambitious » (« Jeunes gens, ayez de l'ambition »). Cette phrase est restée célèbre. L'école occupait la salle d'exercices devenue la tour de l'horloge.",
      lines: [
        { jp: "{少年|しょうねん}よ、{大志|たいし}を{抱|いだ}け。", fr: "Jeunes gens, ayez de grandes ambitions." },
        { jp: "{北海道|ほっかいどう}は {明治|めいじ}に {変|か}わりました。", fr: "Hokkaidō a changé pendant l'ère Meiji." },
      ],
    },
    quiz: [
      {
        q: "Combien coûte l'entrée pour un adulte ?",
        options: ["100{円|えん}", "200{円|えん}", "500{円|えん}", "850{円|えん}"],
        answer: 1,
        why: "Le panneau dit « 大人 200円 ».",
      },
      {
        q: "Que veut dire {休館日|きゅうかんび} ?",
        options: ["Heure d'ouverture", "Jour de fermeture", "Tarif réduit", "Sortie"],
        answer: 1,
        why: "休む = se reposer, 館 = bâtiment : les jours où la tour est fermée.",
      },
      {
        q: "Où se trouve la grande salle (ホール)?",
        options: ["Au sous-sol", "Au rez-de-chaussée", "Au 1er étage ({二階|にかい})", "Dehors"],
        answer: 2,
        why: "Le plan indique « 二階 ホール ».",
      },
    ],
  },
  {
    id: "otaru-unga",
    name: { jp: "{小樽運河|おたるうんが}", fr: "Canal d'Otaru" },
    region: "hokkaido",
    pref: "{北海道|ほっかいどう}",
    city: { jp: "{小樽|おたる}", fr: "Otaru" },
    lat: 43.1988,
    lng: 141.0035,
    kind: "ville",
    level: 2,
    tagline: "Un canal, des entrepôts de pierre et des vitrines de verre.",
    intro:
      "Otaru fut autrefois le grand port marchand de Hokkaidō. Le long du canal, d'anciens entrepôts en pierre abritent aujourd'hui des boutiques de verrerie, des boîtes à musique et des restaurants de sushi. Le soir, les lampadaires à gaz s'allument et se reflètent sur l'eau. On flâne sur le chemin qui borde le canal, on pousse la porte d'un atelier, puis on va manger de la mer : l'endroit est connu pour ses poissons et ses fruits de mer.",
    photos: [
      { file: "otaru-unga-vue.jpg", alt: "Le canal d'Otaru à l'heure bleue : les entrepôts de brique éclairés et les réverbères se reflètent dans l'eau", credit: "Tan Wei Liang Byorn", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Otaru_Canal_HDR1.jpg" },
      { file: "otaru-unga-1.jpg", alt: "Le canal d'Otaru, un bateau amarré et un ancien entrepôt de pierre portant de grands caractères blancs", credit: "Suicasmo", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Otaru_Canal_20140817.jpg" },
      { file: "otaru-unga-2.jpg", alt: "Chemin pavé le long du canal d'Otaru, face à un entrepôt à toit bleu et un lampadaire", credit: "Markus Leupold-Löwenthal", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:OtaruCanalPromenade.jpg" },
    ],
    readings: [
      {
        type: "enseigne",
        title: "Les enseignes du bord du canal",
        context: "Sur les façades des anciens entrepôts.",
        lines: [
          { jp: "ガラス{工房|こうぼう}", fr: "Atelier de verre" },
          { jp: "オルゴール{堂|どう}", fr: "Maison des boîtes à musique" },
          { jp: "{寿司|すし}", fr: "Sushi" },
          { jp: "{海鮮丼|かいせんどん}", fr: "Bol de riz aux fruits de mer" },
          { jp: "おみやげ", fr: "Souvenirs" },
        ],
        words: [
          ["ガラス", "verre"],
          ["オルゴール", "boîte à musique"],
          ["{寿司|すし}", "sushi"],
          ["おみやげ", "souvenir (cadeau de voyage)"],
        ],
      },
      {
        type: "enseigne",
        title: "Les grandes lettres blanches de l'entrepôt",
        context: "Sur la façade en pierre, au bord du canal.",
        photo: 1,
        lines: [
          { jp: "{北日本|きたにほん}{倉庫|そうこ}", fr: "Entrepôts du Nord du Japon", note: "Un caractère par panneau, à lire de gauche à droite" },
          { jp: "{港運|こううん}{会社|かいしゃ}", fr: "Société de transport portuaire", note: "Inscription complète : 北日本倉庫港運会社" },
        ],
        words: [
          ["{倉庫|そうこ}", "entrepôt"],
          ["{会社|かいしゃ}", "société, entreprise"],
          ["{北|きた}", "nord"],
        ],
      },
      {
        type: "panneau",
        title: "Les consignes du canal",
        context: "Sur un panneau de bois, le long du chemin.",
        lines: [
          { jp: "ごみは {持|も}ち{帰|かえ}って ください。", fr: "Veuillez remporter vos déchets." },
          { jp: "{運河|うんが}に ものを {捨|す}てないで ください。", fr: "Ne jetez rien dans le canal." },
          { jp: "{足元|あしもと}に {気|き}を つけて ください。", fr: "Faites attention où vous mettez les pieds." },
        ],
        words: [
          ["{運河|うんが}", "canal"],
          ["{捨|す}てる", "jeter"],
          ["{気|き}を つける", "faire attention"],
        ],
      },
      {
        type: "menu",
        title: "Le menu d'un restaurant de sushi",
        context: "Posé sur le comptoir, avec des photos.",
        lines: [
          { jp: "{海鮮丼|かいせんどん}", fr: "Bol de riz aux fruits de mer", price: "2,200円" },
          { jp: "いくら{丼|どん}", fr: "Bol de riz aux œufs de saumon", price: "1,800円" },
          { jp: "にぎり{盛|も}り{合|あ}わせ", fr: "Assortiment de sushi", price: "2,800円" },
          { jp: "ほたて", fr: "Noix de Saint-Jacques", price: "400円" },
          { jp: "{味噌汁|みそしる}", fr: "Soupe miso", price: "200円" },
        ],
        words: [
          ["{海鮮|かいせん}", "fruits de mer"],
          ["いくら", "œufs de saumon"],
          ["{盛|も}り{合|あ}わせ", "assortiment"],
        ],
      },
    ],
    culture:
      "Le canal d'Otaru fut creusé au début du XXe siècle pour décharger les marchandises des navires sur des barges, jusqu'aux entrepôts. Quand le port a changé, une partie du canal a été comblée dans les années 1980 pour faire passer une route, et le reste a été conservé. Les entrepôts en pierre ont été reconvertis en boutiques : c'est pourquoi l'on y voit tant de verre, travaillé à l'origine pour les lampes et les flotteurs des pêcheurs.",
    quiz: [
      {
        q: "Que demande le panneau « ごみは {持|も}ち{帰|かえ}って ください » ?",
        options: ["D'acheter un souvenir", "De remporter ses déchets", "De ne pas prendre de photos", "De payer à l'entrée"],
        answer: 1,
        why: "ごみ = déchets, 持ち帰る = rapporter chez soi.",
      },
      {
        q: "Combien coûte le {海鮮丼|かいせんどん} sur ce menu ?",
        options: ["1,800{円|えん}", "2,200{円|えん}", "2,800{円|えん}", "200{円|えん}"],
        answer: 1,
        why: "Le menu indique « 海鮮丼 2,200円 ». 1,800円 est le prix du いくら丼.",
      },
      {
        q: "Que vend une boutique avec l'enseigne ガラス{工房|こうぼう} ?",
        options: ["Des sushi", "Des objets en verre", "Des billets de bateau", "Des boîtes à musique uniquement"],
        answer: 1,
        why: "ガラス = verre, 工房 = atelier.",
      },
    ],
  },
  {
    id: "hakodate-goryokaku",
    name: { jp: "{五稜郭|ごりょうかく}", fr: "Fort Goryōkaku" },
    region: "hokkaido",
    pref: "{北海道|ほっかいどう}",
    city: { jp: "{函館|はこだて}", fr: "Hakodate" },
    lat: 41.797,
    lng: 140.7569,
    kind: "histoire",
    level: 2,
    tagline: "Un fort en étoile, dernier bastion des partisans du shogun.",
    intro:
      "Vu d'en haut, Goryōkaku dessine une étoile à cinq branches. Cette forteresse à l'européenne a été achevée en 1864 pour protéger le port de Hakodate, ouvert aux navires étrangers. Aujourd'hui, c'est un grand parc entouré de douves, couvert de cerisiers au printemps. On peut monter à la tour voisine pour admirer l'étoile, ou visiter le bureau du gouverneur reconstruit au centre, dont on suit le parcours de salle en salle.",
    photos: [
      { file: "hakodate-goryokaku-1.jpg", alt: "Vue aérienne de la forteresse en étoile de Goryōkaku en été, entourée de ses douves", credit: "Goryokaku-Tower", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Hokkaido-Goryokaku_Fort_in_Summer-xl.jpg" },
      { file: "hakodate-goryokaku-2.jpg", alt: "Goryōkaku au printemps, vue d'en haut, les cerisiers en fleurs bordent les douves", credit: "Goryokaku-Tower", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Hokkaido-Goryokaku_Fort_in_Cherry_blossom-xl.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le panneau du parc",
        context: "À l'entrée de l'enceinte.",
        lines: [
          { jp: "{特別史跡|とくべつしせき} {五稜郭跡|ごりょうかくあと}", fr: "Site historique spécial : vestiges de Goryōkaku" },
          { jp: "ごみは {持|も}ち{帰|かえ}って ください。", fr: "Veuillez remporter vos déchets." },
          { jp: "{石垣|いしがき}に {登|のぼ}らないで ください。", fr: "Ne montez pas sur les murs de pierre." },
        ],
        words: [
          ["{史跡|しせき}", "site historique"],
          ["{石垣|いしがき}", "mur de pierre"],
          ["{登|のぼ}る", "monter, grimper"],
        ],
      },
      {
        type: "billet",
        title: "Le billet du bureau du gouverneur",
        context: "Au guichet du bâtiment reconstruit.",
        lines: [
          { jp: "{箱館奉行所|はこだてぶぎょうしょ}", fr: "Bureau du gouverneur de Hakodate" },
          { jp: "{入場券|にゅうじょうけん}", fr: "Billet d'entrée" },
          { jp: "{大人|おとな} 500{円|えん}", fr: "Adulte : 500 yens" },
          { jp: "{当日|とうじつ}のみ {有効|ゆうこう}", fr: "Valable le jour même seulement" },
        ],
        words: [
          ["{入場券|にゅうじょうけん}", "billet d'entrée"],
          ["{当日|とうじつ}", "le jour même"],
          ["{有効|ゆうこう}", "valable"],
        ],
      },
      {
        type: "plan",
        title: "L'indication de la tour",
        context: "Dans l'ascenseur et au pied de la tour voisine.",
        lines: [
          { jp: "エレベーター", fr: "Ascenseur" },
          { jp: "{展望台|てんぼうだい}", fr: "Plateforme d'observation" },
          { jp: "おみやげ コーナー", fr: "Coin boutique de souvenirs" },
          { jp: "お{手洗|てあら}い", fr: "Toilettes" },
        ],
        words: [
          ["エレベーター", "ascenseur"],
          ["{展望台|てんぼうだい}", "plateforme panoramique"],
          ["お{手洗|てあら}い", "toilettes"],
        ],
      },
    ],
    culture:
      "Les noms de lieux en -城, -郭 ou -砦 désignent des fortifications, mais Goryōkaku est atypique : au lieu de hautes tours en bois, son plan en étoile vient de l'architecture militaire européenne. 五 signifie cinq, 稜 une arête, 郭 une enceinte : « l'enceinte aux cinq angles ». Chaque pointe permettait de tirer sur les assaillants depuis plusieurs côtés. Au printemps, des centaines de cerisiers y fleurissent.",
    story: {
      title: "La république d'Ezo",
      when: "1868–1869",
      year: 1869,
      era: "{明治時代|めいじじだい}",
      eraFr: "Époque Meiji",
      text:
        "En 1868, le shogun a perdu la guerre de Boshin contre le nouveau gouvernement impérial. Mais Enomoto Takeaki, amiral de l'ancienne flotte du shogunat, refuse de s'incliner. Il s'enfuit vers le nord avec des navires et des hommes, prend Hakodate et s'installe à Goryōkaku. Il y fait élire des dirigeants et proclame ce qu'on appelle la « république d'Ezo », tentative de donner un territoire aux anciens guerriers du shogun.\nAvec lui se bat Hijikata Toshizō, ancien vice-commandant du Shinsengumi. Au printemps 1869, l'armée impériale débarque. Hijikata meurt au combat en juin, et Enomoto se rend peu après. La guerre de Boshin s'achève ici, et l'ère des samouraïs aussi.",
      lines: [
        { jp: "{箱館戦争|はこだてせんそう}は 1869{年|ねん}に {終|お}わりました。", fr: "La guerre de Hakodate s'est terminée en 1869." },
        { jp: "{土方歳三|ひじかたとしぞう}は {最後|さいご}まで たたかいました。", fr: "Hijikata Toshizō s'est battu jusqu'au bout." },
      ],
    },
    quiz: [
      {
        q: "Combien coûte le billet adulte du {箱館奉行所|はこだてぶぎょうしょ} ?",
        options: ["200{円|えん}", "300{円|えん}", "500{円|えん}", "1,000{円|えん}"],
        answer: 2,
        why: "Le billet indique « 大人 500円 ».",
      },
      {
        q: "Que demande le panneau « {石垣|いしがき}に {登|のぼ}らないで ください » ?",
        options: ["De ne pas grimper sur les murs de pierre", "De ne pas fumer", "De ne pas courir", "De fermer la porte"],
        answer: 0,
        why: "登る = grimper ; ～ないで ください = ne faites pas.",
      },
      {
        q: "Où se trouve la {展望台|てんぼうだい} ?",
        options: ["Dans les toilettes", "Dans la boutique de souvenirs", "En haut de la tour, accessible par l'エレベーター", "À la sortie du parc"],
        answer: 2,
        why: "展望台 = plateforme d'observation, que l'on atteint par l'ascenseur.",
      },
    ],
  },
  {
    id: "shiretoko",
    name: { jp: "{知床国立公園|しれとここくりつこうえん}", fr: "Parc national de Shiretoko" },
    region: "hokkaido",
    pref: "{北海道|ほっかいどう}",
    city: { jp: "{斜里町|しゃりちょう}", fr: "Shari (Utoro)" },
    lat: 44.1236,
    lng: 145.0702,
    kind: "nature",
    level: 2,
    tagline: "Un bout du monde sauvage, où l'ours brun est chez lui.",
    intro:
      "La péninsule de Shiretoko s'avance dans la mer d'Okhotsk, au nord-est de Hokkaidō. Presque sans routes, elle abrite l'une des plus fortes densités d'ours bruns du Japon, et figure au patrimoine mondial naturel depuis 2005. Les cinq lacs de Shiretoko se visitent par une passerelle surélevée ou, sous conditions, par un sentier au sol. Ici, les panneaux ne sont pas décoratifs : on les lit, et on les respecte.",
    photos: [
      { file: "shiretoko-vue.jpg", alt: "Un lac de Shiretoko se reflétant sous les montagnes de la péninsule, dans l'herbe verte d'été", credit: "663highland", license: "CC BY 2.5", source: "https://commons.wikimedia.org/wiki/File:140829_Ichiko_of_Shiretoko_Goko_Lakes_Hokkaido_Japan01s5.jpg" },
      { file: "shiretoko-1.jpg", alt: "Un des lacs de Shiretoko devant les montagnes de la péninsule, entouré d'herbes et de nénuphars", credit: "Suicasmo", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Shiretoko_Five_Lakes_20140811-1.jpg" },
      { file: "shiretoko-2.jpg", alt: "Le premier lac de Shiretoko sous un ciel bleu, avec les montagnes en arrière-plan", credit: "663highland", license: "CC BY 2.5", source: "https://commons.wikimedia.org/wiki/File:140829_Ichiko_of_Shiretoko_Goko_Lakes_Hokkaido_Japan02s5.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le panneau d'avertissement",
        context: "À l'entrée du sentier, souvent accompagné d'un dessin d'ours.",
        lines: [
          { jp: "{熊|くま}に {注意|ちゅうい}", fr: "Attention aux ours" },
          { jp: "ここは {熊|くま}の {生息地|せいそくち}です。", fr: "Ici, c'est l'habitat des ours." },
          { jp: "{食|た}べ{物|もの}を {与|あた}えないで ください。", fr: "Ne donnez pas de nourriture aux animaux." },
          { jp: "ごみは {持|も}ち{帰|かえ}って ください。", fr: "Remportez vos déchets." },
          { jp: "{鈴|すず}を つけて {歩|ある}きましょう。", fr: "Marchons en portant une clochette." },
        ],
        words: [
          ["{熊|くま}", "ours"],
          ["{注意|ちゅうい}", "attention"],
          ["{食|た}べ{物|もの}", "nourriture"],
          ["{鈴|すず}", "clochette"],
        ],
      },
      {
        type: "panneau",
        title: "Les consignes du parc",
        context: "Sur un panneau de bois, près du centre d'accueil.",
        lines: [
          { jp: "{知床国立公園|しれとここくりつこうえん}", fr: "Parc national de Shiretoko" },
          { jp: "{植物|しょくぶつ}を {取|と}らないで ください。", fr: "Ne cueillez pas les plantes." },
          { jp: "{動物|どうぶつ}に {近|ちか}づかないで ください。", fr: "Ne vous approchez pas des animaux." },
          { jp: "{道|みち}から {出|で}ないで ください。", fr: "Ne quittez pas le chemin." },
        ],
        words: [
          ["{植物|しょくぶつ}", "plante"],
          ["{動物|どうぶつ}", "animal"],
          ["{近|ちか}づく", "s'approcher"],
          ["{道|みち}", "chemin"],
        ],
      },
    ],
    culture:
      "Le nom 知床 (Shiretoko) vient de la langue aïnoue, sir etok, souvent compris comme « le bout de la terre ». Hokkaidō est couvert de noms aïnous écrits en kanji choisis pour leur son : Sapporo, Wakkanai, Noboribetsu… Les Aïnous voient dans l'ours un dieu (kamuy) venu visiter les humains, à qui l'on doit le respect. Lire ces noms, c'est entendre une autre langue que le japonais, qui était parlée ici bien avant.",
    quiz: [
      {
        q: "Que veut dire {熊|くま} ?",
        options: ["Cerf", "Ours", "Renard", "Oiseau"],
        answer: 1,
        why: "熊 = ours : le panneau « 熊に 注意 » vous prévient.",
      },
      {
        q: "Que demande le panneau « {食|た}べ{物|もの}を {与|あた}えないで ください » ?",
        options: ["D'apporter de quoi manger", "De ne pas nourrir les animaux", "De manger sur place", "De payer la nourriture"],
        answer: 1,
        why: "与える = donner ; ～ないで ください = ne faites pas.",
      },
      {
        q: "Que dois-je faire des déchets, selon « ごみは {持|も}ち{帰|かえ}って ください » ?",
        options: ["Les jeter dans l'eau", "Les laisser au sol", "Les remporter", "Les enterrer"],
        answer: 2,
        why: "持ち帰る = ramener avec soi.",
      },
    ],
  },
  {
    id: "noboribetsu-jigokudani",
    name: { jp: "{登別|のぼりべつ}{地獄谷|じごくだに}", fr: "Vallée de l'Enfer de Noboribetsu" },
    region: "hokkaido",
    pref: "{北海道|ほっかいどう}",
    city: { jp: "{登別|のぼりべつ}", fr: "Noboribetsu" },
    lat: 42.4963,
    lng: 141.1468,
    kind: "onsen",
    level: 2,
    tagline: "Une vallée fumante qui nourrit les bains de la ville.",
    intro:
      "Au-dessus de la station thermale de Noboribetsu, la vallée de l'Enfer (地獄谷) est un cratère volcanique où la terre fume, bouillonne et sent le soufre. Une passerelle de bois permet de la longer, à distance respectueuse. Plus bas, les hôtels et les bains publics puisent dans les mêmes eaux chaudes. Après la marche, on se plonge dans un bain : c'est l'occasion d'apprendre les règles du onsen, que les Japonais connaissent dès l'enfance.",
    photos: [
      { file: "noboribetsu-jigokudani-1.jpg", alt: "La vallée de l'Enfer de Noboribetsu : parois ocre, roches colorées et fumerolles", credit: "Calistemon", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Jigokudani_(Hell_Valley),_Noboribetsu_Onsen,_Hokkaido,_April_2023_10.jpg" },
      { file: "noboribetsu-jigokudani-2.jpg", alt: "Fumerolles et sol de soufre dans le cratère de la vallée de l'Enfer", credit: "Calistemon", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Jigokudani_(Hell_Valley),_Noboribetsu_Onsen,_Hokkaido,_April_2023_09.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les avertissements de la vallée",
        context: "Le long de la passerelle, sur des panneaux jaunes.",
        lines: [
          { jp: "{地獄谷|じごくだに}", fr: "Vallée de l'Enfer" },
          { jp: "{火山|かざん}ガスに {注意|ちゅうい}", fr: "Attention aux gaz volcaniques" },
          { jp: "{高温|こうおん}に {注意|ちゅうい}", fr: "Attention aux hautes températures" },
          { jp: "{遊歩道|ゆうほどう}から {出|で}ないで ください。", fr: "Ne quittez pas le sentier aménagé." },
        ],
        words: [
          ["{火山|かざん}", "volcan"],
          ["{高温|こうおん}", "haute température"],
          ["{遊歩道|ゆうほどう}", "sentier de promenade"],
        ],
      },
      {
        type: "enseigne",
        title: "Les noren à l'entrée des bains",
        context: "Devant les vestiaires.",
        lines: [
          { jp: "{男湯|おとこゆ}", fr: "Bain des hommes" },
          { jp: "{女湯|おんなゆ}", fr: "Bain des femmes" },
          { jp: "{脱衣所|だついじょ}", fr: "Vestiaire" },
          { jp: "{貸切風呂|かしきりぶろ}", fr: "Bain privatif (à réserver)" },
        ],
        words: [
          ["{男湯|おとこゆ}", "bain des hommes"],
          ["{女湯|おんなゆ}", "bain des femmes"],
          ["{脱衣所|だついじょ}", "vestiaire"],
        ],
      },
      {
        type: "panneau",
        title: "Les règles du bain",
        context: "Affichées dans le vestiaire, près des douches.",
        lines: [
          { jp: "{入|はい}る{前|まえ}に {体|からだ}を {洗|あら}って ください。", fr: "Lavez-vous avant d'entrer dans le bain." },
          { jp: "タオルを お{湯|ゆ}に {入|い}れないで ください。", fr: "Ne mettez pas la serviette dans l'eau." },
          { jp: "お{湯|ゆ}で {泳|およ}がないで ください。", fr: "Ne nagez pas dans le bain." },
          { jp: "{入浴後|にゅうよくご}は {水|みず}を {飲|の}みましょう。", fr: "Après le bain, buvons de l'eau." },
        ],
        words: [
          ["{洗|あら}う", "laver"],
          ["タオル", "serviette"],
          ["お{湯|ゆ}", "eau chaude"],
          ["{泳|およ}ぐ", "nager"],
        ],
      },
    ],
    culture:
      "Au onsen, on se lave d'abord, assis sur un petit tabouret devant un robinet, puis on entre dans le bain, propre. La petite serviette ne doit pas toucher l'eau : on la pose sur la tête ou sur le bord. Les bains sont séparés par sexe, 男湯 et 女湯, et on y entre nu. Le caractère 湯 (ゆ) signifie « eau chaude » : on le retrouve dans 銭湯, le bain public de quartier.",
    quiz: [
      {
        q: "Que veut dire {女湯|おんなゆ} ?",
        options: ["Bain des hommes", "Bain des femmes", "Sortie", "Vestiaire"],
        answer: 1,
        why: "女 = femme, 湯 = eau chaude, bain.",
      },
      {
        q: "Que demande le panneau « {入|はい}る{前|まえ}に {体|からだ}を {洗|あら}って ください » ?",
        options: ["De boire de l'eau", "De se laver avant d'entrer", "De payer", "De sortir"],
        answer: 1,
        why: "洗う = laver, 入る前に = avant d'entrer.",
      },
      {
        q: "Où ne faut-il pas mettre la serviette ?",
        options: ["Sur la tête", "Dans le vestiaire", "Dans l'eau du bain", "Sur le bord"],
        answer: 2,
        why: "« タオルを お湯に 入れないで ください » : pas de serviette dans l'eau.",
      },
    ],
  },
  {
    id: "aomori-sannai-maruyama",
    name: { jp: "{三内丸山遺跡|さんないまるやまいせき}", fr: "Site de Sannai-Maruyama" },
    region: "tohoku",
    pref: "{青森県|あおもりけん}",
    city: { jp: "{青森|あおもり}", fr: "Aomori" },
    lat: 40.8103,
    lng: 140.6975,
    kind: "histoire",
    level: 2,
    tagline: "Un grand village de la préhistoire, vieux de près de 6 000 ans.",
    intro:
      "À la lisière d'Aomori, un grand village de l'époque Jōmon a été mis au jour en 1992 lors de travaux de construction. Il est resté habité pendant environ 1 700 ans, ce qui est exceptionnel pour une société de chasseurs-cueilleurs. On y voit des habitations semi-enterrées reconstituées, de grands bâtiments sur poteaux, et six énormes piliers de châtaignier dressés à l'entrée. Le site est inscrit au patrimoine mondial depuis 2021.",
    photos: [
      { file: "aomori-sannai-maruyama-1.jpg", alt: "La grande tour de bois et une grande habitation au toit de chaume, à Sannai-Maruyama, au coucher du soleil", credit: "663highland", license: "CC BY 2.5", source: "https://commons.wikimedia.org/wiki/File:140913_Sannai-Maruyama_site_Aomori_Japan01bs6bs6.jpg" },
      { file: "aomori-sannai-maruyama-2.jpg", alt: "Habitations reconstituées de l'époque Jōmon sur la pelouse du site", credit: "Abasaa", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Pit_houses_(Sannai_Maruyama_Site).JPG" },
    ],
    readings: [
      {
        type: "plan",
        title: "Le plan du site",
        context: "Sur le panneau d'orientation, avec des symboles colorés.",
        lines: [
          { jp: "{竪穴住居|たてあなじゅうきょ}", fr: "Habitation semi-enterrée" },
          { jp: "{掘立柱建物|ほったてばしらたてもの}", fr: "Bâtiment sur poteaux" },
          { jp: "{大型竪穴住居|おおがたたてあなじゅうきょ}", fr: "Grande habitation semi-enterrée" },
          { jp: "{縄文時遊館|じょうもんじゆうかん}", fr: "Centre d'accueil et d'exposition" },
        ],
        words: [
          ["{住居|じゅうきょ}", "habitation"],
          ["{建物|たてもの}", "bâtiment"],
          ["{大型|おおがた}", "de grande taille"],
          ["{縄文|じょうもん}", "Jōmon (époque préhistorique)"],
        ],
      },
      {
        type: "panneau",
        title: "Les consignes du site",
        context: "Devant les habitations reconstituées.",
        lines: [
          { jp: "{土器|どき}に さわらないで ください。", fr: "Ne touchez pas les poteries." },
          { jp: "{遺物|いぶつ}を {持|も}ち{帰|かえ}らないで ください。", fr: "N'emportez aucun objet ancien." },
          { jp: "{立|た}ち{入|い}り{禁止|きんし}", fr: "Accès interdit" },
        ],
        words: [
          ["{土器|どき}", "poterie"],
          ["{遺物|いぶつ}", "objet ancien (vestige)"],
          ["{禁止|きんし}", "interdiction"],
        ],
      },
    ],
    culture:
      "Le mot 縄文 (じょうもん) vient des poteries de cette époque, décorées en pressant une corde (縄, なわ) dans l'argile fraîche : 縄 est la corde et 文 le motif. Le nom vient du chercheur américain Edward Morse qui, en 1877, trouva à Ōmori, près de Tōkyō, des poteries « cord marked » (marquées de corde) : une époque nommée d'après un simple motif de corde.",
    story: {
      title: "Le village de l'époque Jōmon",
      when: "environ 3900–2200 av. J.-C.",
      year: -3900,
      era: "{縄文時代|じょうもんじだい}",
      eraFr: "Époque Jōmon",
      text:
        "À Sannai-Maruyama, des gens ont vécu pendant plus d'un millénaire et demi, il y a environ 5 900 à 4 200 ans. Ils chassaient, pêchaient, ramassaient des noix et semblent avoir cultivé des châtaigniers autour du village. Ils fabriquaient de belles poteries et des figurines d'argile. On a aussi retrouvé du jade et de l'obsidienne venus de régions lointaines, preuve d'échanges sur de longues distances.\nLes fouilles, commencées en 1992 quand on voulait construire un stade, ont révélé l'ampleur du village. Le projet de stade a été abandonné et le site préservé. L'époque Jōmon, qui s'étend sur des milliers d'années, a précédé l'arrivée de la riziculture au Japon.",
      lines: [
        { jp: "{縄文|じょうもん}の {人|ひと}は ここで {暮|く}らしました。", fr: "Les gens du Jōmon ont vécu ici." },
        { jp: "{土器|どき}を つくって、{木|き}の {実|み}を {食|た}べました。", fr: "Ils fabriquaient des poteries et mangeaient des fruits à coque." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire {立|た}ち{入|い}り{禁止|きんし} ?",
        options: ["Entrée libre", "Accès interdit", "Fermé le lundi", "Photos autorisées"],
        answer: 1,
        why: "禁止 = interdiction ; 立ち入り = fait d'entrer.",
      },
      {
        q: "Que désigne {竪穴住居|たてあなじゅうきょ} sur le plan ?",
        options: ["Un musée", "Une habitation semi-enterrée", "Un temple", "Les toilettes"],
        answer: 1,
        why: "住居 = habitation : on y reconnaît un trou (穴) couvert d'un toit.",
      },
      {
        q: "Que demande le panneau « {土器|どき}に さわらないで ください » ?",
        options: ["D'acheter une poterie", "De ne pas toucher les poteries", "De les photographier", "De les rapporter"],
        answer: 1,
        why: "さわる = toucher ; ～ないで ください = ne faites pas.",
      },
    ],
  },
  {
    id: "aomori-nebuta",
    name: { jp: "{青森|あおもり}ねぶた{祭|まつり}", fr: "Nebuta Matsuri d'Aomori" },
    region: "tohoku",
    pref: "{青森県|あおもりけん}",
    city: { jp: "{青森|あおもり}", fr: "Aomori" },
    lat: 40.8296,
    lng: 140.7359,
    kind: "festival",
    level: 2,
    tagline: "Des lanternes géantes, des danseurs en transe et un cri : Rasserā !",
    intro:
      "Chaque année du 2 au 7 août, Aomori s'illumine. Des chars portant d'immenses lanternes de papier, les ねぶた, représentant des guerriers et des dieux, traversent la ville dans le bruit des flûtes et des tambours. Les danseurs sautent en criant ラッセラー. Toute l'année, on peut voir les chars gagnants au musée Nebuta « Wa Rasse », en face de la gare, et s'imaginer l'ambiance de ces six nuits.",
    photos: [
      { file: "aomori-nebuta-vue.jpg", alt: "Un char Nebuta illuminé la nuit, avec deux guerriers aux visages peints et des lanternes", credit: "Fisherman", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Aomori_Nebuta_Festival_Float_August_2006.jpg" },
      { file: "aomori-nebuta-2.jpg", alt: "Un char Nebuta illuminé exposé au musée, avec une enseigne et des lanternes jaunes", credit: "Wmpearl", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Float_at_Nebuta_Museum_Wa-rasse_IV.JPG" },
    ],
    readings: [
      {
        type: "affiche",
        title: "L'affiche du festival",
        context: "Collée dans les rues et à la gare en été.",
        lines: [
          { jp: "{青森|あおもり}ねぶた{祭|まつり}", fr: "Festival Nebuta d'Aomori" },
          { jp: "8{月|がつ}{2日|ふつか}～{7日|なのか}", fr: "Du 2 au 7 août" },
          { jp: "ラッセラー！ ラッセラー！", fr: "Rasserā ! Rasserā ! (cri des danseurs)" },
          { jp: "{夜|よる}の {運行|うんこう}", fr: "Défilé de nuit" },
          { jp: "{最終日|さいしゅうび}は {花火|はなび}", fr: "Dernier jour : feux d'artifice" },
        ],
        words: [
          ["{祭|まつり}", "fête, festival"],
          ["{夜|よる}", "nuit, soir"],
          ["{運行|うんこう}", "défilé (circulation des chars)"],
          ["{花火|はなび}", "feux d'artifice"],
        ],
      },
      {
        type: "enseigne",
        title: "L'enseigne du musée sous le char",
        context: "Au-dessus de l'exposition, sur un bandeau lumineux bleu et blanc.",
        photo: 1,
        lines: [
          { jp: "{青森市|あおもりし}{文化|ぶんか}{観光|かんこう}{交流|こうりゅう}{施設|しせつ}", fr: "Équipement culturel, touristique et d'échanges de la ville d'Aomori" },
          { jp: "ねぶたの{家|いえ} ワ・ラッセ", fr: "La maison du Nebuta, Wa Rasse" },
        ],
        words: [
          ["{観光|かんこう}", "tourisme"],
          ["{文化|ぶんか}", "culture"],
          ["{施設|しせつ}", "équipement, installation"],
        ],
      },
      {
        type: "billet",
        title: "Le billet du musée Wa Rasse",
        context: "Au guichet du musée, près de la gare d'Aomori.",
        lines: [
          { jp: "ねぶたの{家|いえ} ワ・ラッセ", fr: "La maison du Nebuta, Wa Rasse" },
          { jp: "{入館券|にゅうかんけん}", fr: "Billet d'entrée" },
          { jp: "{大人|おとな} 800{円|えん}", fr: "Adulte : 800 yens" },
          { jp: "{当日|とうじつ}のみ {有効|ゆうこう}", fr: "Valable le jour même seulement" },
        ],
        words: [
          ["{入館券|にゅうかんけん}", "billet d'entrée (musée)"],
          ["{家|いえ}", "maison"],
          ["{当日|とうじつ}", "le jour même"],
        ],
      },
    ],
    culture:
      "Les spectateurs peuvent participer ! Ceux qui dansent à côté des chars s'appellent ハネト (跳人), « sauteurs ». Ils portent un costume traditionnel orné de clochettes et lancent le cri ラッセラー à chaque saut. Pour danser avec les chars, il faut porter le costume, que l'on peut louer ou acheter à Aomori. L'origine du nom ねぶた est discutée, mais on le rapproche souvent du mot ねむた (« somnolent »), car la fête chasserait la fatigue de l'été.",
    quiz: [
      {
        q: "Quelles sont les dates du festival sur l'affiche ?",
        options: ["Du 1er au 3 août", "Du 2 au 7 août", "Du 7 au 12 août", "Du 15 au 20 août"],
        answer: 1,
        why: "L'affiche indique « 8月 2日～7日 » : du 2 au 7 août.",
      },
      {
        q: "Combien coûte le billet adulte du musée Wa Rasse ?",
        options: ["500{円|えん}", "650{円|えん}", "800{円|えん}", "1,200{円|えん}"],
        answer: 2,
        why: "Le billet affiche « 大人 800円 ».",
      },
      {
        q: "Que crient les danseurs ?",
        options: ["ワッショイ", "ラッセラー", "ヨイショ", "バンザイ"],
        answer: 1,
        why: "L'affiche reproduit le cri : ラッセラー !",
      },
    ],
  },
  {
    id: "hiraizumi-chusonji",
    name: { jp: "{中尊寺|ちゅうそんじ}", fr: "Temple Chūson-ji et son pavillon d'or" },
    region: "tohoku",
    pref: "{岩手県|いわてけん}",
    city: { jp: "{平泉|ひらいずみ}", fr: "Hiraizumi" },
    lat: 38.9988,
    lng: 141.1002,
    kind: "temple",
    level: 2,
    tagline: "Un petit pavillon tout doré, au bout d'une allée de cèdres.",
    intro:
      "À Hiraizumi, une longue pente ombragée de vieux cèdres monte vers Chūson-ji, temple devenu somptueux au XIIe siècle. Au sommet, le Konjikidō, le « pavillon d'or », renferme, sous une enveloppe de béton et de verre, une chapelle recouverte de laque et de feuilles d'or, ornée de nacre. Ce n'est pas le plus grand édifice, mais l'un des plus précieux, et il a survécu à huit siècles. L'ensemble de Hiraizumi est inscrit au patrimoine mondial depuis 2011.",
    photos: [
      { file: "hiraizumi-chusonji-vue.jpg", alt: "Un pavillon de bois de Chūson-ji entouré d'érables rouges et de ginkgos jaunes à l'automne", credit: "skyseeker", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Golden_Hall,_Chusonji_temple,_Hiraizumi_-_Nov_13,_2011.jpg" },
      { file: "hiraizumi-chusonji-2.jpg", alt: "L'ancien pavillon protecteur du Konjikidō, en bois, sous la neige", credit: "Suicasmo", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Konjikido_Ooido_(Chusonji)_20201228.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les consignes du pavillon d'or",
        context: "Devant l'entrée du Konjikidō.",
        lines: [
          { jp: "{金色堂|こんじきどう}", fr: "Pavillon d'or" },
          { jp: "{堂内|どうない}は {撮影禁止|さつえいきんし}", fr: "Photographie interdite à l'intérieur" },
          { jp: "{静|しず}かに {拝観|はいかん}して ください。", fr: "Visitez en silence, s'il vous plaît." },
        ],
        words: [
          ["{堂内|どうない}", "à l'intérieur du pavillon"],
          ["{撮影|さつえい}", "prise de vue, photographie"],
          ["{禁止|きんし}", "interdiction"],
          ["{静|しず}か", "calme, silencieux"],
        ],
      },
      {
        type: "dialogue",
        title: "Au guichet des billets",
        context: "Vous achetez deux billets d'entrée.",
        lines: [
          { jp: "すみません。{拝観券|はいかんけん}を {二枚|にまい} ください。", fr: "Excusez-moi. Deux billets d'entrée, s'il vous plaît.", note: "Vous" },
          { jp: "はい。{二枚|にまい}ですね。", fr: "Oui. Deux billets, c'est bien cela ?", note: "Employé" },
          { jp: "{金色堂|こんじきどう}は どこですか。", fr: "Où est le pavillon d'or ?", note: "Vous" },
          { jp: "この {坂|さか}を {登|のぼ}って ください。", fr: "Montez cette pente, s'il vous plaît.", note: "Employé" },
          { jp: "ありがとうございます。", fr: "Merci beaucoup.", note: "Vous" },
        ],
        words: [
          ["{拝観券|はいかんけん}", "billet de visite (temple)"],
          ["{二枚|にまい}", "deux (feuilles, billets)"],
          ["{坂|さか}", "pente"],
          ["{登|のぼ}る", "monter"],
        ],
      },
    ],
    culture:
      "Le billet pour un temple s'appelle souvent 拝観券 : 拝 signifie « adorer » et 観 « voir ». On le compte avec 枚 (まい), le même compteur que pour les feuilles de papier et les tickets : 一枚 (いちまい), 二枚 (にまい). Dans les temples, il y a souvent des zones où l'on ne photographie pas : la mention 撮影禁止 est un classique, et on la respecte sans discuter.",
    story: {
      title: "Les Fujiwara du Nord et la mort de Yoshitsune",
      when: "XIIe siècle, 1189",
      year: 1189,
      era: "{平安時代|へいあんじだい}",
      eraFr: "Époque Heian",
      text:
        "Au XIIe siècle, les Fujiwara du Nord règnent depuis Hiraizumi sur le nord de Honshū pendant près d'un siècle. Ils y font construire des temples d'une grande richesse, dont Chūson-ji, grâce à l'or de la région. Leur capitale rivalise alors avec Kyōto.\nEn 1189, Minamoto no Yoshitsune, héros de la guerre contre les Taira, y avait trouvé refuge. Son frère Yoritomo, devenu maître du pays, voulait sa mort. Sous la pression, les Fujiwara l'attaquent : Yoshitsune meurt alors, d'après la tradition. Peu après, Yoritomo détruit leur lignée et la grandeur de Hiraizumi s'achève. Cinq siècles plus tard, en 1689, le poète Bashō visite le site et compose un haïku devenu célèbre.",
      lines: [
        { jp: "{夏草|なつくさ}や {兵|つわもの}どもが {夢|ゆめ}の{跡|あと}", fr: "Herbes d'été : de la gloire des guerriers, il ne reste qu'un rêve.", note: "Haïku de Bashō" },
        { jp: "{金色堂|こんじきどう}は まだ {光|ひか}っています。", fr: "Le pavillon d'or brille encore." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire {撮影禁止|さつえいきんし} ?",
        options: ["Photographie interdite", "Entrée gratuite", "Parlez fort", "Chaussures interdites"],
        answer: 0,
        why: "撮影 = prise de vue ; 禁止 = interdiction.",
      },
      {
        q: "Combien de billets le visiteur demande-t-il ?",
        options: ["Un", "Deux", "Trois", "Quatre"],
        answer: 1,
        why: "Il dit « 二枚 ください » : deux.",
      },
      {
        q: "Que doit faire le visiteur pour atteindre le pavillon d'or ?",
        options: ["Prendre le train", "Descendre l'escalier", "Monter la pente", "Traverser le pont"],
        answer: 2,
        why: "L'employé répond « この 坂を 登って ください » : monter cette pente.",
      },
    ],
  },
  {
    id: "matsushima",
    name: { jp: "{松島|まつしま}", fr: "Baie de Matsushima" },
    region: "tohoku",
    pref: "{宮城県|みやぎけん}",
    city: { jp: "{松島町|まつしままち}", fr: "Matsushima" },
    lat: 38.3678,
    lng: 141.0627,
    kind: "nature",
    level: 2,
    tagline: "Plus de deux cents îlots couverts de pins, à parcourir en bateau.",
    intro:
      "La baie de Matsushima est semée de plus de deux cents îles couvertes de pins, sculptées par la mer. Elle compte parmi les trois plus belles vues du Japon (日本三景). Depuis l'embarcadère, de petits bateaux de promenade font le tour des îlots en une cinquantaine de minutes, avec des mouettes qui suivent le sillage. Sur la rive, on peut aussi se promener entre les cafés et les boutiques qui vendent des huîtres et des gâteaux.",
    photos: [
      { file: "matsushima-vue.jpg", alt: "Les îlots couverts de pins de la baie de Matsushima, vus d'en haut à travers les cerisiers en fleurs", credit: "Makoto_Lab", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Miyagi-Landscape_of_cherry_blossoms_and_Matsushima_Bay-xl.jpg" },
      { file: "matsushima-1.jpg", alt: "Des îlots couverts de pins et aux falaises claires dans la baie de Matsushima", credit: "Suicasmo", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Matsushima_20201227.jpg" },
      { file: "matsushima-2.jpg", alt: "Un bateau de promenade blanc naviguant entre les îles de la baie de Matsushima, des mouettes sur l'eau", credit: "Cheng-en Cheng", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:Matsushima_(Matsushima_Bay).jpg" },
    ],
    readings: [
      {
        type: "billet",
        title: "Le billet du bateau de promenade",
        context: "Acheté au guichet de l'embarcadère.",
        lines: [
          { jp: "{松島島巡|まつしましまめぐ}り{観光船|かんこうせん}", fr: "Bateau de promenade autour des îles de Matsushima" },
          { jp: "{乗船券|じょうせんけん}", fr: "Billet d'embarquement" },
          { jp: "{大人|おとな} 1,500{円|えん}", fr: "Adulte : 1 500 yens" },
          { jp: "{当日|とうじつ}のみ {有効|ゆうこう}", fr: "Valable le jour même seulement" },
        ],
        words: [
          ["{乗船券|じょうせんけん}", "billet de bateau"],
          ["{観光船|かんこうせん}", "bateau de tourisme"],
          ["{島|しま}", "île"],
        ],
      },
      {
        type: "panneau",
        title: "Les indications de l'embarcadère",
        context: "Au bord de l'eau, près du quai.",
        lines: [
          { jp: "きっぷ うりば", fr: "Guichet des billets" },
          { jp: "{乗|の}り{場|ば}", fr: "Embarcadère" },
          { jp: "{待合所|まちあいしょ}", fr: "Salle d'attente" },
          { jp: "お{手洗|てあら}い", fr: "Toilettes" },
        ],
        words: [
          ["きっぷ", "billet"],
          ["{乗|の}り{場|ば}", "embarcadère"],
          ["{待合所|まちあいしょ}", "salle d'attente"],
        ],
      },
      {
        type: "annonce",
        title: "L'annonce à bord",
        context: "Au haut-parleur du bateau.",
        lines: [
          { jp: "ご{乗船|じょうせん}ありがとうございます。", fr: "Merci d'être monté à bord." },
          { jp: "この {船|ふね}は {松島湾|まつしまわん}を {約|やく}50{分|ふん}で まわります。", fr: "Ce bateau fait le tour de la baie de Matsushima en environ 50 minutes." },
          { jp: "{足元|あしもと}に {気|き}を つけて ください。", fr: "Faites attention où vous mettez les pieds." },
          { jp: "まもなく {到着|とうちゃく}します。", fr: "Nous arrivons bientôt." },
        ],
        words: [
          ["{船|ふね}", "bateau"],
          ["まわる", "faire le tour"],
          ["まもなく", "bientôt"],
          ["{到着|とうちゃく}", "arrivée"],
        ],
      },
    ],
    culture:
      "Matsushima fait partie des 日本三景 (にほんさんけい), les « trois vues du Japon », avec Amanohashidate (Kyōto) et Miyajima (Hiroshima). Cette liste date du XVIIe siècle, où un lettré, Hayashi Gahō, a classé ces trois paysages comme les plus beaux. Un vers célèbre, « Matsushima ya, aa Matsushima ya », est souvent attribué à Bashō, qui y fut très ému, mais il n'est pas de lui.",
    quiz: [
      {
        q: "Combien coûte le billet adulte du bateau ?",
        options: ["800{円|えん}", "1,500{円|えん}", "2,500{円|えん}", "3,000{円|えん}"],
        answer: 1,
        why: "Le billet affiche « 大人 1,500円 ».",
      },
      {
        q: "Que veut dire きっぷ うりば ?",
        options: ["Salle d'attente", "Guichet des billets", "Toilettes", "Embarcadère"],
        answer: 1,
        why: "きっぷ = billet, うりば = lieu de vente.",
      },
      {
        q: "Combien de temps dure le tour, selon l'annonce ?",
        options: ["Environ 15 minutes", "Environ 30 minutes", "Environ 50 minutes", "Environ 2 heures"],
        answer: 2,
        why: "L'annonce dit « 約50分 » : environ 50 minutes.",
      },
    ],
  },
  {
    id: "aizu-tsuruga-jo",
    name: { jp: "{鶴ヶ城|つるがじょう}", fr: "Château Tsuruga d'Aizu-Wakamatsu" },
    region: "tohoku",
    pref: "{福島県|ふくしまけん}",
    city: { jp: "{会津若松|あいづわかまつ}", fr: "Aizu-Wakamatsu" },
    lat: 37.4875,
    lng: 139.93,
    kind: "chateau",
    level: 2,
    tagline: "Un donjon blanc aux tuiles rouges, témoin d'une guerre perdue.",
    intro:
      "Le château d'Aizu-Wakamatsu, appelé Tsuruga-jō (« château de la grue »), est reconnaissable à son donjon blanc coiffé de tuiles rouges, rares au Japon. Le donjon actuel date de 1965 et abrite un musée sur l'histoire de la région d'Aizu. Au cours de la visite, on lit des panneaux, on grimpe d'étage en étage jusqu'à la vue sur la ville, puis l'on goûte aux spécialités locales dans les restaurants au pied du château.",
    photos: [
      { file: "aizu-tsuruga-jo-1.jpg", alt: "Le donjon blanc du château Tsuruga, sur ses hauts murs de pierre, sous un ciel bleu", credit: "Kiha 40-2020", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:%E9%B6%B4%E3%83%B6%E5%9F%8E.jpg" },
      { file: "aizu-tsuruga-jo-2.jpg", alt: "Le donjon aux tuiles rouges et sa muraille blanche, au-dessus d'une grande pelouse", credit: "くろふね", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:%E4%BC%9A%E6%B4%A5%E8%8B%A5%E6%9D%BE%E9%B6%B4%E3%83%B6%E5%9F%8E20190810-P1040138.jpg" },
    ],
    readings: [
      {
        type: "billet",
        title: "Le billet du donjon",
        context: "Au guichet, au pied de la tour.",
        lines: [
          { jp: "{若松城|わかまつじょう} {天守閣|てんしゅかく}", fr: "Donjon du château de Wakamatsu" },
          { jp: "{入場券|にゅうじょうけん}", fr: "Billet d'entrée" },
          { jp: "{大人|おとな} 520{円|えん}", fr: "Adulte : 520 yens" },
          { jp: "{当日|とうじつ}のみ {有効|ゆうこう}", fr: "Valable le jour même seulement" },
        ],
        words: [
          ["{天守閣|てんしゅかく}", "donjon"],
          ["{入場券|にゅうじょうけん}", "billet d'entrée"],
          ["{当日|とうじつ}", "le jour même"],
        ],
      },
      {
        type: "panneau",
        title: "Les indications dans le donjon",
        context: "Dans les escaliers et aux étages.",
        lines: [
          { jp: "{順路|じゅんろ}", fr: "Sens de la visite" },
          { jp: "{階段|かいだん}", fr: "Escalier" },
          { jp: "{展示室|てんじしつ}", fr: "Salle d'exposition" },
          { jp: "{五階|ごかい} {展望|てんぼう}", fr: "5e niveau : vue panoramique" },
          { jp: "{出口|でぐち}", fr: "Sortie" },
        ],
        words: [
          ["{順路|じゅんろ}", "sens de la visite"],
          ["{階段|かいだん}", "escalier"],
          ["{展望|てんぼう}", "vue panoramique"],
          ["{出口|でぐち}", "sortie"],
        ],
      },
      {
        type: "menu",
        title: "Le menu d'un restaurant d'Aizu",
        context: "Dans une rue près du château.",
        lines: [
          { jp: "ソースカツ{丼|どん}", fr: "Bol de riz au porc pané et sauce", price: "1,300円" },
          { jp: "わっぱ{飯|めし}", fr: "Riz en boîte de bois, garni", price: "1,500円" },
          { jp: "こづゆ", fr: "Soupe de fête d'Aizu aux ingrédients secs", price: "500円" },
          { jp: "{馬刺|ばさ}し", fr: "Sashimi de cheval", price: "1,200円" },
          { jp: "みそ{田楽|でんがく}", fr: "Brochette grillée au miso", price: "600円" },
        ],
        words: [
          ["ソースカツ{丼|どん}", "bol de porc pané à la sauce"],
          ["{馬刺|ばさ}し", "sashimi de cheval"],
          ["{田楽|でんがく}", "brochette au miso (dengaku)"],
        ],
      },
    ],
    culture:
      "La toiture de ce château est en tuiles rouges, ce qui est très rare, car la plupart sont grises ou noires. Ces tuiles vernissées, rouges à l'origine, résistent bien au gel des hivers d'Aizu. Le donjon fut reconstruit en 1965 avec des tuiles noires, puis refait en rouge en 2011. D'où le surnom « 赤瓦 » (あかがわら), tuiles rouges. Le nom 鶴ヶ城 (« château de la grue ») est bien plus utilisé que le nom officiel 若松城.",
    story: {
      title: "1868 : le siège d'Aizu et les Byakkotai",
      when: "automne 1868",
      year: 1868,
      era: "{幕末|ばくまつ}",
      eraFr: "Bakumatsu, fin du shogunat",
      text:
        "En 1868, pendant la guerre de Boshin, le domaine d'Aizu, resté fidèle au shogun, est attaqué par l'armée du nouveau gouvernement. Son seigneur, Matsudaira Katamori, avait servi le shogun à Kyōto et reste considéré comme un ennemi. À l'automne, le château Tsuruga est assiégé pendant environ un mois, sous le feu des canons.\nDes jeunes samouraïs de 16 et 17 ans forment une unité, les Byakkotai (« troupe du tigre blanc »). Une vingtaine d'entre eux, séparés de leurs camarades, voient depuis une colline des flammes s'élever de la ville et croient le château perdu. Dix-neuf se donnent la mort. Un seul survit. Le château se rend peu après. Leur tombe, sur le mont Iimori, est encore visitée aujourd'hui.",
      lines: [
        { jp: "{白虎隊|びゃっこたい}は {若|わか}い {武士|ぶし}たちの {部隊|ぶたい}でした。", fr: "Les Byakkotai étaient une unité de jeunes samouraïs." },
        { jp: "{会津|あいづ}の {人|ひと}は {今|いま}も {白虎隊|びゃっこたい}を {忘|わす}れません。", fr: "Les gens d'Aizu n'oublient pas les Byakkotai." },
      ],
    },
    quiz: [
      {
        q: "Combien coûte le billet adulte du donjon ?",
        options: ["320{円|えん}", "520{円|えん}", "820{円|えん}", "1,200{円|えん}"],
        answer: 1,
        why: "Le billet affiche « 大人 520円 ».",
      },
      {
        q: "Que veut dire {順路|じゅんろ} ?",
        options: ["Sortie", "Escalier", "Sens de la visite", "Toilettes"],
        answer: 2,
        why: "順路 indique le parcours à suivre dans les salles.",
      },
      {
        q: "Quel plat de ce menu est un sashimi de cheval ?",
        options: ["こづゆ", "{馬刺|ばさ}し", "みそ{田楽|でんがく}", "わっぱ{飯|めし}"],
        answer: 1,
        why: "馬 = cheval et 刺し = tranches crues : 馬刺し.",
      },
    ],
  },
];
