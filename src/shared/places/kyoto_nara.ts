import type { Place } from "./types.ts";

export const KYOTO_NARA: Place[] = [
  {
    id: "kyoto-fushimi-inari",
    name: { jp: "{伏見稲荷大社|ふしみいなりたいしゃ}", fr: "Fushimi Inari-taisha" },
    region: "kansai",
    pref: "{京都府|きょうとふ}",
    city: { jp: "{京都市|きょうとし}", fr: "Kyoto" },
    lat: 34.9671,
    lng: 135.7727,
    kind: "sanctuaire",
    level: 2,
    tagline: "Des milliers de torii vermillon qui montent dans la forêt.",
    intro:
      "Au pied de la colline d'Inari, le sanctuaire est dédié à la divinité du riz et des affaires. Derrière le bâtiment principal commence le célèbre sentier des torii : des milliers de portiques rouges, serrés les uns contre les autres, qui grimpent à travers la forêt jusqu'au sommet. Presque chaque portique a été offert par une entreprise ou un particulier, et son nom est écrit dessus. Comptez environ deux heures pour l'aller-retour.",
    photos: [
      { file: "kyoto-fushimi-inari-1.jpg", alt: "Deux files de torii vermillon sur le sentier de Fushimi Inari : on monte à droite, on redescend à gauche.", credit: "Basile Morin", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Double_torii_path_at_Fushimi_Inari_Taisha_Shrine,_Kyoto,_Japan.jpg" },
      { file: "kyoto-fushimi-inari-2.jpg", alt: "Le panneau rouge et blanc « Fushimi Inari-taisha » au-dessus des portiques de la gare JR d'Inari.", credit: "そらみみ", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Billboard_of_Fushimi_Inari_Grand_Shrine_in_Inari_Station.JPG" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le panneau de la gare d'Inari",
        context: "Au-dessus des portiques de la gare JR d'Inari, juste en face du sanctuaire.",
        photo: 1,
        lines: [
          { jp: "ようこそ お{参|まい}りに", fr: "Bienvenue, pour votre visite (au sanctuaire)" },
          { jp: "{伏見稲荷大社|ふしみいなりたいしゃ}", fr: "Sanctuaire Fushimi Inari" },
          { jp: "JR{西日本|にしにほん}　{稲荷駅|いなりえき}", fr: "JR Ouest, gare d'Inari" },
          { jp: "お{手洗|てあら}い", fr: "Toilettes", note: "Sur le panneau bleu, avec la flèche." },
          { jp: "のりこし{精算機|せいさんき}", fr: "Machine pour régler un supplément de trajet" },
        ],
        words: [
          ["お{参|まい}り", "visite (d'un sanctuaire ou d'un temple)"],
          ["{稲荷駅|いなりえき}", "gare d'Inari"],
          ["お{手洗|てあら}い", "toilettes"],
          ["{精算機|せいさんき}", "machine de paiement / régularisation"],
        ],
      },
      {
        type: "panneau",
        title: "Les inscriptions sur les torii",
        context: "Sur le dos de chaque portique, en lettres noires. Les noms de donateurs varient.",
        lines: [
          { jp: "{奉納|ほうのう}", fr: "Offrande", note: "Écrit en gros sur le pilier." },
          { jp: "{株式会社|かぶしきがいしゃ}○○", fr: "Société anonyme ○○ (le nom du donateur)" },
          { jp: "{令和|れいわ}3{年|ねん}12{月|がつ}", fr: "Décembre de la 3e année de l'ère Reiwa (2021)", note: "La date du don." },
        ],
        words: [
          ["{奉納|ほうのう}", "offrande"],
          ["{鳥居|とりい}", "portique de sanctuaire"],
          ["{株式会社|かぶしきがいしゃ}", "société anonyme"],
          ["{令和|れいわ}", "ère Reiwa (depuis 2019)"],
        ],
      },
      {
        type: "plan",
        title: "Le plan de la montagne",
        context: "Un plan à l'entrée du sentier.",
        lines: [
          { jp: "{稲荷山|いなりやま}", fr: "Le mont Inari" },
          { jp: "{千本鳥居|せんぼんとりい}", fr: "Les mille torii" },
          { jp: "{奥社奉拝所|おくしゃほうはいしょ}", fr: "Le lieu de prière de l'Oku-sha (sanctuaire du fond)" },
          { jp: "{山頂|さんちょう}まで {約|やく}2{時間|じかん}", fr: "Environ 2 heures jusqu'au sommet (aller-retour)" },
        ],
        words: [
          ["{山|やま}", "montagne"],
          ["{山頂|さんちょう}", "sommet"],
          ["{約|やく}", "environ"],
        ],
      },
    ],
    culture:
      "Les statues de renard (kitsune) qui gardent le sanctuaire ne sont pas de simples décors : ce sont les messagers d'Inari, la divinité du riz. Presque tous tiennent quelque chose dans la gueule, souvent une clé, celle du grenier à riz. Les commerçants viennent ici prier pour leurs affaires, et c'est pourquoi tant d'entreprises offrent un torii. Le prix d'un portique dépend de sa taille, et le nom du donateur y est inscrit avec la date.",
    quiz: [
      {
        q: "Que veut dire le panneau bleu « お{手洗|てあら}い » ?",
        options: ["Billetterie", "Sortie", "Toilettes", "Consigne"],
        answer: 2,
        why: "お手洗い est une façon polie de dire « toilettes ».",
      },
      {
        q: "Que signifie « {奉納|ほうのう} » écrit sur un pilier de torii ?",
        options: ["Offrande", "Interdit", "Sortie", "Prix"],
        answer: 0,
        why: "奉納 veut dire « offrir (à une divinité) » : le torii est un don.",
      },
      {
        q: "Selon le plan, combien de temps faut-il jusqu'au sommet ?",
        options: ["Environ 20 minutes", "Environ 2 heures", "Environ 5 heures"],
        answer: 1,
        why: "Le plan dit 約2時間 : environ deux heures.",
      },
    ],
  },
  {
    id: "kyoto-kinkakuji",
    name: { jp: "{金閣寺|きんかくじ}", fr: "Kinkaku-ji, le Pavillon d'or" },
    region: "kansai",
    pref: "{京都府|きょうとふ}",
    city: { jp: "{京都市|きょうとし}", fr: "Kyoto" },
    lat: 35.0394,
    lng: 135.7292,
    kind: "temple",
    level: 2,
    tagline: "Un pavillon recouvert de feuilles d'or, face à son étang.",
    intro:
      "Son nom officiel est Rokuon-ji, mais tout le monde dit Kinkaku-ji, « le temple du pavillon d'or ». Le bâtiment de trois étages, couvert de feuilles d'or sur ses deux étages supérieurs, se reflète dans l'étang Kyōko-chi. On ne peut pas entrer dans le pavillon : on le regarde depuis la rive, puis un sentier fléché traverse le jardin jusqu'à la sortie. Le billet d'entrée est un petit talisman en papier.",
    photos: [
      { file: "kyoto-kinkakuji-1.jpg", alt: "Le Pavillon d'or et son reflet dans l'étang, par temps ensoleillé.", credit: "Basile Morin", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Water_reflection_of_Kinkaku-ji_Temple_a_sunny_day,_Kyoto,_Japan.jpg" },
      { file: "kyoto-kinkakuji-2.jpg", alt: "Le Pavillon d'or vu depuis l'autre rive de l'étang, entouré de pins.", credit: "Martin Falbisoner", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Kinkaku-ji_in_November_2016_-04.jpg" },
    ],
    readings: [
      {
        type: "billet",
        title: "Le billet d'entrée",
        context: "Un billet en forme de talisman (o-fuda), à garder en souvenir.",
        lines: [
          { jp: "{金閣|きんかく}　{鹿苑寺|ろくおんじ}", fr: "Kinkaku, temple Rokuon-ji" },
          { jp: "{拝観券|はいかんけん}", fr: "Billet de visite" },
        ],
        words: [
          ["{拝観券|はいかんけん}", "billet de visite (temple)"],
          ["{金閣|きんかく}", "le pavillon d'or"],
        ],
      },
      {
        type: "panneau",
        title: "Le tarif et les horaires",
        context: "Près de l'entrée, au guichet.",
        lines: [
          { jp: "{拝観料|はいかんりょう}", fr: "Droit d'entrée" },
          { jp: "{大人|おとな}　500{円|えん}", fr: "Adulte : 500 yens" },
          { jp: "{小中学生|しょうちゅうがくせい}　400{円|えん}", fr: "Écoliers et collégiens : 400 yens" },
          { jp: "{拝観時間|はいかんじかん}　9:00〜17:00", fr: "Heures de visite : de 9 h à 17 h" },
        ],
        words: [
          ["{大人|おとな}", "adulte"],
          ["{円|えん}", "yen"],
          ["{拝観料|はいかんりょう}", "droit d'entrée (temple)"],
        ],
      },
      {
        type: "panneau",
        title: "Le sens de la visite",
        context: "Des flèches le long du sentier.",
        lines: [
          { jp: "{順路|じゅんろ}", fr: "Parcours (sens de la visite)" },
          { jp: "ここから {先|さき}は {立入禁止|たちいりきんし}", fr: "Il est interdit d'entrer au-delà d'ici" },
          { jp: "{出口|でぐち}", fr: "Sortie" },
        ],
        words: [
          ["{順路|じゅんろ}", "parcours"],
          ["{出口|でぐち}", "sortie"],
          ["{立入禁止|たちいりきんし}", "entrée interdite"],
        ],
      },
    ],
    culture:
      "Le billet-talisman est un petit clin d'œil : dans les temples, on achète d'habitude des amulettes (omamori) pour se protéger. Ici, le simple billet d'entrée joue ce rôle, et beaucoup de visiteurs le gardent dans leur portefeuille ou le collent dans un carnet. À la sortie, une boutique vend de vraies amulettes et des cartes de vœux. Quant à l'or, il s'agit de feuilles posées sur du vernis : le pavillon n'est pas en or massif.",
    story: {
      title: "Le pavillon du shogun, brûlé en 1950",
      when: "1397 et 1950",
      year: 1397,
      era: "{室町時代|むろまちじだい}",
      eraFr: "Époque de Muromachi",
      text:
        "En 1397, le troisième shogun Ashikaga Yoshimitsu fait construire une villa de retraite au nord de Kyoto. Il y reçoit des invités et des envoyés, et le pavillon doré en est le joyau. À sa mort, la villa devient un temple zen, que l'on appelle Rokuon-ji d'après le nom posthume de Yoshimitsu.\nLe pavillon a traversé les siècles, jusqu'à la nuit du 2 juillet 1950 : un jeune moine du temple y met le feu et le bâtiment brûle entièrement. Il a ensuite été reconstruit à l'identique, et l'ouvrage s'est achevé en 1955. L'écrivain Mishima Yukio s'est inspiré de cet incendie pour son roman « Le Pavillon d'or ». Ce que l'on voit aujourd'hui est donc une reconstruction, fidèle à l'original.",
      lines: [
        { jp: "{足利義満|あしかがよしみつ}が {金閣|きんかく}を {建|た}てました。", fr: "Ashikaga Yoshimitsu a fait construire le Pavillon d'or." },
        { jp: "{金閣|きんかく}は 1950{年|ねん}に {燃|も}えました。", fr: "Le Pavillon d'or a brûlé en 1950." },
      ],
    },
    quiz: [
      {
        q: "Combien coûte l'entrée pour un adulte ?",
        options: ["400 yens", "500 yens", "1 000 yens"],
        answer: 1,
        why: "Le panneau dit 大人 500円.",
      },
      {
        q: "Que veut dire « {出口|でぐち} » ?",
        options: ["Entrée", "Toilettes", "Sortie", "Billet"],
        answer: 2,
        why: "出口 est la sortie (出る = sortir, 口 = ouverture).",
      },
      {
        q: "Jusqu'à quelle heure peut-on visiter ?",
        options: ["15 h", "17 h", "19 h"],
        answer: 1,
        why: "Le panneau indique 9:00〜17:00.",
      },
    ],
  },
  {
    id: "kyoto-kiyomizudera",
    name: { jp: "{清水寺|きよみずでら}", fr: "Kiyomizu-dera" },
    region: "kansai",
    pref: "{京都府|きょうとふ}",
    city: { jp: "{京都市|きょうとし}", fr: "Kyoto" },
    lat: 34.9949,
    lng: 135.785,
    kind: "temple",
    level: 2,
    tagline: "Une immense terrasse de bois au-dessus de la colline.",
    intro:
      "Perché sur les pentes de la colline Higashiyama, ce temple est célèbre pour sa grande terrasse en bois qui avance au-dessus du vide, soutenue par de hauts piliers. De là, on voit tout Kyoto, rouge au moment des érables en automne. Le nom du temple vient de la source qui coule en dessous : kiyo-mizu, « l'eau pure ». On y boit l'eau de la cascade Otowa, on prie pour son vœu, et on peut y croiser des visiteurs en kimono.",
    photos: [
      { file: "kyoto-kiyomizudera-1.jpg", alt: "La grande terrasse de Kiyomizu-dera au-dessus des érables rouges, avec la ville de Kyoto au fond.", credit: "Martin Falbisoner", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Kiyomizu-dera,_Kyoto,_November_2016_-01.jpg" },
      { file: "kyoto-kiyomizudera-2.jpg", alt: "La cascade Otowa : les visiteurs font la queue pour recueillir l'eau des trois filets.", credit: "NevinThompson", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Otowa_Waterfall,_Kiyomizu-dera,_Kyoto,_August_2019.jpg" },
    ],
    readings: [
      {
        type: "plan",
        title: "Le plan du temple",
        context: "À l'entrée, sur un grand panneau.",
        lines: [
          { jp: "{本堂|ほんどう}（{舞台|ぶたい}）", fr: "La salle principale (avec la terrasse)" },
          { jp: "{音羽|おとわ}の{滝|たき}", fr: "La cascade Otowa" },
          { jp: "{地主神社|じしゅじんじゃ}", fr: "Le sanctuaire Jishu" },
          { jp: "{出口|でぐち}", fr: "Sortie" },
        ],
        words: [
          ["{本堂|ほんどう}", "salle principale"],
          ["{舞台|ぶたい}", "terrasse, scène"],
          ["{滝|たき}", "cascade"],
          ["{神社|じんじゃ}", "sanctuaire shinto"],
        ],
      },
      {
        type: "panneau",
        title: "La cascade Otowa",
        context: "Devant les trois filets d'eau, où l'on fait la queue.",
        lines: [
          { jp: "{音羽|おとわ}の{滝|たき}", fr: "La cascade Otowa" },
          { jp: "{長寿|ちょうじゅ}", fr: "Longue vie", note: "L'un des trois vœux associés aux trois filets d'eau." },
          { jp: "{恋愛|れんあい}", fr: "Amour", note: "Le deuxième vœu." },
          { jp: "{学業|がくぎょう}", fr: "Études", note: "Le troisième vœu." },
          { jp: "{並|なら}んで ください", fr: "Veuillez faire la queue" },
        ],
        words: [
          ["{長寿|ちょうじゅ}", "longévité"],
          ["{恋愛|れんあい}", "amour"],
          ["{学業|がくぎょう}", "études"],
          ["{並|なら}ぶ", "faire la queue"],
        ],
      },
      {
        type: "ema",
        title: "Des vœux sur les ema",
        context: "Les plaquettes de bois, vendues et accrochées près du sanctuaire.",
        lines: [
          { jp: "{合格|ごうかく}できますように。", fr: "Pourvu que je réussisse l'examen.", note: "Un étudiant." },
          { jp: "{家族|かぞく}が {元気|げんき}で いられますように。", fr: "Pourvu que ma famille reste en bonne santé." },
          { jp: "また {京都|きょうと}に {来|こ}られますように。", fr: "Pourvu que je puisse revenir à Kyoto.", note: "Un voyageur." },
        ],
        words: [
          ["{合格|ごうかく}", "réussite (à un examen)"],
          ["{家族|かぞく}", "famille"],
          ["{元気|げんき}", "en forme"],
        ],
      },
    ],
    culture:
      "Au Japon, « sauter de la terrasse de Kiyomizu » (清水の舞台から飛び降りる) veut dire prendre une grande décision, se jeter à l'eau. L'expression vient de cette terrasse, haute d'environ treize mètres, construite sans un seul clou, avec des assemblages de bois. Elle ne se dit pas à la légère : on l'emploie quand on achète un objet très cher, ou qu'on change de vie. À l'époque d'Edo, certains ont réellement sauté pour voir leur vœu exaucé.",
    quiz: [
      {
        q: "Que veut dire « {清水|きよみず}の{舞台|ぶたい}から{飛|と}び{降|お}りる » ?",
        options: ["Prendre une grande décision", "Visiter un temple", "Faire un pique-nique"],
        answer: 0,
        why: "Sauter de la terrasse = se décider à un grand pas.",
      },
      {
        q: "Que demande le panneau « {並|なら}んで ください » devant la cascade ?",
        options: ["De ne pas boire", "De faire la queue", "De payer"],
        answer: 1,
        why: "並ぶ veut dire faire la queue.",
      },
      {
        q: "Quel vœu est associé à « {学業|がくぎょう} » ?",
        options: ["L'amour", "La santé", "La réussite aux études", "L'argent"],
        answer: 2,
        why: "学業 désigne les études.",
      },
    ],
  },
  {
    id: "kyoto-gion",
    name: { jp: "{祇園|ぎおん}", fr: "Gion" },
    region: "kansai",
    pref: "{京都府|きょうとふ}",
    city: { jp: "{京都市|きょうとし}", fr: "Kyoto" },
    lat: 35.0037,
    lng: 135.7752,
    kind: "quartier",
    level: 2,
    tagline: "Les ruelles de bois où l'on croise encore des maiko.",
    intro:
      "Gion est le quartier traditionnel des maisons de thé (ochaya) de Kyoto. Autour de la rue Hanamikōji, les façades en bois sombre abritent des restaurants discrets et des maisons où travaillent les maiko, apprenties geiko. Le soir, on peut en croiser qui se rendent à un banquet. Le quartier est aussi un lieu de vie : les habitants demandent aux visiteurs de respecter quelques règles, rappelées sur de nombreux panneaux.",
    photos: [
      { file: "kyoto-gion-vue.jpg", alt: "Une ruelle pavée de Gion à Kyoto, bordée de façades de bois et de stores de bambou, dans la lumière dorée.", credit: "Auteur inconnu", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Wooden_and_bamboo_facades_of_dwellings_with_sudare_in_a_cobbled_street_of_Gion,_perspective_effect_with_vanishing_point,_Kyoto,_Japan.jpg" },
      { file: "kyoto-gion-1.jpg", alt: "Le canal Shirakawa à Gion, bordé de façades en bois d'anciennes maisons de thé.", credit: "MichaelMaggs", license: "CC BY-SA 2.5", source: "https://commons.wikimedia.org/wiki/File:Shirakara_Canal,_Gion,_Kyoto.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le panneau de bonne conduite",
        context: "Affiché à l'entrée des ruelles, parfois en plusieurs langues.",
        lines: [
          { jp: "ここは {私道|しどう}です。", fr: "Ici, c'est une voie privée." },
          { jp: "{無断撮影|むだんさつえい}は {禁止|きんし}です。", fr: "Les photos sans autorisation sont interdites." },
          { jp: "{舞妓|まいこ}さんに {触|さわ}らないで ください。", fr: "Ne touchez pas les maiko." },
          { jp: "{食|た}べ{歩|ある}きは ご{遠慮|えんりょ}ください。", fr: "Merci de ne pas manger en marchant." },
          { jp: "ごみは {持|も}ち{帰|かえ}って ください。", fr: "Emportez vos déchets avec vous." },
        ],
        words: [
          ["{私道|しどう}", "voie privée"],
          ["{撮影禁止|さつえいきんし}", "photos interdites"],
          ["{触|さわ}る", "toucher"],
          ["{遠慮|えんりょ}", "retenue, s'abstenir"],
        ],
      },
      {
        type: "enseigne",
        title: "L'entrée d'une maison de thé",
        context: "Sur une lanterne ou une plaque devant une façade en bois.",
        lines: [
          { jp: "お{茶屋|ちゃや}", fr: "Maison de thé (où l'on est reçu par des geiko et maiko)" },
          { jp: "{一見|いちげん}さん お{断|ことわ}り", fr: "Clients inconnus non acceptés", note: "On y entre seulement sur présentation d'un habitué." },
        ],
        words: [
          ["お{茶屋|ちゃや}", "maison de thé"],
          ["{舞妓|まいこ}", "maiko, apprentie geiko"],
          ["{芸妓|げいこ}", "geiko (le mot de Kyoto pour geisha)"],
        ],
      },
      {
        type: "dialogue",
        title: "Une question dans la ruelle",
        context: "Vous demandez à un habitant si l'on peut photographier.",
        lines: [
          { jp: "すみません、ここは {撮影禁止|さつえいきんし}ですか。", fr: "Excusez-moi, est-ce que les photos sont interdites ici ?", note: "Vous" },
          { jp: "はい、ここは {私道|しどう}です。", fr: "Oui, c'est une voie privée.", note: "Habitant" },
          { jp: "わかりました。ありがとうございます。", fr: "Compris. Merci beaucoup.", note: "Vous" },
          { jp: "{表|おもて}の {道|みち}なら {大丈夫|だいじょうぶ}ですよ。", fr: "Dans la rue principale, ça ne pose pas de problème.", note: "Habitant" },
        ],
        words: [
          ["すみません", "excusez-moi"],
          ["{大丈夫|だいじょうぶ}", "ça va, pas de souci"],
          ["{道|みち}", "rue, chemin"],
        ],
      },
    ],
    culture:
      "À Kyoto, on dit geiko pour une artiste confirmée, et maiko pour une apprentie, souvent adolescente ou jeune adulte. Le mot « geisha » est surtout employé hors de Kyoto. Ces femmes dansent, jouent du shamisen et animent des banquets dans les ochaya, des salons fermés au public. Depuis quelques années, les habitants de Gion ont installé des panneaux pour demander de ne pas photographier sans permission dans les ruelles privées, ni de poursuivre les maiko pour un cliché.",
    quiz: [
      {
        q: "Que demande la phrase « {舞妓|まいこ}さんに {触|さわ}らないで ください » ?",
        options: ["De les saluer", "De ne pas les toucher", "De les photographier", "De les suivre"],
        answer: 1,
        why: "触らないでください = « ne touchez pas ».",
      },
      {
        q: "Que veut dire « {私道|しどう} » ?",
        options: ["Une rue piétonne", "Une voie privée", "Un chemin de montagne"],
        answer: 1,
        why: "私 = privé, 道 = chemin.",
      },
      {
        q: "Que signifie « {食|た}べ{歩|ある}きは ご{遠慮|えんりょ}ください » ?",
        options: ["Mangez ici", "Merci de ne pas manger en marchant", "Le restaurant est complet"],
        answer: 1,
        why: "食べ歩き = manger en marchant ; ご遠慮ください = « merci de vous en abstenir ».",
      },
    ],
  },
  {
    id: "kyoto-arashiyama",
    name: { jp: "{嵐山|あらしやま}", fr: "Arashiyama" },
    region: "kansai",
    pref: "{京都府|きょうとふ}",
    city: { jp: "{京都市|きょうとし}", fr: "Kyoto" },
    lat: 35.017,
    lng: 135.6713,
    kind: "nature",
    level: 2,
    tagline: "Une allée de bambous géants et un pont au-dessus de la rivière.",
    intro:
      "À l'ouest de Kyoto, Arashiyama est un site de promenade au bord de la rivière Katsura. On y marche dans l'allée de bambous, où la lumière tombe en rayons verts entre les tiges très hautes, avant de rejoindre le pont Togetsukyō. Beaucoup de visiteurs louent un vélo pour rouler dans le quartier, ou se laissent tirer en pousse-pousse par un coureur en tenue traditionnelle. C'est un des endroits les plus fréquentés de Kyoto : tôt le matin, il est plus calme.",
    photos: [
      { file: "kyoto-arashiyama-1.jpg", alt: "L'allée de bambous d'Arashiyama, aux tiges très hautes.", credit: "Basile Morin", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Bamboo_Forest,_Arashiyama,_Kyoto,_Japan.jpg" },
      { file: "kyoto-arashiyama-2.jpg", alt: "Des pousse-pousse rouges et noirs sur une route d'Arashiyama.", credit: "chou_i_ci from Arashiyama, Kyoto", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Rickshaws_by_chou_i_ci_at_Arashiyama,_Kyoto.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les panneaux de la bambouseraie",
        context: "À l'entrée de l'allée, souvent en plusieurs langues.",
        lines: [
          { jp: "{竹林|ちくりん}の {道|みち}", fr: "Le chemin de la bambouseraie" },
          { jp: "{竹|たけ}に {傷|きず}を つけないで ください。", fr: "Ne marquez pas les bambous." },
          { jp: "{静|しず}かに {歩|ある}いて ください。", fr: "Marchez calmement." },
          { jp: "{自転車|じてんしゃ}は {押|お}して ください。", fr: "Poussez votre vélo à la main." },
        ],
        words: [
          ["{竹|たけ}", "bambou"],
          ["{傷|きず}", "marque, égratignure"],
          ["{静|しず}か", "calme, silencieux"],
          ["{自転車|じてんしゃ}", "vélo"],
        ],
      },
      {
        type: "enseigne",
        title: "La location de vélos",
        context: "Devant une boutique de location près de la gare.",
        lines: [
          { jp: "レンタサイクル", fr: "Location de vélos" },
          { jp: "{普通|ふつう}の {自転車|じてんしゃ}　1{日|にち}　1,000{円|えん}", fr: "Vélo ordinaire : 1 000 yens la journée" },
          { jp: "{電動|でんどう}アシスト　1{日|にち}　1,800{円|えん}", fr: "Vélo à assistance électrique : 1 800 yens la journée" },
          { jp: "{返却|へんきゃく}は 17:00 まで", fr: "Retour des vélos avant 17 h" },
        ],
        words: [
          ["レンタサイクル", "location de vélos"],
          ["{電動|でんどう}", "électrique"],
          ["{返却|へんきゃく}", "retour, restitution"],
        ],
      },
      {
        type: "affiche",
        title: "Le pousse-pousse",
        context: "Un tableau de tarifs sur le trottoir.",
        lines: [
          { jp: "{人力車|じんりきしゃ}", fr: "Pousse-pousse (tiré par une personne)" },
          { jp: "2{人|にん}　10{分|ぷん}　4,000{円|えん}", fr: "Deux personnes, 10 minutes : 4 000 yens" },
          { jp: "2{人|にん}　30{分|ぷん}　10,000{円|えん}", fr: "Deux personnes, 30 minutes : 10 000 yens" },
          { jp: "{渡月橋|とげつきょう}まで ごあんない します", fr: "Nous vous emmenons jusqu'au pont Togetsukyō" },
        ],
        words: [
          ["{人力車|じんりきしゃ}", "pousse-pousse"],
          ["{渡月橋|とげつきょう}", "le pont Togetsukyō"],
          ["{分|ふん}", "minute"],
        ],
      },
    ],
    culture:
      "Le pont Togetsukyō, « le pont qui traverse la lune », doit son nom à une image : selon la tradition, un empereur ancien, regardant la lune glisser au-dessus de la rivière, aurait dit qu'elle semblait traverser le pont. Le nom est passé à la postérité. Aujourd'hui, au crépuscule, on peut encore regarder la lune sur l'eau. En automne, la montagne en arrière-plan se couvre de rouge et d'orange.",
    quiz: [
      {
        q: "Combien coûte la location d'un vélo ordinaire pour la journée ?",
        options: ["1 000 yens", "1 800 yens", "4 000 yens"],
        answer: 0,
        why: "L'enseigne dit 普通の自転車 1日 1,000円.",
      },
      {
        q: "Que demande le panneau « {自転車|じてんしゃ}は {押|お}して ください » ?",
        options: ["De louer un vélo", "De pousser son vélo à la main", "De garer son vélo"],
        answer: 1,
        why: "押す = pousser.",
      },
      {
        q: "Que veut dire « {人力車|じんりきしゃ} » ?",
        options: ["Un train", "Un pousse-pousse", "Un bateau", "Un taxi"],
        answer: 1,
        why: "人力 = force humaine, 車 = véhicule.",
      },
    ],
  },
  {
    id: "kyoto-nishiki",
    name: { jp: "{錦市場|にしきいちば}", fr: "Marché Nishiki" },
    region: "kansai",
    pref: "{京都府|きょうとふ}",
    city: { jp: "{京都市|きょうとし}", fr: "Kyoto" },
    lat: 35.005,
    lng: 135.7646,
    kind: "marche",
    level: 2,
    tagline: "La « cuisine de Kyoto » : cent boutiques dans une ruelle couverte.",
    intro:
      "Cette ruelle couverte de cinq cents mètres environ abrite une centaine de boutiques : poissons séchés, légumes marinés, tofu, omelettes roulées, pâtisseries au matcha. On l'appelle « la cuisine de Kyoto ». Les étiquettes sont écrites à la main et les vendeurs vous proposent souvent de goûter. Les spécialités de rue ne manquent pas, mais depuis quelques années les commerçants demandent de ne pas manger en marchant, à cause de l'affluence.",
    photos: [
      { file: "kyoto-nishiki-1.jpg", alt: "La ruelle couverte du marché Nishiki le soir, avec ses lanternes et ses bannières.", credit: "ignis", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Nishiki_ichiba_Kyoto_JPN.jpg" },
      { file: "kyoto-nishiki-2.jpg", alt: "Une boutique de légumes marinés (tsukemono), avec ses tonneaux et ses étiquettes jaunes.", credit: "collinox", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Tsukemono_shop_by_collinox_in_Nishiki_Ichiba,_Kyoto.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le panneau à l'entrée",
        context: "Dans la rue, au-dessus des têtes.",
        lines: [
          { jp: "{錦市場|にしきいちば}", fr: "Marché Nishiki" },
          { jp: "{京|きょう}の {台所|だいどころ}", fr: "La cuisine de Kyoto" },
          { jp: "{食|た}べ{歩|ある}きは ご{遠慮|えんりょ}ください。", fr: "Merci de ne pas manger en marchant." },
          { jp: "お{店|みせ}の {前|まえ}で {食|た}べて ください。", fr: "Mangez devant la boutique." },
        ],
        words: [
          ["{市場|いちば}", "marché"],
          ["{台所|だいどころ}", "cuisine"],
          ["{食|た}べ{歩|ある}き", "manger en marchant"],
          ["{前|まえ}", "devant"],
        ],
      },
      {
        type: "enseigne",
        title: "Une boutique de légumes marinés",
        context: "Au-dessus des tonneaux de la photo, sur le grand panneau de bois.",
        photo: 1,
        lines: [
          { jp: "{打田漬物|うちだつけもの}", fr: "Uchida Tsukemono (le nom de la boutique)" },
          { jp: "{漬物|つけもの}", fr: "Légumes marinés", note: "Le mot que l'on retrouve sur toutes les boutiques de ce genre." },
        ],
        words: [
          ["{漬物|つけもの}", "légumes marinés"],
          ["{打田|うちだ}", "Uchida (un nom de famille)"],
        ],
      },
      {
        type: "menu",
        title: "Le menu de rue",
        context: "Sur les petits panneaux des stands.",
        lines: [
          { jp: "たこたまご", fr: "Brochette de petit poulpe farci d'un œuf de caille", price: "400円" },
          { jp: "だし{巻|ま}き{卵|たまご}", fr: "Omelette roulée au bouillon", price: "300円" },
          { jp: "{豆乳|とうにゅう}ドーナツ", fr: "Beignets au lait de soja", price: "300円" },
          { jp: "{抹茶|まっちゃ}ソフト", fr: "Glace molle au thé matcha", price: "500円" },
          { jp: "{漬物|つけもの}", fr: "Légumes marinés (tsukemono)", price: "600円" },
        ],
        words: [
          ["{漬物|つけもの}", "légumes marinés"],
          ["{抹茶|まっちゃ}", "thé matcha"],
          ["{豆乳|とうにゅう}", "lait de soja"],
          ["{卵|たまご}", "œuf"],
        ],
      },
      {
        type: "dialogue",
        title: "À un stand",
        context: "Vous commandez une brochette.",
        lines: [
          { jp: "いらっしゃいませ。", fr: "Bienvenue.", note: "Vendeur" },
          { jp: "たこたまごを ひとつ ください。", fr: "Une brochette de takotamago, s'il vous plaît.", note: "Vous" },
          { jp: "400{円|えん}です。", fr: "Ça fait 400 yens.", note: "Vendeur" },
          { jp: "ありがとうございます。", fr: "Merci beaucoup.", note: "Vous" },
        ],
        words: [
          ["ください", "s'il vous plaît (donnez-moi)"],
          ["ひとつ", "un (objet)"],
          ["いらっしゃいませ", "bienvenue (dans un magasin)"],
        ],
      },
    ],
    culture:
      "Le takotamago est une spécialité de Kyoto : un tout petit poulpe, rouge de sauce sucrée, dont la tête abrite un œuf de caille entier. On le mange à la brochette. Les tsukemono (légumes salés ou marinés) sont un autre pilier de Kyoto : concombre, navet, aubergine, préparés selon des recettes de famille. Le « manger en marchant » est mal vu au Japon en général : on mange près du stand, puis on jette l'emballage là où on l'a acheté.",
    quiz: [
      {
        q: "Combien coûte le たこたまご ?",
        options: ["300 yens", "400 yens", "500 yens"],
        answer: 1,
        why: "Le menu indique たこたまご 400円.",
      },
      {
        q: "Que demande « {食|た}べ{歩|ある}きは ご{遠慮|えんりょ}ください » ?",
        options: ["De goûter", "De ne pas manger en marchant", "De payer d'avance"],
        answer: 1,
        why: "食べ歩き = manger en marchant.",
      },
      {
        q: "Que veut dire « {漬物|つけもの} » ?",
        options: ["Glace", "Omelette", "Légumes marinés", "Poisson"],
        answer: 2,
        why: "漬物 désigne les légumes conservés dans le sel, la saumure ou le vinaigre.",
      },
    ],
  },
  {
    id: "kyoto-nijo-jo",
    name: { jp: "{二条城|にじょうじょう}", fr: "Château de Nijō" },
    region: "kansai",
    pref: "{京都府|きょうとふ}",
    city: { jp: "{京都市|きょうとし}", fr: "Kyoto" },
    lat: 35.0142,
    lng: 135.748,
    kind: "chateau",
    level: 3,
    tagline: "Le palais des shoguns Tokugawa, et ses planchers qui chantent.",
    intro:
      "Construit en 1603 par Tokugawa Ieyasu, le château de Nijō était la résidence des shoguns lorsqu'ils séjournaient à Kyoto. Le palais Ninomaru, avec ses portes dorées et ses peintures sur panneaux coulissants, en est le cœur. Dans ses couloirs de bois, chaque pas fait entendre un léger grincement : ce sont les planchers « rossignol » (uguisubari). Les chaussures s'enlèvent à l'entrée et les photos sont interdites à l'intérieur.",
    photos: [
      { file: "kyoto-nijo-jo-1.jpg", alt: "La porte Karamon du château de Nijō, ornée de sculptures dorées.", credit: "Sailko", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:Kyoto,_castello_nijo,_porta_karamon,_01.jpg" },
      { file: "kyoto-nijo-jo-2.jpg", alt: "Le palais Ninomaru du château de Nijō, derrière des pins taillés.", credit: "Martin Falbisoner", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Ninomaru_Palace,_November_2016.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les consignes du palais",
        context: "À l'entrée du palais Ninomaru.",
        lines: [
          { jp: "{二|に}の{丸御殿|まるごてん}", fr: "Le palais Ninomaru" },
          { jp: "{靴|くつ}を {脱|ぬ}いで ください。", fr: "Veuillez enlever vos chaussures." },
          { jp: "{内部|ないぶ}は {撮影禁止|さつえいきんし}です。", fr: "Photos interdites à l'intérieur." },
          { jp: "{順路|じゅんろ}に そって {見学|けんがく}して ください。", fr: "Suivez le parcours pour visiter." },
        ],
        words: [
          ["{靴|くつ}", "chaussures"],
          ["{脱|ぬ}ぐ", "enlever (un vêtement, des chaussures)"],
          ["{内部|ないぶ}", "intérieur"],
          ["{見学|けんがく}", "visite"],
        ],
      },
      {
        type: "panneau",
        title: "Les planchers « rossignol »",
        context: "Un panneau explicatif dans le couloir.",
        lines: [
          { jp: "{鴬張|うぐいすば}りの {廊下|ろうか}", fr: "Le couloir au plancher « rossignol »" },
          { jp: "{歩|ある}くと {音|おと}が {鳴|な}ります。", fr: "Quand on marche, il fait un bruit." },
          { jp: "{侵入者|しんにゅうしゃ}を {知|し}らせる ためと いわれています。", fr: "On dit que c'était pour signaler les intrus." },
        ],
        words: [
          ["{廊下|ろうか}", "couloir"],
          ["{音|おと}", "bruit, son"],
          ["{鳴|な}る", "sonner, faire du bruit"],
        ],
      },
    ],
    culture:
      "Les planchers dits « rossignol » (uguisubari) grincent à chaque pas, comme le chant du rossignol japonais (uguisu). On dit qu'ils servaient d'alarme contre les intrus, mais ce n'est pas sûr : il est possible que le bruit vienne simplement de l'assemblage des planches avec des clous qui frottent contre des crampons de métal. Quoi qu'il en soit, le résultat est devenu un trait propre à Nijō. Marchez lentement, et écoutez : chaque couloir joue sa propre note.",
    story: {
      title: "1867 : le shogun rend le pouvoir",
      when: "1867",
      year: 1867,
      era: "{江戸時代|えどじだい}",
      eraFr: "Époque d'Edo",
      text:
        "Pendant plus de deux siècles et demi, les Tokugawa ont gouverné le Japon au nom de l'empereur. Dans les années 1860, le pays est affaibli : l'arrivée des navires étrangers, la contestation de plusieurs domaines. Le dernier shogun, Tokugawa Yoshinobu, décide de réagir. À l'automne 1867, il réunit au château de Nijō les représentants des grands domaines, dans la grande salle du palais Ninomaru, et leur annonce qu'il remet le pouvoir à l'empereur : c'est la « restitution du pouvoir » (taisei hōkan).\nCe geste met fin à l'époque d'Edo. Il ne règle pourtant pas tout : une guerre civile éclate dès 1868, puis l'ère Meiji commence.",
      lines: [
        { jp: "{将軍|しょうぐん}は {政権|せいけん}を {天皇|てんのう}に {返|かえ}しました。", fr: "Le shogun a rendu le pouvoir à l'empereur." },
        { jp: "これを {大政奉還|たいせいほうかん}と いいます。", fr: "On appelle cela la « restitution du pouvoir »." },
      ],
    },
    quiz: [
      {
        q: "Que demande le panneau « {靴|くつ}を {脱|ぬ}いで ください » ?",
        options: ["D'enlever ses chaussures", "De mettre un masque", "De payer à l'entrée"],
        answer: 0,
        why: "靴 = chaussures, 脱ぐ = enlever.",
      },
      {
        q: "Que signifie « {撮影禁止|さつえいきんし} » ?",
        options: ["Entrée libre", "Photos interdites", "Silence demandé"],
        answer: 1,
        why: "撮影 = prise de vue, 禁止 = interdit.",
      },
      {
        q: "Qu'est-ce qui se passe quand on marche dans le couloir « {鴬張|うぐいすば}り » ?",
        options: ["Le sol brille", "Le sol fait un bruit", "Le sol est chaud"],
        answer: 1,
        why: "歩くと音が鳴ります : en marchant, le plancher fait du bruit.",
      },
    ],
  },
  {
    id: "kyoto-honnoji",
    name: { jp: "{本能寺|ほんのうじ}", fr: "Honnō-ji" },
    region: "kansai",
    pref: "{京都府|きょうとふ}",
    city: { jp: "{京都市|きょうとし}", fr: "Kyoto" },
    lat: 35.0088,
    lng: 135.766,
    kind: "histoire",
    level: 2,
    tagline: "Le temple où Oda Nobunaga est mort en 1582.",
    intro:
      "Dans le centre de Kyoto, entre les arcades commerçantes et les immeubles, le temple Honnō-ji se visite en quelques minutes. Son histoire, pourtant, est l'une des plus connues du Japon : en 1582, un incident ici a changé le cours de l'histoire. Le temple d'aujourd'hui n'est pas exactement au même endroit que celui de l'époque, déplacé quelques années plus tard, mais il garde la mémoire de ce jour. On y vient avec calme, comme dans un lieu de mémoire.",
    photos: [
      { file: "kyoto-honnoji-vue.jpg", alt: "Le pavillon principal du temple Honnō-ji à Kyoto, sous un grand arbre, avec sa fontaine de purification au premier plan.", credit: "Daderot", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Honn%C5%8D-ji_-_Kyoto_-_DSC05874.JPG" },
      { file: "kyoto-honnoji-1.jpg", alt: "Un monument de pierre du temple Honnō-ji, un bassin portant le nom du temple, entouré de tablettes de prière en bois.", credit: "Hyppolyte de Saint-Rambert", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Honno-ji_(Nakagyo-ku_Kyoto)_Temple_hdsr_S5_09.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le nom du temple",
        context: "Gravé sur le bassin de pierre de la deuxième photo, puis sur les panneaux de l'entrée.",
        photo: 1,
        lines: [
          { jp: "{本能寺|ほんのうじ}", fr: "Temple Honnō-ji", note: "Les trois caractères gravés sur le bassin." },
          { jp: "{本堂|ほんどう}", fr: "La salle principale" },
          { jp: "{境内|けいだい}では {静|しず}かに してください。", fr: "Dans l'enceinte, restez calmes." },
        ],
        words: [
          ["{本堂|ほんどう}", "salle principale"],
          ["{境内|けいだい}", "enceinte du temple"],
          ["{静|しず}か", "calme"],
        ],
      },
      {
        type: "panneau",
        title: "La réception des goshuin",
        context: "Près du bureau du temple.",
        lines: [
          { jp: "{御朱印|ごしゅいん}　{受付|うけつけ}", fr: "Réception des goshuin (tampons de temple)" },
          { jp: "{信長公|のぶながこう}の お{墓|はか}", fr: "La tombe du seigneur Nobunaga" },
          { jp: "こちらへ どうぞ。", fr: "Par ici, je vous en prie." },
        ],
        words: [
          ["{御朱印|ごしゅいん}", "tampon de temple (goshuin)"],
          ["{受付|うけつけ}", "accueil, réception"],
          ["お{墓|はか}", "tombe"],
        ],
      },
    ],
    culture:
      "Dans les temples, on collectionne des goshuin : des calligraphies à l'encre, tamponnées d'un sceau rouge, écrites à la main par un moine dans un carnet appelé goshuinchō. Ce n'est pas un souvenir touristique : à l'origine, c'était la preuve d'une prière faite au temple. On le demande avec politesse, après avoir prié, en tendant son carnet des deux mains. L'encre met un peu de temps à sécher, et le moine date et signe chaque page.",
    story: {
      title: "1582 : la trahison d'Akechi Mitsuhide",
      when: "21 juin 1582",
      year: 1582,
      era: "{安土桃山時代|あづちももやまじだい}",
      eraFr: "Époque d'Azuchi-Momoyama",
      text:
        "En 1582, Oda Nobunaga est le plus puissant seigneur du Japon : il a mis fin à des décennies de guerres entre clans et contrôle une grande partie du pays. Il séjourne à Kyoto, au temple Honnō-ji, avec une petite escorte. Son général Akechi Mitsuhide, envoyé en renfort contre un autre seigneur, fait soudain demi-tour avec ses troupes.\nAu petit matin du 21 juin, ses soldats encerclent le temple. Les hommes de Nobunaga se battent, mais sont trop peu nombreux. Nobunaga meurt dans le temple en flammes, à quarante-neuf ans. On ignore pourquoi Mitsuhide l'a trahi, et les historiens en discutent encore.\nQuelques jours plus tard, Toyotomi Hideyoshi, un autre général de Nobunaga, bat Mitsuhide, qui est tué en fuyant. Hideyoshi reprend alors l'œuvre de son maître.",
      lines: [
        { jp: "{明智光秀|あけちみつひで}は {裏切|うらぎ}りました。", fr: "Akechi Mitsuhide a trahi." },
        { jp: "{織田信長|おだのぶなが}は {本能寺|ほんのうじ}で {亡|な}くなりました。", fr: "Oda Nobunaga est mort au Honnō-ji." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire « {本堂|ほんどう} » ?",
        options: ["La salle principale", "La porte", "Le jardin"],
        answer: 0,
        why: "本 = principal, 堂 = salle (de temple).",
      },
      {
        q: "Que signifie « {御朱印|ごしゅいん}　{受付|うけつけ} » ?",
        options: ["Billetterie", "Réception des goshuin", "Salle de prière"],
        answer: 1,
        why: "受付 = réception, accueil ; 御朱印 = tampon de temple.",
      },
    ],
  },
  {
    id: "uji-byodoin",
    name: { jp: "{平等院|びょうどういん}", fr: "Byōdō-in" },
    region: "kansai",
    pref: "{京都府|きょうとふ}",
    city: { jp: "{宇治市|うじし}", fr: "Uji" },
    lat: 34.8893,
    lng: 135.8077,
    kind: "temple",
    level: 2,
    tagline: "Le pavillon du Phénix, celui de la pièce de 10 yens.",
    intro:
      "À Uji, petite ville du thé au sud de Kyoto, le pavillon du Phénix se reflète dans un étang. Ses deux ailes et sa queue évoquent un oiseau aux ailes déployées. C'est ce bâtiment qui figure au dos des pièces de dix yens. Le temple est célèbre depuis presque mille ans, et sa salle abrite un Bouddha Amida doré. Après la visite, on va boire un thé matcha dans l'un des salons de thé de la ville.",
    photos: [
      { file: "uji-byodoin-1.jpg", alt: "Le pavillon du Phénix et son reflet dans l'étang, à Uji.", credit: "663highland", license: "CC BY 2.5", source: "https://commons.wikimedia.org/wiki/File:Byodoin_Phoenix_Hall_Uji_2009.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les tarifs d'entrée",
        context: "Près du guichet.",
        lines: [
          { jp: "{平等院|びょうどういん}　{拝観料|はいかんりょう}", fr: "Byōdō-in, droit d'entrée" },
          { jp: "{大人|おとな}　700{円|えん}", fr: "Adulte : 700 yens" },
          { jp: "{中高生|ちゅうこうせい}　400{円|えん}", fr: "Collégiens et lycéens : 400 yens" },
          { jp: "{小学生|しょうがくせい}　300{円|えん}", fr: "Écoliers : 300 yens" },
        ],
        words: [
          ["{大人|おとな}", "adulte"],
          ["{小学生|しょうがくせい}", "écolier"],
          ["{中高生|ちゅうこうせい}", "collégien ou lycéen"],
        ],
      },
      {
        type: "panneau",
        title: "Un panneau près de l'étang",
        context: "Au bord du bassin, face au pavillon.",
        lines: [
          { jp: "{鳳凰堂|ほうおうどう}", fr: "Le pavillon du Phénix" },
          { jp: "{十円玉|じゅうえんだま}の {建物|たてもの}", fr: "Le bâtiment de la pièce de 10 yens" },
          { jp: "{池|いけ}に {入|はい}らないで ください。", fr: "N'entrez pas dans l'étang." },
        ],
        words: [
          ["{鳳凰|ほうおう}", "phénix"],
          ["{十円玉|じゅうえんだま}", "pièce de dix yens"],
          ["{池|いけ}", "étang"],
        ],
      },
      {
        type: "menu",
        title: "Le menu d'un salon de thé",
        context: "Dans un salon de thé d'Uji, près du temple.",
        lines: [
          { jp: "{抹茶|まっちゃ}パフェ", fr: "Parfait au matcha", price: "1,400円" },
          { jp: "{抹茶|まっちゃ}ソフト", fr: "Glace molle au matcha", price: "500円" },
          { jp: "ほうじ{茶|ちゃ}パフェ", fr: "Parfait au thé grillé (hōjicha)", price: "1,300円" },
          { jp: "{茶|ちゃ}そば", fr: "Nouilles de sarrasin au thé vert", price: "1,100円" },
          { jp: "{煎茶|せんちゃ}", fr: "Thé vert (sencha)", price: "600円" },
          { jp: "{抹茶|まっちゃ}セット", fr: "Matcha avec sa douceur", price: "1,000円" },
        ],
        words: [
          ["{抹茶|まっちゃ}", "matcha"],
          ["{茶|ちゃ}", "thé"],
          ["{煎茶|せんちゃ}", "thé vert infusé"],
        ],
      },
    ],
    culture:
      "Uji est l'une des plus anciennes régions productrices de thé du Japon. Le matcha, poudre de feuilles de thé cultivées à l'ombre, y est utilisé en boisson, en glaces, en gâteaux et même en nouilles. Les salons de thé près du Byōdō-in proposent souvent un parfait au matcha avec des boules de mochi et des haricots rouges.",
    story: {
      title: "1053 : le pavillon de Fujiwara no Yorimichi",
      when: "1053",
      year: 1053,
      era: "{平安時代|へいあんじだい}",
      eraFr: "Époque de Heian",
      text:
        "À l'époque de Heian, la famille Fujiwara domine la cour impériale. Son chef, Fujiwara no Michinaga, possède une villa à Uji. Elle passe à son fils Yorimichi, qui la transforme en temple en 1052. L'année suivante, en 1053, il fait construire le pavillon du Phénix pour y abriter une statue du Bouddha Amida.\nÀ cette époque, beaucoup de gens croyaient que le monde allait entrer dans une période sombre, et cherchaient à renaître dans le « Paradis de la Terre pure » d'Amida. Le pavillon, avec ses ailes et son étang, imite ce paradis. Il a survécu presque mille ans, et c'est l'un des rares bâtiments de cette époque encore debout.",
      lines: [
        { jp: "{鳳凰堂|ほうおうどう}は 1053{年|ねん}に できました。", fr: "Le pavillon du Phénix a été construit en 1053." },
        { jp: "{藤原頼通|ふじわらのよりみち}が {建|た}てました。", fr: "Fujiwara no Yorimichi l'a fait construire." },
      ],
    },
    quiz: [
      {
        q: "Combien paie un adulte pour entrer ?",
        options: ["300 yens", "400 yens", "700 yens"],
        answer: 2,
        why: "Le panneau dit 大人 700円.",
      },
      {
        q: "Combien coûte le {抹茶|まっちゃ}ソフト ?",
        options: ["500 yens", "1 000 yens", "1 400 yens"],
        answer: 0,
        why: "Le menu indique 抹茶ソフト 500円.",
      },
      {
        q: "Que représente « {十円玉|じゅうえんだま}の {建物|たてもの} » ?",
        options: ["Le pavillon du Phénix", "Un château", "Une gare"],
        answer: 0,
        why: "La pièce de dix yens montre le 鳳凰堂.",
      },
    ],
  },
  {
    id: "nara-todaiji",
    name: { jp: "{東大寺|とうだいじ}", fr: "Tōdai-ji et les daims de Nara" },
    region: "kansai",
    pref: "{奈良県|ならけん}",
    city: { jp: "{奈良市|ならし}", fr: "Nara" },
    lat: 34.689,
    lng: 135.8398,
    kind: "temple",
    level: 2,
    tagline: "Un Grand Bouddha de quinze mètres et des daims en liberté.",
    intro:
      "Dans le parc de Nara, des daims se promènent en liberté et viennent réclamer des biscuits aux visiteurs. Au bout de l'allée, le Tōdai-ji abrite le Grand Bouddha, une statue en bronze d'environ quinze mètres. La salle qui le contient, le Daibutsuden, est l'un des plus grands bâtiments en bois du monde. Pour les daims, de petits stands vendent des biscuits spéciaux : n'en donnez pas d'autres.",
    photos: [
      { file: "nara-todaiji-1.jpg", alt: "La façade du Daibutsuden, le pavillon du Grand Bouddha.", credit: "ONO Masanobu", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Todai-ji_Daibutsuden_front_view_in_2011.jpg" },
      { file: "nara-todaiji-2.jpg", alt: "Un daim devant le stand d'une vendeuse de biscuits dans le parc de Nara.", credit: "merec0", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:2008-10-11_deer_near_a_stand_selling_deer_cookies_in_Nara.jpg" },
    ],
    readings: [
      {
        type: "affiche",
        title: "Le panneau des biscuits pour daims",
        context: "Près des stands, dans le parc.",
        lines: [
          { jp: "{鹿|しか}せんべい", fr: "Biscuits pour daims" },
          { jp: "1{束|たば}　200{円|えん}", fr: "200 yens la liasse" },
          { jp: "{鹿|しか}は {野生|やせい}{動物|どうぶつ}です。", fr: "Les daims sont des animaux sauvages." },
          { jp: "せんべい{以外|いがい}は あげないで ください。", fr: "Ne donnez rien d'autre que ces biscuits." },
        ],
        words: [
          ["{鹿|しか}", "daim"],
          ["{野生|やせい}", "sauvage"],
          ["{動物|どうぶつ}", "animal"],
        ],
      },
      {
        type: "billet",
        title: "Le billet du Grand Bouddha",
        context: "Au guichet du Daibutsuden.",
        lines: [
          { jp: "{東大寺|とうだいじ}", fr: "Tōdai-ji" },
          { jp: "{大仏殿|だいぶつでん}", fr: "Le pavillon du Grand Bouddha" },
          { jp: "{拝観券|はいかんけん}", fr: "Billet de visite" },
          { jp: "{大人|おとな}", fr: "Adulte" },
        ],
        words: [
          ["{大仏|だいぶつ}", "Grand Bouddha"],
          ["{大仏殿|だいぶつでん}", "pavillon du Grand Bouddha"],
          ["{拝観券|はいかんけん}", "billet de visite"],
        ],
      },
      {
        type: "dialogue",
        title: "Acheter des biscuits",
        context: "À un petit stand dans le parc.",
        lines: [
          { jp: "{鹿|しか}せんべいを ください。", fr: "Des biscuits pour daims, s'il vous plaît.", note: "Vous" },
          { jp: "はい、200{円|えん}です。", fr: "Voilà, ça fait 200 yens.", note: "Vendeuse" },
          { jp: "ありがとうございます。", fr: "Merci beaucoup.", note: "Vous" },
          { jp: "{鹿|しか}に {気|き}を つけて ください。", fr: "Faites attention aux daims.", note: "Vendeuse" },
        ],
        words: [
          ["ください", "s'il vous plaît"],
          ["{気|き}を つけて ください", "faites attention"],
          ["{鹿|しか}", "daim"],
        ],
      },
    ],
    culture:
      "Les daims de Nara sont considérés comme les messagers des dieux du sanctuaire Kasuga, et longtemps les tuer a été puni. Aujourd'hui, ils vivent librement dans le parc et sont protégés. Certains s'inclinent la tête avant de recevoir un biscuit : c'est ce qu'on appelle les « daims qui font la révérence ». Ils restent des animaux sauvages : ils mordent parfois, ou mangent le papier, les cartes et les sacs qu'on leur présente. Gardez vos biscuits cachés, ou vous serez entouré.",
    story: {
      title: "752 : le Grand Bouddha de Nara",
      when: "752",
      year: 752,
      era: "{奈良時代|ならじだい}",
      eraFr: "Époque de Nara",
      text:
        "Au VIIIe siècle, Nara est la capitale du Japon. L'empereur Shōmu, confronté à des épidémies et à des troubles, place sa confiance dans le bouddhisme pour protéger le pays. En 743, il ordonne la construction d'un immense Bouddha de bronze. Des milliers de personnes, artisans et paysans, travaillent à la statue, et beaucoup de moines et de gens du peuple y contribuent.\nLa cérémonie d'« ouverture des yeux » a lieu en 752, devant des invités venus de loin, dont un moine indien. La statue a été abîmée plus tard par des incendies, et la salle actuelle date du début du XVIIIe siècle : elle est plus petite, environ un tiers, que celle d'origine.",
      lines: [
        { jp: "{聖武天皇|しょうむてんのう}は {大仏|だいぶつ}を つくりました。", fr: "L'empereur Shōmu a fait faire le Grand Bouddha." },
        { jp: "{大仏|だいぶつ}は {奈良時代|ならじだい}の {仏像|ぶつぞう}です。", fr: "Le Grand Bouddha est une statue de l'époque de Nara." },
      ],
    },
    quiz: [
      {
        q: "Combien coûte une liasse de {鹿|しか}せんべい ?",
        options: ["100 yens", "200 yens", "500 yens"],
        answer: 1,
        why: "L'affiche dit 1束 200円.",
      },
      {
        q: "Que dit l'affiche sur les daims ?",
        options: ["Ils sont apprivoisés", "Ce sont des animaux sauvages", "Ils sont interdits aux enfants"],
        answer: 1,
        why: "鹿は野生動物です。",
      },
      {
        q: "Que veut dire « {大仏殿|だいぶつでん} » ?",
        options: ["Le pavillon du Grand Bouddha", "La porte d'entrée", "Le jardin des daims"],
        answer: 0,
        why: "大仏 = Grand Bouddha, 殿 = grand bâtiment.",
      },
    ],
  },
  {
    id: "nara-horyuji",
    name: { jp: "{法隆寺|ほうりゅうじ}", fr: "Hōryū-ji" },
    region: "kansai",
    pref: "{奈良県|ならけん}",
    city: { jp: "{斑鳩町|いかるがちょう}", fr: "Ikaruga" },
    lat: 34.6145,
    lng: 135.7343,
    kind: "histoire",
    level: 2,
    tagline: "Les plus anciens bâtiments en bois du monde.",
    intro:
      "À Ikaruga, près de Nara, le Hōryū-ji abrite les plus anciens bâtiments en bois du monde encore debout. La salle dorée (Kondō) et la pagode à cinq étages datent de la fin du VIIe siècle ou du début du VIIIe. Le temple est lié au prince Shōtoku, qui a joué un rôle clé dans l'arrivée du bouddhisme au Japon. Il a été le premier site japonais inscrit au patrimoine mondial de l'UNESCO, en 1993.",
    photos: [
      { file: "nara-horyuji-1.jpg", alt: "La salle dorée et la pagode à cinq étages de Hōryū-ji.", credit: "Saigen Jiro", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Horyu-ji,_kondou_and_tou.jpg" },
      { file: "nara-horyuji-2.jpg", alt: "La salle dorée de Hōryū-ji, avec la pagode derrière.", credit: "Martin Falbisoner", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Horyu-ji,_November_2016.jpg" },
    ],
    readings: [
      {
        type: "plan",
        title: "Le plan du temple",
        context: "Près de l'entrée, sur un grand panneau.",
        lines: [
          { jp: "{西院伽藍|さいいんがらん}", fr: "L'enceinte ouest (le cœur du temple)" },
          { jp: "{金堂|こんどう}", fr: "La salle dorée" },
          { jp: "{五重塔|ごじゅうのとう}", fr: "La pagode à cinq étages" },
          { jp: "{東院|とういん}　{夢殿|ゆめどの}", fr: "L'enceinte est, avec le Pavillon des Rêves" },
        ],
        words: [
          ["{金堂|こんどう}", "salle dorée"],
          ["{五重塔|ごじゅうのとう}", "pagode à cinq étages"],
          ["{夢殿|ゆめどの}", "Pavillon des Rêves"],
        ],
      },
      {
        type: "panneau",
        title: "La billetterie",
        context: "À l'entrée du temple.",
        lines: [
          { jp: "{法隆寺|ほうりゅうじ}　{拝観受付|はいかんうけつけ}", fr: "Hōryū-ji, accueil des visiteurs" },
          { jp: "{拝観券|はいかんけん}を お{持|も}ちください。", fr: "Veuillez garder votre billet." },
          { jp: "{堂内|どうない}は {撮影禁止|さつえいきんし}です。", fr: "Photos interdites dans les salles." },
        ],
        words: [
          ["{堂内|どうない}", "à l'intérieur de la salle"],
          ["{拝観券|はいかんけん}", "billet de visite"],
          ["{受付|うけつけ}", "accueil"],
        ],
      },
    ],
    culture:
      "Les plus anciens bâtiments de bois du monde ont tenu plus de mille trois cents ans grâce à une technique de construction qui n'utilise presque aucun clou : les pièces sont taillées pour s'emboîter. Les charpentiers japonais ont aussi appris à remplacer une pièce abîmée sans toucher au reste. À Hōryū-ji, certaines poutres sont d'origine. Les cyprès hinoki, très résistants, utilisés pour les poteaux, vieillissent lentement et gardent leur parfum.",
    story: {
      title: "Le prince Shōtoku et le bouddhisme",
      when: "Début du VIIe siècle",
      year: 607,
      era: "{飛鳥時代|あすかじだい}",
      eraFr: "Époque d'Asuka",
      text:
        "Le bouddhisme est arrivé au Japon depuis la Corée et la Chine, au VIe siècle, et a d'abord provoqué des débats entre grandes familles. Le prince Shōtoku (574–622), régent de l'impératrice Suiko, le soutient de tout son pouvoir. Il passe pour avoir encouragé la construction de temples, l'étude des textes bouddhistes et l'envoi d'émissaires en Chine.\nSelon la tradition, il fonde le Hōryū-ji en 607. Les bâtiments d'origine ont brûlé, et ceux que l'on voit aujourd'hui ont été reconstruits au tournant du VIIIe siècle. Ils sont pourtant les plus anciens du monde, et ils montrent ce que fut l'architecture de ce temps. Le prince est devenu une figure vénérée, et son visage a figuré sur des billets japonais.",
      lines: [
        { jp: "{聖徳太子|しょうとくたいし}は {仏教|ぶっきょう}を {広|ひろ}めました。", fr: "Le prince Shōtoku a répandu le bouddhisme." },
        { jp: "{法隆寺|ほうりゅうじ}は {世界|せかい}で いちばん {古|ふる}い {木造|もくぞう}の {建物|たてもの}です。", fr: "Le Hōryū-ji a les plus vieux bâtiments en bois du monde." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire « {五重塔|ごじゅうのとう} » ?",
        options: ["Une porte à cinq piliers", "Une pagode à cinq étages", "Cinq salles de prière"],
        answer: 1,
        why: "五重 = cinq étages, 塔 = tour, pagode.",
      },
      {
        q: "Que signifie « {撮影禁止|さつえいきんし} » ?",
        options: ["Entrée libre", "Silence demandé", "Photos interdites"],
        answer: 2,
        why: "撮影 = prise de vue, 禁止 = interdit.",
      },
    ],
  },
];
