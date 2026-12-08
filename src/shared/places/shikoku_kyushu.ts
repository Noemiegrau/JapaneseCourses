import type { Place } from "./types.ts";

export const SHIKOKU_KYUSHU: Place[] = [
  {
    id: "takamatsu-udon",
    name: { jp: "さぬきうどんの{店|みせ}", fr: "Un restaurant d'udon à Takamatsu" },
    region: "shikoku",
    pref: "{香川県|かがわけん}",
    city: { jp: "{高松|たかまつ}", fr: "Takamatsu" },
    lat: 34.3503,
    lng: 134.0467,
    kind: "restaurant",
    level: 2,
    tagline: "Dans la préfecture de l'udon, on se sert soi-même.",
    intro:
      "Kagawa se fait appeler « la préfecture de l'udon », et Takamatsu en est la capitale. Beaucoup de restaurants y fonctionnent en libre-service : vous prenez un plateau, vous commandez votre bol au comptoir, vous ajoutez des tempuras de votre choix, puis vous payez à la fin. Un bol coûte souvent moins de 500 yens. Le matin, certains établissements ouvrent dès l'aube pour les gens du coin. Voici les mots à connaître pour ne pas rester planté devant le comptoir.",
    photos: [
      { file: "takamatsu-udon-vue.jpg", alt: "Un bol d'udon de Sanuki fumant, garni de tempura et de ciboule, dans un bol de céramique sombre.", credit: "open-arms", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Sanuki_udon_by_open-arms.jpg" },
      { file: "takamatsu-udon-1.jpg", alt: "Un restaurant d'udon sur le quai de la gare de Takamatsu, avec son enseigne et ses bannières rouges", credit: "そらみみ (Soramimi)", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Udon_Noodle_Restaurant_on_platform_of_Takamatsu_Station.JPG" },
      { file: "takamatsu-udon-2.jpg", alt: "Le panneau d'une gare de Takamatsu, avec la mention « préfecture de l'udon »", credit: "Spaceaero2", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Name_of_the_station_mark_takamatsu_sanuki_takamatsu_udon.jpg" },
    ],
    readings: [
      {
        type: "menu",
        title: "Le menu d'un restaurant d'udon en libre-service",
        context: "Au-dessus du comptoir, sur un grand panneau.",
        lines: [
          { jp: "かけ", fr: "Udon dans un bouillon chaud", price: "400円", note: "Prix du format moyen ({中|ちゅう})" },
          { jp: "ぶっかけ", fr: "Udon avec une sauce concentrée versée dessus", price: "500円" },
          { jp: "{釜玉|かまたま}", fr: "Udon chaud mélangé à un œuf cru et de la sauce soja", price: "500円" },
          { jp: "えび{天|てん}", fr: "Beignet de crevette (tempura)", price: "150円" },
          { jp: "ちくわ{天|てん}", fr: "Beignet de tube de pâte de poisson", price: "130円" },
        ],
        words: [
          ["{釜玉|かまたま}", "udon chaud à l'œuf cru"],
          ["{天|てん}ぷら", "beignets frits"],
          ["{小|しょう}", "petit format"],
          ["{中|ちゅう}", "format moyen"],
          ["{大|だい}", "grand format"],
        ],
      },
      {
        type: "panneau",
        title: "Comment ça marche ?",
        context: "Sur le mur, à l'entrée de la file.",
        lines: [
          { jp: "{先|さき}に ここで {注文|ちゅうもん}して ください。", fr: "Commandez d'abord ici." },
          { jp: "{大|だい}、{中|ちゅう}、{小|しょう}から えらんで ください。", fr: "Choisissez entre grand, moyen et petit." },
          { jp: "{天|てん}ぷらは すきな ものを とって ください。", fr: "Prenez les tempuras que vous voulez." },
          { jp: "{最後|さいご}に お{会計|かいけい}です。", fr: "À la fin, on passe à la caisse." },
        ],
        words: [
          ["{注文|ちゅうもん}", "commande"],
          ["{最後|さいご}", "à la fin, dernier"],
          ["お{会計|かいけい}", "l'addition, la caisse"],
        ],
      },
      {
        type: "panneau",
        title: "Le panneau de quai de la gare de Takamatsu",
        context: "Sous l'auvent du quai, au-dessus des voies.",
        photo: 2,
        lines: [
          { jp: "{高松|たかまつ}", fr: "Takamatsu" },
          { jp: "こうざい", fr: "Kōzai (gare voisine)" },
          { jp: "しょうわちょう", fr: "Shōwachō (gare voisine)" },
          { jp: "うどん{県|けん} それだけじゃない {香川県|かがわけん}", fr: "Préfecture de l'udon… mais pas seulement : Kagawa" },
          { jp: "{高松市|たかまつし}", fr: "Ville de Takamatsu" },
        ],
        words: [
          ["うどん{県|けん}", "la préfecture de l'udon"],
          ["{香川県|かがわけん}", "préfecture de Kagawa"],
        ],
      },
      {
        type: "dialogue",
        title: "Au comptoir",
        context: "Vous, devant le comptoir, et l'employé qui prépare les bols.",
        lines: [
          { jp: "いらっしゃいませ。", fr: "Bienvenue.", note: "Employé" },
          { jp: "かけの {中|ちゅう}を ください。", fr: "Un kake de taille moyenne, s'il vous plaît.", note: "Vous" },
          { jp: "{天|てん}ぷらは あちらです。", fr: "Les tempuras sont par là.", note: "Employé" },
          { jp: "えび{天|てん}を ください。", fr: "Une tempura de crevette, s'il vous plaît.", note: "Vous" },
          { jp: "{全部|ぜんぶ}で 550{円|えん}です。", fr: "Cela fait 550 yens en tout.", note: "Employé" },
        ],
        words: [
          ["いらっしゃいませ", "bienvenue"],
          ["{全部|ぜんぶ}で", "en tout"],
        ],
      },
    ],
    culture:
      "Le mot « kamatama » vient de 釜 (kama, la marmite où cuisent les nouilles) et de 玉 (tama, l'œuf, tamago). On sert les nouilles à peine sorties de l'eau, on casse l'œuf dessus, on ajoute un filet de sauce soja : la chaleur des nouilles cuit à moitié l'œuf. Dans beaucoup de restaurants en libre-service, les oignons verts, le gingembre et les petits morceaux de tempura croustillants sont à volonté, au bout du comptoir. Et à la fin, on rapporte son plateau soi-même.",
    quiz: [
      {
        q: "Combien paie-t-on pour un かけ ({中|ちゅう}) et une tempura de crevette ?",
        options: ["400{円|えん}", "550{円|えん}", "650{円|えん}"],
        answer: 1,
        why: "400 yens (かけ) plus 150 yens (えび天) font 550 yens.",
      },
      {
        q: "Que veut dire « {最後|さいご}に お{会計|かいけい}です » ?",
        options: ["On paie à la fin", "On paie à l'entrée", "On rapporte son plateau"],
        answer: 0,
        why: "最後 veut dire « à la fin » et お会計 désigne la caisse.",
      },
      {
        q: "Que dit le bas du panneau de gare, après « うどん{県|けん} » ?",
        options: ["Bienvenue à Takamatsu", "Mais pas seulement : Kagawa", "Gare de l'udon"],
        answer: 1,
        why: "« それだけじゃない香川県 » veut dire « Kagawa, ce n'est pas que cela ».",
      },
    ],
  },
  {
    id: "kotohira-konpira",
    name: { jp: "{金刀比羅宮|ことひらぐう}", fr: "Kotohira-gū (Konpira-san)" },
    region: "shikoku",
    pref: "{香川県|かがわけん}",
    city: { jp: "{琴平町|ことひらちょう}", fr: "Kotohira" },
    lat: 34.1843,
    lng: 133.8110,
    kind: "sanctuaire",
    level: 2,
    tagline: "785 marches pour rejoindre le sanctuaire de « Konpira-san ».",
    intro:
      "Au pied du mont Zōzu, la petite ville de Kotohira monte vers un des sanctuaires les plus aimés de Shikoku. Les habitants l'appellent affectueusement « Konpira-san ». Il faut gravir 785 marches de pierre pour atteindre le sanctuaire principal, et 1 368 pour le sanctuaire intérieur. Le long de l'escalier, des boutiques de souvenirs vous accueillent, puis des portes, des pavillons et des panneaux vous disent où vous en êtes. Courage : la vue sur la plaine vaut l'effort.",
    photos: [
      { file: "kotohira-konpira-vue.jpg", alt: "Une allée ombragée de Kotohira-gū, avec un torii de pierre, des lanternes et des marches sous les arbres, au pied de la montagne.", credit: "Immanuelle", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Kotohira-g%C5%AB-3.jpg" },
      { file: "kotohira-konpira-1.jpg", alt: "Un torii et un escalier de pierre qui montent vers le sanctuaire intérieur de Kotohira-gū", credit: "Maarten Heerlien from Voorschoten, The Netherlands", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Torii_and_steps_leading_to_Kotohira-g%C5%AB_inner_shrine_(6453432445).jpg" },
    ],
    readings: [
      {
        type: "plan",
        title: "Les étapes de l'escalier",
        context: "Le long de la montée, on rencontre ces lieux dans cet ordre.",
        lines: [
          { jp: "{大門|だいもん}", fr: "La grande porte", note: "Vers la marche 365 environ" },
          { jp: "{書院|しょいん}", fr: "Le shoin (salon d'accueil)" },
          { jp: "{旭社|あさひしゃ}", fr: "Asahi-sha (le pavillon Asahi)" },
          { jp: "{御本宮|ごほんぐう}", fr: "Le sanctuaire principal", note: "785 marches" },
          { jp: "{奥社|おくしゃ}", fr: "Le sanctuaire intérieur", note: "1 368 marches" },
        ],
        words: [
          ["{御本宮|ごほんぐう}", "sanctuaire principal"],
          ["{奥社|おくしゃ}", "sanctuaire intérieur"],
          ["{大門|だいもん}", "grande porte"],
        ],
      },
      {
        type: "panneau",
        title: "Gravé sur le torii",
        context: "Sur les deux piliers du torii, au-dessus des marches.",
        photo: 1,
        lines: [
          { jp: "{奉|ほう}", fr: "Offrir, dédier", note: "Gravé sur le pilier de droite" },
          { jp: "{納|のう}", fr: "Remettre, déposer", note: "Gravé sur le pilier de gauche" },
          { jp: "{奉納|ほうのう}", fr: "Offrande au sanctuaire", note: "Les deux caractères se lisent de droite à gauche" },
        ],
        words: [
          ["{奉納|ほうのう}", "offrande (à un sanctuaire)"],
          ["{鳥居|とりい}", "portique d'un sanctuaire"],
        ],
      },
      {
        type: "dialogue",
        title: "Au pied de l'escalier",
        context: "Vous demandez votre chemin à une commerçante.",
        lines: [
          { jp: "すみません、{御本宮|ごほんぐう}は どこですか。", fr: "Excusez-moi, où est le sanctuaire principal ?", note: "Vous" },
          { jp: "あの {階段|かいだん}を {上|のぼ}って ください。", fr: "Montez cet escalier.", note: "Commerçante" },
          { jp: "どのくらい かかりますか。", fr: "Combien de temps faut-il ?", note: "Vous" },
          { jp: "30{分|ぷん}ぐらいです。", fr: "Environ 30 minutes.", note: "Commerçante" },
          { jp: "ありがとうございます。", fr: "Merci beaucoup.", note: "Vous" },
        ],
        words: [
          ["{階段|かいだん}", "escalier"],
          ["どこですか", "c'est où ?"],
          ["どのくらい", "combien de temps, combien"],
        ],
      },
      {
        type: "panneau",
        title: "L'amulette jaune",
        context: "Au comptoir des amulettes, près du sanctuaire.",
        lines: [
          { jp: "{幸福|こうふく}の {黄色|きいろ}い お{守|まも}り", fr: "L'amulette jaune du bonheur" },
          { jp: "お{守|まも}りは ここです。", fr: "Les amulettes, c'est ici." },
          { jp: "{家族|かぞく}の ために", fr: "Pour votre famille" },
        ],
        words: [
          ["お{守|まも}り", "amulette"],
          ["{黄色|きいろ}い", "jaune"],
          ["{家族|かぞく}", "famille"],
        ],
      },
    ],
    culture:
      "Konpira-san protège avant tout les gens de la mer : marins, pêcheurs, armateurs. Au temps d'Edo, des fidèles venaient de tout le pays en pèlerinage, et des bateaux déposaient des offrandes à son nom. C'est pourquoi on trouve ici des ex-voto en forme de navire et des bannières offertes par des compagnies maritimes. Aujourd'hui, la montée se fait à pied, parfois avec une canne de bambou louée à l'entrée. L'amulette jaune est le souvenir le plus recherché de la visite.",
    quiz: [
      {
        q: "Que veut dire {御本宮|ごほんぐう} ?",
        options: ["La grande porte", "Le sanctuaire principal", "Le sanctuaire intérieur", "La boutique"],
        answer: 1,
        why: "御本宮 désigne le sanctuaire principal, à 785 marches.",
      },
      {
        q: "Combien de temps la commerçante annonce-t-elle pour monter ?",
        options: ["Environ 10 minutes", "Environ 30 minutes", "Environ une heure"],
        answer: 1,
        why: "Elle dit 30分ぐらいです.",
      },
    ],
  },
  {
    id: "matsuyama-dogo-onsen",
    name: { jp: "{道後温泉|どうごおんせん}", fr: "Dōgo Onsen" },
    region: "shikoku",
    pref: "{愛媛県|えひめけん}",
    city: { jp: "{松山|まつやま}", fr: "Matsuyama" },
    lat: 33.8517,
    lng: 132.7867,
    kind: "onsen",
    level: 2,
    tagline: "L'un des plus vieux bains du Japon, cher à Natsume Sōseki.",
    intro:
      "À Matsuyama, le bâtiment principal de Dōgo Onsen, en bois, aux toits superposés, accueille les baigneurs depuis 1894. On dit que ces eaux soignent depuis plus de mille ans. L'écrivain Natsume Sōseki y a fait venir son héros dans « Botchan », un roman publié en 1906 qui se déroule à Matsuyama. Un petit tramway, dit « train Botchan », rappelle ce livre. À la caisse, on choisit sa formule : bain seul, ou bain avec salon et thé.",
    photos: [
      { file: "matsuyama-dogo-onsen-1.jpg", alt: "Le bâtiment principal de Dōgo Onsen de nuit, avec ses toits en tuiles et ses lumières", credit: "Japanexperterna.se", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Dogo_onsen_honkan_long_exposure.jpg" },
      { file: "matsuyama-dogo-onsen-2.jpg", alt: "Une grande enseigne en bois du bain Dōgo Onsen Honkan", credit: "Ayasesaya", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:%E9%81%93%E5%BE%8C%E6%B8%A9%E6%B3%89%EF%BC%88%E6%9C%AC%E9%A4%A8%EF%BC%89%E7%9C%8B%E6%9D%BF.JPG" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Les formules du bain",
        context: "Au guichet, à droite de l'entrée. Les prix sont indicatifs.",
        lines: [
          { jp: "{神|かみ}の{湯|ゆ} {階下|かいか}", fr: "Bain « Kami no yu », au rez-de-chaussée", price: "700円", note: "Bain seul" },
          { jp: "{神|かみ}の{湯|ゆ} {二階席|にかいせき}", fr: "Bain « Kami no yu » avec salon à l'étage", price: "1,500円", note: "Avec thé et gâteau" },
          { jp: "タオルは {別|べつ}の {料金|りょうきん}です。", fr: "La serviette se paie en plus." },
        ],
        words: [
          ["{神|かみ}の{湯|ゆ}", "le bain des dieux"],
          ["{料金|りょうきん}", "tarif"],
          ["{階下|かいか}", "rez-de-chaussée, en bas"],
        ],
      },
      {
        type: "enseigne",
        title: "L'enseigne dorée du bâtiment principal",
        context: "Au-dessus de l'entrée, sur une plaque grise aux vagues sculptées.",
        photo: 1,
        lines: [
          { jp: "{道後温泉|どうごおんせん}", fr: "Dōgo Onsen", note: "Sur la plaque, les caractères se lisent de droite à gauche" },
          { jp: "{道後|どうご}", fr: "Dōgo, le quartier de Matsuyama" },
          { jp: "{温泉|おんせん}", fr: "Source chaude, bains thermaux" },
        ],
        words: [
          ["{温泉|おんせん}", "source chaude, onsen"],
          ["{道後|どうご}", "Dōgo (nom du quartier)"],
        ],
      },
      {
        type: "panneau",
        title: "Les règles du bain",
        context: "À l'entrée de la salle de bain.",
        lines: [
          { jp: "{入|はい}る {前|まえ}に {体|からだ}を {洗|あら}って ください。", fr: "Lavez-vous avant d'entrer dans le bain." },
          { jp: "タオルを ゆぶねに いれないで ください。", fr: "Ne mettez pas la serviette dans le bain." },
          { jp: "{大|おお}きな こえで はなさないで ください。", fr: "Ne parlez pas à voix forte." },
        ],
        words: [
          ["{体|からだ}", "le corps"],
          ["{洗|あら}う", "laver"],
          ["ゆぶね", "la baignoire"],
        ],
      },
      {
        type: "annonce",
        title: "À bord du tramway",
        context: "Dans le tram de la ville, avant le terminus.",
        lines: [
          { jp: "ご{乗車|じょうしゃ} ありがとうございます。", fr: "Merci de voyager avec nous." },
          { jp: "{次|つぎ}は {道後温泉|どうごおんせん}です。", fr: "Le prochain arrêt est Dōgo Onsen." },
          { jp: "お{忘|わす}れ ものに ご{注意|ちゅうい}ください。", fr: "Attention à ne rien oublier." },
        ],
        words: [
          ["{次|つぎ}は", "le prochain arrêt est"],
          ["お{忘|わす}れ もの", "objet oublié"],
        ],
      },
    ],
    culture:
      "Dans « Botchan », le héros est un jeune professeur qui vient enseigner à Matsuyama, et qui aime tant le bain de Dōgo qu'il y retourne chaque jour. Sōseki a lui-même enseigné ici en 1895. Le roman a rendu la ville célèbre : une chambre du bâtiment principal porte le nom de Botchan, et le petit train du centre-ville, copie d'un train à vapeur d'époque, aussi. À l'écrit, le titre se note 坊っちゃん : « Botchan » veut dire « jeune garçon de bonne famille ».",
    quiz: [
      {
        q: "Combien coûte le bain seul, au rez-de-chaussée ?",
        options: ["500{円|えん}", "700{円|えん}", "1,500{円|えん}"],
        answer: 1,
        why: "Sur le panneau, 神の湯 階下 est à 700 yens.",
      },
      {
        q: "Que demande le panneau des règles ?",
        options: ["De laver son corps avant d'entrer", "De prendre une serviette", "De payer avant d'entrer"],
        answer: 0,
        why: "On se lave d'abord : 洗って ください.",
      },
      {
        q: "Que dit l'annonce du tramway ?",
        options: ["Le prochain arrêt est Dōgo Onsen", "Le tram est complet", "Le tram est en retard"],
        answer: 0,
        why: "次は 道後温泉です veut dire « le prochain arrêt est Dōgo Onsen ».",
      },
    ],
  },
  {
    id: "kochi-katsurahama",
    name: { jp: "{桂浜|かつらはま}", fr: "Plage de Katsurahama" },
    region: "shikoku",
    pref: "{高知県|こうちけん}",
    city: { jp: "{高知|こうち}", fr: "Kōchi" },
    lat: 33.4974,
    lng: 133.5744,
    kind: "histoire",
    level: 2,
    tagline: "Face au Pacifique, Sakamoto Ryōma regarde l'horizon.",
    intro:
      "À une demi-heure du centre de Kōchi, la plage de Katsurahama dessine un croissant de galets et de pins face à l'océan Pacifique. Les vagues y sont fortes et la baignade y est interdite. Sur la colline, la statue en bronze de Sakamoto Ryōma, haute d'environ treize mètres avec son socle, scrute le large, les mains dans les manches de son kimono. Les Japonais viennent y chercher l'énergie d'un héros local. En ville, on mange le katsuo no tataki, du bonite juste saisi.",
    photos: [
      { file: "kochi-katsurahama-vue.jpg", alt: "La plage de galets de Katsurahama et le cap avec son petit sanctuaire, sous un ciel bleu, face à l'océan Pacifique.", credit: "京浜にけ", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Kochi_Katsurahama_Daytime_1.JPG" },
      { file: "kochi-katsurahama-1.jpg", alt: "La statue en bronze de Sakamoto Ryōma sur son socle, entourée de pins, à Katsurahama", credit: "ノボホショコロトソ", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Statue_of_Sakamoto_Ryoma_in_Katsurahama_01.jpg" },
      { file: "kochi-katsurahama-2.jpg", alt: "Le visage et le buste de la statue de Sakamoto Ryōma, sur un ciel bleu", credit: "京浜にけ", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Kochi_Katsurahama_Sakamoto_Ryoma_Statue_2.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le panneau de la plage",
        context: "Sur le sable, à côté du chemin.",
        lines: [
          { jp: "{遊泳禁止|ゆうえいきんし}", fr: "Baignade interdite" },
          { jp: "{波|なみ}が {高|たか}いです。", fr: "Les vagues sont hautes." },
          { jp: "{海|うみ}に {入|はい}らないで ください。", fr: "N'entrez pas dans l'eau." },
        ],
        words: [
          ["{遊泳禁止|ゆうえいきんし}", "baignade interdite"],
          ["{波|なみ}", "vague"],
          ["{海|うみ}", "la mer"],
        ],
      },
      {
        type: "menu",
        title: "Le menu d'un restaurant de Kōchi",
        context: "Dans une salle près de la plage.",
        lines: [
          { jp: "{鰹|かつお}のたたき", fr: "Bonite saisie, servie en tranches", price: "1,300円" },
          { jp: "{鰹|かつお}のたたき{定食|ていしょく}", fr: "Menu complet avec bonite, riz et soupe", price: "1,600円" },
          { jp: "{田舎寿司|いなかずし}", fr: "Sushis de campagne, aux légumes de saison", price: "900円" },
          { jp: "{芋天|いもてん}", fr: "Beignet de patate douce", price: "300円" },
          { jp: "{味噌汁|みそしる}", fr: "Soupe miso", price: "200円" },
        ],
        words: [
          ["{鰹|かつお}", "bonite"],
          ["{定食|ていしょく}", "menu complet"],
          ["{味噌汁|みそしる}", "soupe miso"],
        ],
      },
      {
        type: "plan",
        title: "Sur la colline",
        context: "Un panneau près de la statue.",
        lines: [
          { jp: "{坂本龍馬像|さかもとりょうまぞう}", fr: "Statue de Sakamoto Ryōma" },
          { jp: "{桂浜|かつらはま}", fr: "La plage de Katsurahama" },
          { jp: "{水族館|すいぞくかん}", fr: "Aquarium" },
          { jp: "{駐車場|ちゅうしゃじょう}", fr: "Parking" },
        ],
        words: [
          ["{水族館|すいぞくかん}", "aquarium"],
          ["{駐車場|ちゅうしゃじょう}", "parking"],
        ],
      },
    ],
    culture:
      "Le « tataki » (たたき) vient du verbe 叩く, « frapper » : on grillait le poisson à la flamme de paille, puis on le tapotait avec du sel ou de la sauce. La peau est brûlée, la chair encore crue. Kōchi en a fait sa fierté. On le sert avec de l'ail, de l'oignon vert et du gingembre, ou avec un peu de sel de mer. Dans la région, on dit que le meilleur poisson se mange près du port, le jour même.",
    story: {
      title: "Sakamoto Ryōma et la fin du shogunat",
      when: "1860–1867",
      year: 1867,
      era: "{江戸時代|えどじだい}",
      eraFr: "Époque d'Edo (fin du shogunat)",
      text:
        "Sakamoto Ryōma naît à Kōchi, dans l'ancien domaine de Tosa. À la fin de l'époque d'Edo, le Japon est inquiet : des navires étrangers sont arrivés dans les années 1850 et le pouvoir des shoguns Tokugawa vacille. Ryōma quitte son domaine en 1862, sans permission, pour agir plus librement. Il aide à rapprocher deux domaines rivaux, Satsuma et Chōshū, qui s'allient en 1866 contre le shogunat. À l'automne 1867, le dernier shogun rend le pouvoir à l'empereur. Ryōma est assassiné à Kyoto en décembre de cette année-là, à l'âge de trente et un ans. Il ne verra pas le nouveau Japon qu'il imaginait. Sa statue regarde la mer, du côté d'où venaient les navires étrangers.",
      lines: [
        { jp: "{坂本龍馬|さかもとりょうま}は {高知|こうち}の {人|ひと}です。", fr: "Sakamoto Ryōma est un homme de Kōchi." },
        { jp: "{江戸時代|えどじだい}の おわりに かつやくしました。", fr: "Il a été très actif à la fin de l'époque d'Edo." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire {遊泳禁止|ゆうえいきんし} ?",
        options: ["Baignade interdite", "Parking", "Plage ouverte"],
        answer: 0,
        why: "遊泳 veut dire « nager » et 禁止 « interdit ».",
      },
      {
        q: "Combien coûte le {鰹|かつお}のたたき{定食|ていしょく} ?",
        options: ["900{円|えん}", "1,300{円|えん}", "1,600{円|えん}"],
        answer: 2,
        why: "Le menu complet est à 1,600 yens, la bonite seule à 1,300 yens.",
      },
      {
        q: "Que sert-on pour 300円 ?",
        options: ["{味噌汁|みそしる}", "{芋天|いもてん}", "{田舎寿司|いなかずし}"],
        answer: 1,
        why: "Le 芋天, beignet de patate douce, coûte 300 yens.",
      },
    ],
  },
  {
    id: "naruto-ryozenji",
    name: { jp: "{霊山寺|りょうぜんじ}", fr: "Ryōzen-ji, temple n° 1 de Shikoku" },
    region: "shikoku",
    pref: "{徳島県|とくしまけん}",
    city: { jp: "{鳴門|なると}", fr: "Naruto" },
    lat: 34.1650,
    lng: 134.4900,
    kind: "temple",
    level: 2,
    tagline: "Ici commence le pèlerinage des 88 temples de Shikoku.",
    intro:
      "Dans la ville de Naruto, Ryōzen-ji est le premier des 88 temples du pèlerinage de Shikoku. Des pèlerins en veste blanche, chapeau de paille et canne en main, s'y arrêtent pour se préparer : on achète sa tenue à la boutique du temple, on fait résonner la cloche, on allume des bâtonnets d'encens. Puis on se dirige vers le bureau où l'on fait tamponner son carnet. Le parcours complet fait environ 1 200 kilomètres. Beaucoup le font en voiture ou en bus, d'autres à pied.",
    photos: [
      { file: "naruto-ryozenji-vue.jpg", alt: "La porte d'entrée du temple Ryōzen-ji, premier temple du pèlerinage de Shikoku, avec ses lanternes et une statue de pèlerin en blanc.", credit: "Naokijp", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Ry%C5%8Dzen-ji,_Main_Gate_001.jpg" },
      { file: "naruto-ryozenji-1.jpg", alt: "Des statues de pierre alignées dans une galerie de bois du temple Ryōzen-ji", credit: "663highland", license: "CC BY 2.5", source: "https://commons.wikimedia.org/wiki/File:140712_Ryozenji_Naruto_Tokushima_pref_Japan06s5.jpg" },
      { file: "naruto-ryozenji-2.jpg", alt: "Le bâtiment du bureau des sceaux du temple Ryōzen-ji, avec un pèlerin devant l'entrée", credit: "そらみみ (Soramimi)", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Nokyojo_Hall_of_Ryozenji_Temple.JPG" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le matériel du pèlerin",
        context: "À la boutique du temple.",
        lines: [
          { jp: "{白衣|びゃくえ}", fr: "La veste blanche du pèlerin" },
          { jp: "{菅笠|すげがさ}", fr: "Le chapeau de paille" },
          { jp: "{金剛杖|こんごうづえ}", fr: "La canne du pèlerin" },
          { jp: "{数珠|じゅず}", fr: "Le chapelet bouddhiste" },
          { jp: "{納経帳|のうきょうちょう}", fr: "Le carnet où l'on collecte les sceaux" },
        ],
        words: [
          ["{白衣|びゃくえ}", "veste blanche"],
          ["{納経帳|のうきょうちょう}", "carnet de sceaux"],
          ["{数珠|じゅず}", "chapelet"],
        ],
      },
      {
        type: "panneau",
        title: "Le bureau des sceaux",
        context: "À côté de la salle principale, sur un panneau en bois.",
        lines: [
          { jp: "{納経所|のうきょうしょ}", fr: "Bureau des sceaux" },
          { jp: "{受付|うけつけ} 7:00〜17:00", fr: "Réception de 7 h à 17 h" },
          { jp: "{納経|のうきょう} 300{円|えん}", fr: "Sceau : 300 yens" },
        ],
        words: [
          ["{受付|うけつけ}", "réception"],
          ["{納経|のうきょう}", "faire tamponner son carnet"],
        ],
      },
      {
        type: "dialogue",
        title: "Au bureau des sceaux",
        context: "Vous, au guichet.",
        lines: [
          { jp: "すみません、{納経|のうきょう}を おねがいします。", fr: "Excusez-moi, je voudrais le sceau, s'il vous plaît.", note: "Vous" },
          { jp: "{納経帳|のうきょうちょう}を おあずかりします。", fr: "Je prends votre carnet.", note: "Employé" },
          { jp: "300{円|えん}です。", fr: "Cela fait 300 yens.", note: "Employé" },
          { jp: "はい、どうぞ。", fr: "Voilà.", note: "Vous" },
          { jp: "ありがとうございました。", fr: "Merci beaucoup.", note: "Employé" },
        ],
        words: [
          ["おねがいします", "s'il vous plaît, je vous demande"],
          ["おあずかりします", "je le prends en dépôt"],
        ],
      },
    ],
    culture:
      "Sur le dos de la veste blanche, on lit souvent 同行二人 : « à deux sur le chemin ». Le pèlerin n'est jamais seul, car le moine Kūkai, vénéré sous le nom de Kōbō Daishi, marche à ses côtés. La canne représente le moine lui-même : on la lave et on la pose avec soin, à l'abri, avant de dormir. Un sceau de calligraphie, à l'encre noire et rouge, est ajouté au carnet pour chaque temple visité, et la veste complète se couvre peu à peu.",
    story: {
      title: "Kūkai et le pèlerinage de Shikoku",
      when: "774–835",
      year: 806,
      era: "{平安時代|へいあんじだい}",
      eraFr: "Époque de Heian",
      text:
        "Kūkai est un moine né à Shikoku, dans l'actuelle préfecture de Kagawa, en 774. Il part étudier en Chine en 804, revient en 806 et fonde le bouddhisme Shingon, dont le centre est le mont Kōya. La tradition raconte qu'il a parcouru Shikoku pour méditer, et que les 88 temples du pèlerinage sont liés à son souvenir. On l'appelle Kōbō Daishi après sa mort, en 835. Aujourd'hui, les pèlerins, les henro, suivent le chemin dans le sens des aiguilles d'une montre depuis ce premier temple. Ils portent sur eux l'idée que Kōbō Daishi les accompagne à chaque pas.",
      lines: [
        { jp: "お{遍路|へんろ}は ひとりでも ふたりです。", fr: "Le pèlerin, même seul, est toujours deux." },
        { jp: "{納経帳|のうきょうちょう}に はんこを もらいます。", fr: "On fait mettre un sceau dans son carnet." },
      ],
    },
    quiz: [
      {
        q: "Combien coûte un sceau dans le carnet ?",
        options: ["300{円|えん}", "500{円|えん}", "1,000{円|えん}"],
        answer: 0,
        why: "Le panneau et la réplique du guichet disent 300円.",
      },
      {
        q: "Que veut dire {納経帳|のうきょうちょう} ?",
        options: ["Le chapeau de paille", "Le carnet où l'on collecte les sceaux", "La veste blanche"],
        answer: 1,
        why: "C'est le carnet que l'on tend au bureau des sceaux.",
      },
      {
        q: "À partir de quelle heure le bureau des sceaux ouvre-t-il ?",
        options: ["6 h", "7 h", "9 h"],
        answer: 1,
        why: "Le panneau indique 受付 7:00〜17:00.",
      },
    ],
  },
  {
    id: "naoshima",
    name: { jp: "{直島|なおしま}", fr: "L'île de Naoshima" },
    region: "shikoku",
    pref: "{香川県|かがわけん}",
    city: { jp: "{直島町|なおしまちょう}", fr: "Naoshima" },
    lat: 34.4597,
    lng: 133.9953,
    kind: "musee",
    level: 2,
    tagline: "Une île de la mer Intérieure devenue île de l'art contemporain.",
    intro:
      "On y arrive en bateau, depuis Takamatsu ou depuis Uno, dans la préfecture voisine d'Okayama. Naoshima, petite île de pêcheurs de la mer Intérieure, abrite aujourd'hui des musées, des maisons transformées en œuvres d'art et des sculptures en plein air. Sur un ponton, la célèbre citrouille jaune de Yayoi Kusama accueille les visiteurs. On visite l'île à vélo, souvent électrique, car les routes montent. Dans les musées, on lit surtout des consignes : chaque salle a ses règles.",
    photos: [
      { file: "naoshima-vue.jpg", alt: "Un torii de pierre sur la plage de Naoshima, face à la mer Intérieure bleue et aux îles.", credit: "tablexxnx", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:%E6%81%B5%E7%BE%8E%E9%A0%88%E7%A5%9E%E7%A4%BE%E9%B3%A5%E5%B1%85_%E7%90%B4%E5%BC%BE%E5%9C%B0%E6%B5%B7%E6%B0%B4%E6%B5%B4%E5%A0%B4_%E7%9B%B4%E5%B3%B6_Jul_13,_2011.jpg" },
      { file: "naoshima-1.jpg", alt: "Le terminal des ferries de Miyanoura, port d'arrivée sur l'île de Naoshima", credit: "Bea Phi", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Naoshima_Ferry_Terminal.jpg" },
      { file: "naoshima-2.jpg", alt: "Une vue depuis le ferry en approchant de l'île de Naoshima, sur la mer Intérieure", credit: "KimonBerlin", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:From_the_ferry_to_Naoshima_(7046722809).jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "Le tableau du ferry",
        context: "Au port, près du guichet. Exemple de durées de traversée.",
        lines: [
          { jp: "{高松港|たかまつこう} → {宮浦港|みやのうらこう}", fr: "Du port de Takamatsu au port de Miyanoura", note: "Environ 50 minutes" },
          { jp: "{宇野港|うのこう} → {宮浦港|みやのうらこう}", fr: "Du port d'Uno au port de Miyanoura", note: "Environ 20 minutes" },
          { jp: "{乗|の}り{場|ば}は あちらです。", fr: "L'embarquement est par là." },
          { jp: "{最終便|さいしゅうびん}に ご{注意|ちゅうい}ください。", fr: "Attention au dernier bateau." },
        ],
        words: [
          ["{港|こう}", "port"],
          ["{乗|の}り{場|ば}", "embarcadère, arrêt"],
          ["{最終便|さいしゅうびん}", "dernier départ"],
        ],
      },
      {
        type: "panneau",
        title: "La location de vélos",
        context: "Près du port. Les prix sont indicatifs.",
        lines: [
          { jp: "レンタサイクル", fr: "Location de vélos" },
          { jp: "{電動|でんどう}アシスト{自転車|じてんしゃ}", fr: "Vélo à assistance électrique", price: "1,500円", note: "Pour la journée" },
          { jp: "{普通|ふつう}の {自転車|じてんしゃ}", fr: "Vélo ordinaire", price: "1,000円", note: "Pour la journée" },
          { jp: "{返|かえ}す {時間|じかん}は 5{時|じ}までです。", fr: "Il faut rendre le vélo avant 17 h." },
        ],
        words: [
          ["{自転車|じてんしゃ}", "vélo"],
          ["{電動|でんどう}", "électrique"],
          ["{時間|じかん}", "heure, temps"],
        ],
      },
      {
        type: "panneau",
        title: "Les consignes du musée",
        context: "À l'entrée d'une salle d'exposition.",
        lines: [
          { jp: "{撮影禁止|さつえいきんし}", fr: "Photos interdites" },
          { jp: "{作品|さくひん}に さわらないで ください。", fr: "Ne touchez pas aux œuvres." },
          { jp: "{大|おお}きな にもつは ここに おいて ください。", fr: "Laissez vos gros bagages ici." },
          { jp: "{静|しず}かに おねがいします。", fr: "Silence, s'il vous plaît." },
        ],
        words: [
          ["{撮影禁止|さつえいきんし}", "photos interdites"],
          ["{作品|さくひん}", "œuvre"],
          ["{静|しず}かに", "en silence, calmement"],
        ],
      },
    ],
    culture:
      "Le mot « kabocha » (かぼちゃ) vient du portugais « Camboja », le Cambodge, d'où l'on rapportait ces courges au XVIe siècle. Yayoi Kusama aime la citrouille depuis l'enfance : elle la recouvre de pois noirs sur fond jaune, et l'a installée à Naoshima en 1994. La sculpture a été emportée par un typhon en 2021, puis reconstruite et remise en place l'année suivante. Les touristes y font la queue pour une photo, mais, dans les musées de l'île, les consignes sont strictes.",
    quiz: [
      {
        q: "Combien de temps dure la traversée depuis {宇野港|うのこう} ?",
        options: ["Environ 20 minutes", "Environ 50 minutes", "Environ deux heures"],
        answer: 0,
        why: "Le tableau indique environ 20 minutes depuis Uno, 50 depuis Takamatsu.",
      },
      {
        q: "Que veut dire {撮影禁止|さつえいきんし} ?",
        options: ["Silence", "Photos interdites", "Entrée libre"],
        answer: 1,
        why: "撮影 veut dire « prendre des photos » et 禁止 « interdit ».",
      },
      {
        q: "Combien coûte le vélo électrique pour la journée ?",
        options: ["1,000{円|えん}", "1,500{円|えん}", "2,000{円|えん}"],
        answer: 1,
        why: "電動アシスト自転車 est à 1,500 yens sur le panneau.",
      },
    ],
  },
  {
    id: "fukuoka-yatai",
    name: { jp: "{福岡|ふくおか}の{屋台|やたい}", fr: "Les yatai de Fukuoka" },
    region: "kyushu",
    pref: "{福岡県|ふくおかけん}",
    city: { jp: "{福岡|ふくおか}", fr: "Fukuoka" },
    lat: 33.5921,
    lng: 130.4053,
    kind: "restaurant",
    level: 2,
    tagline: "Huit places, un tablier de bois, des ramen jusqu'à minuit.",
    intro:
      "Chaque soir, les yatai de Fukuoka s'installent le long de la rivière, à Nakasu. Ces petites échoppes de rue n'ont souvent qu'une demi-douzaine de places, sous une bâche éclairée. On y mange des ramen au bouillon d'os de porc, les tonkotsu ramen, des brochettes, des raviolis et des oden. On s'assoit coude à coude, on commande à voix haute, et on discute avec le voisin. À vous de choisir la dureté des nouilles.",
    photos: [
      { file: "fukuoka-yatai-2.jpg", alt: "Des échoppes yatai éclairées à Nakasu, vues de la rue", credit: "Yoshikazu TAKADA from Tokyo, Japan", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Nakasu_Yatai_Stalls_(19979437930).jpg" },
      { file: "fukuoka-yatai-1.jpg", alt: "Des yatai alignés au bord de la rivière à Nakasu, à Fukuoka", credit: "ｍｍｒｙ0241", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Nakasu-yatai.JPG" },
    ],
    readings: [
      {
        type: "menu",
        title: "Le menu d'un yatai",
        context: "Sur un petit panneau, à côté du fourneau.",
        lines: [
          { jp: "{豚骨|とんこつ}ラーメン", fr: "Ramen au bouillon d'os de porc", price: "800円" },
          { jp: "{替|か}え{玉|だま}", fr: "Une deuxième portion de nouilles", price: "150円" },
          { jp: "ぎょうざ", fr: "Raviolis poêlés", price: "500円" },
          { jp: "{焼|や}き{鳥|とり}", fr: "Brochettes de poulet grillées", price: "150円" },
          { jp: "おでん", fr: "Oden, petits plats mijotés", price: "150円" },
          { jp: "ビール", fr: "Bière", price: "600円" },
        ],
        words: [
          ["{替|か}え{玉|だま}", "portion de nouilles supplémentaire"],
          ["{豚骨|とんこつ}", "os de porc"],
          ["{焼|や}き{鳥|とり}", "brochettes de poulet"],
        ],
      },
      {
        type: "enseigne",
        title: "L'enseigne lumineuse d'un yatai",
        context: "Au-dessus d'un étal, sur un panneau éclairé.",
        photo: 0,
        lines: [
          { jp: "ひでちゃん", fr: "Hide-chan", note: "Le nom de l'échoppe" },
          { jp: "{牛|ぎゅう}タン", fr: "Langue de bœuf grillée" },
          { jp: "{焼|や}きとり", fr: "Brochettes de poulet grillées" },
          { jp: "ラーメン", fr: "Ramen" },
          { jp: "{明太子|めんたいこ}", fr: "Œufs de lieu marinés et pimentés", note: "Une spécialité de Fukuoka" },
        ],
        words: [
          ["{牛|ぎゅう}タン", "langue de bœuf"],
          ["{明太子|めんたいこ}", "œufs de lieu marinés"],
        ],
      },
      {
        type: "panneau",
        title: "La dureté des nouilles",
        context: "Sur un petit carton posé au comptoir.",
        lines: [
          { jp: "かため", fr: "Nouilles fermes" },
          { jp: "ふつう", fr: "Cuisson normale" },
          { jp: "やわらかめ", fr: "Nouilles tendres" },
        ],
        words: [
          ["かため", "ferme, un peu dur"],
          ["ふつう", "normal"],
          ["やわらかめ", "plus tendre"],
        ],
      },
      {
        type: "dialogue",
        title: "À la table du yatai",
        context: "Vous, assis au comptoir, et le cuisinier.",
        lines: [
          { jp: "いらっしゃい。{何|なに}に しますか。", fr: "Bienvenue. Qu'est-ce que ce sera ?", note: "Cuisinier" },
          { jp: "{豚骨|とんこつ}ラーメンを ひとつ ください。", fr: "Un ramen tonkotsu, s'il vous plaît.", note: "Vous" },
          { jp: "{麺|めん}の かたさは どうしますか。", fr: "Et les nouilles, comment les voulez-vous ?", note: "Cuisinier" },
          { jp: "かためで おねがいします。", fr: "Fermes, s'il vous plaît.", note: "Vous" },
          { jp: "すみません、{替|か}え{玉|だま}を ください。", fr: "Excusez-moi, un supplément de nouilles, s'il vous plaît.", note: "Vous" },
        ],
        words: [
          ["{麺|めん}", "nouilles"],
          ["かたさ", "dureté, fermeté"],
        ],
      },
    ],
    culture:
      "À Fukuoka, les nouilles des ramen sont très fines et cuisent en quelques dizaines de secondes. Elles ramollissent vite dans le bouillon chaud : on a donc pris l'habitude de les manger vite, puis de demander une seconde portion, la 替え玉. On la glisse dans le bouillon restant, qui garde sa saveur. Certains clients commandent un 2e supplément. Les yatai sont l'un des symboles de Fukuoka : la ville en compte une centaine, et chacun a ses habitués.",
    quiz: [
      {
        q: "Que veut dire {替|か}え{玉|だま} ?",
        options: ["Un œuf en plus", "Une portion de nouilles en plus", "Une bière"],
        answer: 1,
        why: "替え玉 est une deuxième portion de nouilles, pour 150 yens.",
      },
      {
        q: "Combien coûte le {豚骨|とんこつ}ラーメン ?",
        options: ["600{円|えん}", "800{円|えん}", "1,000{円|えん}"],
        answer: 1,
        why: "Sur le menu, le 豚骨ラーメン est à 800 yens.",
      },
      {
        q: "Que veut dire やわらかめ ?",
        options: ["Nouilles fermes", "Nouilles tendres", "Nouilles froides"],
        answer: 1,
        why: "やわらかめ désigne une cuisson plus tendre ; かため est plus ferme.",
      },
    ],
  },
  {
    id: "fukuoka-genko-borui",
    name: { jp: "{元寇防塁|げんこうぼうるい}", fr: "Le mur de défense contre les Mongols" },
    region: "kyushu",
    pref: "{福岡県|ふくおかけん}",
    city: { jp: "{福岡|ふくおか}", fr: "Fukuoka" },
    lat: 33.5840,
    lng: 130.3510,
    kind: "histoire",
    level: 3,
    tagline: "Un mur de pierre bâti en 1276 face à la baie de Hakata.",
    intro:
      "Entre les pins et les immeubles de la côte ouest de Fukuoka, il reste par endroits un long mur de pierre : un reste du mur construit au XIIIe siècle pour repousser une nouvelle attaque venue de la mer. Le mur courait tout autour de la baie de Hakata. Aujourd'hui, ses morceaux sont classés site historique, avec de petits panneaux explicatifs. On ne vient pas ici pour une vue spectaculaire, mais pour imaginer l'attente des guerriers de Kamakura face à une flotte venue du continent.",
    photos: [
      { file: "fukuoka-genko-borui-1.jpg", alt: "Un tronçon du mur de pierre du XIIIe siècle, derrière une clôture et des pins", credit: "haritama", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:%E5%85%83%E5%AF%87%E9%98%B2%E5%A1%81_(Genkou_bourui)_-_panoramio.jpg" },
      { file: "fukuoka-genko-borui-2.jpg", alt: "Un panneau d'information au milieu des pins, près d'une portion du mur de défense", credit: "Hirho", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Genk%C5%8D-B%C5%8Drui_in_Mukaihama_Area_along_Hakata_Bay_57_Odo-3-ch%C5%8Dme_Nishi-ku_Fukuoka_City_20221013.jpg" },
    ],
    readings: [
      {
        type: "panneau",
        title: "La plaque du site historique",
        context: "Près du mur, sur une pierre ou un panneau.",
        lines: [
          { jp: "{国|くに}の {史跡|しせき}", fr: "Site historique national" },
          { jp: "{元寇防塁|げんこうぼうるい}", fr: "Mur de défense contre les Mongols" },
          { jp: "{鎌倉時代|かまくらじだい}に つくられました。", fr: "Il a été construit à l'époque de Kamakura." },
          { jp: "{石|いし}の かべです。", fr: "C'est un mur de pierre." },
        ],
        words: [
          ["{史跡|しせき}", "site historique"],
          ["{防塁|ぼうるい}", "mur de défense, rempart"],
          ["{石|いし}", "pierre"],
        ],
      },
      {
        type: "panneau",
        title: "Le panneau d'explication",
        context: "À côté des vestiges, en trois lignes.",
        lines: [
          { jp: "{長|なが}さは {約|やく}20キロです。", fr: "Il mesurait environ 20 kilomètres." },
          { jp: "{高|たか}さは {約|やく}2メートルです。", fr: "Sa hauteur était d'environ 2 mètres." },
          { jp: "{博多湾|はかたわん}を ぐるっと かこんでいました。", fr: "Il entourait toute la baie de Hakata." },
        ],
        words: [
          ["{博多湾|はかたわん}", "la baie de Hakata"],
          ["{長|なが}さ", "longueur"],
          ["{高|たか}さ", "hauteur"],
        ],
      },
      {
        type: "dialogue",
        title: "Pour trouver le mur",
        context: "Vous demandez votre chemin à un passant.",
        lines: [
          { jp: "すみません、{元寇防塁|げんこうぼうるい}は どこですか。", fr: "Excusez-moi, où est le mur de défense ?", note: "Vous" },
          { jp: "あの {松|まつ}の {林|はやし}の {中|なか}です。", fr: "Il est dans ce bois de pins.", note: "Passant" },
          { jp: "ここから あるいて 5{分|ふん}ぐらいです。", fr: "C'est à environ 5 minutes à pied d'ici.", note: "Passant" },
          { jp: "ありがとうございます。", fr: "Merci beaucoup.", note: "Vous" },
        ],
        words: [
          ["{林|はやし}", "bois"],
          ["{松|まつ}", "pin"],
        ],
      },
    ],
    culture:
      "Le mot « kamikaze » est fait de 神, « dieu », et de 風, « vent » : le vent divin. Quand on parle de « kamikaze » aujourd'hui, on pense souvent aux avions de la Seconde Guerre mondiale, mais le mot est bien plus ancien. Il apparaît déjà dans de vieux poèmes. Après les invasions mongoles, on l'utilise pour dire que les tempêtes ont sauvé le pays. Pourtant les historiens soulignent que le mur, la résistance des guerriers et la mer y ont aussi joué leur rôle.",
    story: {
      title: "Les invasions mongoles et le « vent divin »",
      when: "1274 et 1281",
      year: 1274,
      era: "{鎌倉時代|かまくらじだい}",
      eraFr: "Époque de Kamakura",
      text:
        "Au XIIIe siècle, l'empire mongol de Kubilai Khan domine la Chine et la Corée. Il demande au Japon de se soumettre, et le régent de Kamakura refuse. En 1274, une flotte mongole et coréenne débarque dans la baie de Hakata. Les guerriers japonais résistent ; à la fin de la journée, la flotte se retire, abîmée par une tempête. En 1276, le shogunat fait élever un long mur de pierre autour de la baie. En 1281, une seconde attaque beaucoup plus grande arrive : le mur retient les troupes, et un typhon détruit une grande partie de la flotte. Cette tempête est appelée « vent divin », kamikaze. Le Japon n'a jamais été envahi, mais les guerriers n'ont pas reçu de butin, et le régime de Kamakura en sort affaibli.",
      lines: [
        { jp: "{神風|かみかぜ}が ふいて、{元|げん}の {船|ふね}は ほとんど しずみました。", fr: "Le vent divin s'est levé, et la plupart des bateaux des Yuan ont coulé." },
        { jp: "{博多湾|はかたわん}の {石|いし}の かべが {国|くに}を まもりました。", fr: "Le mur de pierre de la baie de Hakata a protégé le pays." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire {史跡|しせき} ?",
        options: ["Site historique", "Parc de loisirs", "Musée"],
        answer: 0,
        why: "史跡 désigne un lieu protégé pour son importance historique.",
      },
      {
        q: "Quelle est la longueur du mur selon le panneau ?",
        options: ["Environ 2 kilomètres", "Environ 20 kilomètres", "Environ 200 kilomètres"],
        answer: 1,
        why: "Le panneau dit 約20キロ.",
      },
      {
        q: "Où se trouve le mur selon le passant ?",
        options: ["Dans le bois de pins", "Au bord du port", "Dans le parking"],
        answer: 0,
        why: "Il répond : あの 松の 林の 中です.",
      },
    ],
  },
  {
    id: "dazaifu-tenmangu",
    name: { jp: "{太宰府天満宮|だざいふてんまんぐう}", fr: "Dazaifu Tenmangū" },
    region: "kyushu",
    pref: "{福岡県|ふくおかけん}",
    city: { jp: "{太宰府|だざいふ}", fr: "Dazaifu" },
    lat: 33.5216,
    lng: 130.5349,
    kind: "sanctuaire",
    level: 2,
    tagline: "Le sanctuaire des étudiants, entre pruniers et bœuf de bronze.",
    intro:
      "À Dazaifu, au sud de Fukuoka, le sanctuaire est dédié à Sugawara no Michizane, vénéré comme dieu des études. Chaque année, des lycéens et des étudiants viennent y prier avant leurs examens. Un étang en forme du caractère « cœur », un pont arrondi, un bœuf de bronze que l'on caresse, puis, dans les allées, des boutiques qui vendent des gâteaux de riz grillés fourrés de pâte de haricots rouges. Au printemps, quelque six mille pruniers fleurissent dans l'enceinte.",
    photos: [
      { file: "dazaifu-tenmangu-1.jpg", alt: "Le bâtiment principal rouge et or de Dazaifu Tenmangū, au toit d'écorce de cyprès", credit: "Jakub Hałun", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:20100719_Dazaifu_Tenmangu_Shrine_3328.jpg" },
      { file: "dazaifu-tenmangu-2.jpg", alt: "Le pavillon des ema, grand toit de tuiles, avec des étals de brochettes à droite", credit: "そらみみ", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Emado_Hall_of_Dazaifu_Temman_Shrine_2.jpg" },
    ],
    readings: [
      {
        type: "ema",
        title: "Les vœux des étudiants",
        context: "Sur des plaquettes en bois accrochées près du sanctuaire.",
        lines: [
          { jp: "{大学|だいがく}に {合格|ごうかく}できますように。", fr: "Pourvu que je réussisse l'examen d'entrée à l'université.", note: "Un lycéen" },
          { jp: "{第一志望|だいいちしぼう}に {合格|ごうかく}しますように。", fr: "Pourvu que je réussisse dans mon premier choix.", note: "Une candidate" },
          { jp: "テストで いい {点|てん}が とれますように。", fr: "Pourvu que j'aie une bonne note au contrôle.", note: "Un élève" },
        ],
        words: [
          ["{合格|ごうかく}", "réussir un examen"],
          ["{合格祈願|ごうかくきがん}", "prière pour réussir un examen"],
          ["{大学|だいがく}", "université"],
        ],
      },
      {
        type: "plan",
        title: "Le plan du sanctuaire",
        context: "À l'entrée, sur un panneau.",
        lines: [
          { jp: "{心字池|しんじいけ}", fr: "L'étang en forme de caractère « cœur »" },
          { jp: "{楼門|ろうもん}", fr: "La porte à étage" },
          { jp: "{御本殿|ごほんでん}", fr: "Le bâtiment principal" },
          { jp: "{飛梅|とびうめ}", fr: "Le prunier volant" },
          { jp: "{絵馬堂|えまどう}", fr: "Le pavillon des ema" },
        ],
        words: [
          ["{御本殿|ごほんでん}", "bâtiment principal"],
          ["{絵馬|えま}", "plaquette de vœux"],
          ["{楼門|ろうもん}", "porte à étage"],
        ],
      },
      {
        type: "menu",
        title: "La boutique de gâteaux",
        context: "Dans l'allée qui mène au sanctuaire.",
        lines: [
          { jp: "{梅ヶ枝餅|うめがえもち}", fr: "Gâteau de riz grillé fourré de pâte de haricots rouges", price: "150円" },
          { jp: "{梅ヶ枝餅|うめがえもち} 5{個|こ}いり", fr: "Boîte de cinq gâteaux", price: "750円" },
          { jp: "お{茶|ちゃ}", fr: "Thé", price: "200円" },
          { jp: "{抹茶|まっちゃ}", fr: "Thé matcha", price: "500円" },
        ],
        words: [
          ["{梅ヶ枝餅|うめがえもち}", "gâteau de riz de Dazaifu"],
          ["お{茶|ちゃ}", "thé"],
          ["{焼|や}きたて", "tout juste grillé"],
        ],
      },
      {
        type: "dialogue",
        title: "À la boutique",
        context: "Vous et la vendeuse.",
        lines: [
          { jp: "{梅ヶ枝餅|うめがえもち}を ふたつ ください。", fr: "Deux umegaemochi, s'il vous plaît.", note: "Vous" },
          { jp: "はい、{焼|や}きたてです。", fr: "Voilà, tout juste grillés.", note: "Vendeuse" },
          { jp: "ふたつで 300{円|えん}です。", fr: "Deux, cela fait 300 yens.", note: "Vendeuse" },
          { jp: "あついので きを つけて ください。", fr: "Attention, c'est chaud.", note: "Vendeuse" },
        ],
        words: [
          ["ふたつ", "deux (objets)"],
          ["あつい", "chaud"],
        ],
      },
    ],
    culture:
      "Les ema sont des plaquettes de bois où l'on écrit un vœu avant de les accrocher au sanctuaire. À l'origine, on offrait un vrai cheval (馬) aux dieux ; plus tard, on a offert un cheval dessiné. À Dazaifu, on voit surtout des vœux de réussite aux examens, avec un nom et une école. Devant le sanctuaire, une statue de bœuf en bronze est polie par les mains des visiteurs : on dit que toucher la tête du bœuf donne de l'intelligence. Selon la légende, le bœuf qui portait le cercueil de Michizane s'est arrêté ici et n'a plus voulu avancer : on y a donc établi sa tombe.",
    story: {
      title: "Sugawara no Michizane, exilé devenu dieu des études",
      when: "901",
      year: 901,
      era: "{平安時代|へいあんじだい}",
      eraFr: "Époque de Heian",
      text:
        "Sugawara no Michizane (845-903) est un lettré et un poète très respecté, devenu ministre auprès de l'empereur. Il a de puissants rivaux, notamment la famille Fujiwara. En 901, accusé à tort, il est écarté de la cour et envoyé en exil à Dazaifu, dans le nord de Kyūshū. Il y vit modestement et y meurt en 903. Après sa mort, des malheurs frappent la capitale ; on y voit sa colère. On l'honore alors comme dieu sous le nom de Tenman Tenjin, pour apaiser son esprit. Avec le temps, la mémoire d'un grand lettré le transforme en dieu protecteur des étudiants. Le sanctuaire de Dazaifu est construit près de sa tombe.",
      lines: [
        { jp: "{菅原道真|すがわらのみちざね}は {学問|がくもん}の {神|かみ}さまです。", fr: "Sugawara no Michizane est le dieu des études." },
        { jp: "みなさん、{合格|ごうかく}を いのります。", fr: "Tout le monde prie pour réussir son examen." },
      ],
    },
    quiz: [
      {
        q: "Que souhaitent les gens qui écrivent {合格|ごうかく}しますように ?",
        options: ["Réussir un examen", "Gagner au loto", "Avoir un bon voyage"],
        answer: 0,
        why: "合格 veut dire « réussir un examen ».",
      },
      {
        q: "Combien coûtent deux {梅ヶ枝餅|うめがえもち} ?",
        options: ["150{円|えん}", "300{円|えん}", "750{円|えん}"],
        answer: 1,
        why: "Un gâteau coûte 150 yens, donc deux font 300 yens.",
      },
      {
        q: "Que veut dire {絵馬堂|えまどう} sur le plan ?",
        options: ["Le pavillon des ema", "L'étang", "La porte à étage"],
        answer: 0,
        why: "絵馬 signifie plaquette de vœux, et 堂 un pavillon.",
      },
    ],
  },
  {
    id: "yoshinogari",
    name: { jp: "{吉野ヶ里歴史公園|よしのがりれきしこうえん}", fr: "Parc historique de Yoshinogari" },
    region: "kyushu",
    pref: "{佐賀県|さがけん}",
    city: { jp: "{吉野ヶ里町|よしのがりちょう}", fr: "Yoshinogari" },
    lat: 33.3252,
    lng: 130.3866,
    kind: "histoire",
    level: 2,
    tagline: "Un village fortifié vieux de plus de deux mille ans.",
    intro:
      "Dans la préfecture de Saga, des fouilles ont mis au jour un immense village de l'époque Yayoi, entouré de fossés. Aujourd'hui, le parc en reconstitue une partie : tours de guet, maisons semi-enterrées, greniers sur pilotis et grande salle des cérémonies. Des panneaux expliquent chaque bâtiment, souvent avec des dessins. On marche entre des toits de chaume et des palissades, comme dans un village d'il y a deux mille ans. Des chemins permettent aussi de voir des tombes en grandes jarres de terre cuite.",
    photos: [
      { file: "yoshinogari-1.jpg", alt: "Vue d'ensemble du site de Yoshinogari, avec ses bâtiments reconstitués", credit: "Saigen Jiro", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Yoshinogari-iseki_zenkei.JPG" },
      { file: "yoshinogari-2.jpg", alt: "Une tour de guet reconstituée au parc de Yoshinogari, au toit de chaume", credit: "小池 隆", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:%E5%90%89%E9%87%8E%E3%83%B6%E9%87%8C%E9%81%BA%E8%B7%A1%E5%BE%A9%E5%85%83%E7%89%A9%E8%A6%8B%E6%AB%93.JPG" },
    ],
    readings: [
      {
        type: "plan",
        title: "Les panneaux des bâtiments",
        context: "À côté de chaque construction reconstituée.",
        lines: [
          { jp: "{物見櫓|ものみやぐら}", fr: "La tour de guet" },
          { jp: "{高床倉庫|たかゆかそうこ}", fr: "Le grenier sur pilotis" },
          { jp: "{竪穴住居|たてあなじゅうきょ}", fr: "La maison semi-enterrée" },
          { jp: "{環濠|かんごう}", fr: "Le fossé qui entoure le village" },
          { jp: "{甕棺墓|かめかんぼ}", fr: "La tombe en grande jarre" },
        ],
        words: [
          ["{物見櫓|ものみやぐら}", "tour de guet"],
          ["{高床倉庫|たかゆかそうこ}", "grenier sur pilotis"],
          ["{環濠|かんごう}", "fossé entourant un village"],
        ],
      },
      {
        type: "panneau",
        title: "Les informations pour les visiteurs",
        context: "À l'entrée du parc. Les prix sont indicatifs.",
        lines: [
          { jp: "{入園料|にゅうえんりょう}", fr: "Droit d'entrée" },
          { jp: "{大人|おとな} 460{円|えん}", fr: "Adulte : 460 yens" },
          { jp: "{中学生|ちゅうがくせい}{以下|いか}は {無料|むりょう}です。", fr: "Gratuit jusqu'au collège." },
          { jp: "{開園時間|かいえんじかん} 9:00〜17:00", fr: "Ouvert de 9 h à 17 h", note: "Les horaires varient selon la saison" },
        ],
        words: [
          ["{大人|おとな}", "adulte"],
          ["{無料|むりょう}", "gratuit"],
          ["{入園料|にゅうえんりょう}", "droit d'entrée"],
        ],
      },
      {
        type: "panneau",
        title: "Une explication du village",
        context: "Devant la tour de guet.",
        lines: [
          { jp: "ここは {弥生時代|やよいじだい}の むらです。", fr: "C'est un village de l'époque Yayoi." },
          { jp: "{人|ひと}びとは {米|こめ}を つくっていました。", fr: "Les gens cultivaient le riz." },
          { jp: "まわりに ほりが ありました。", fr: "Il y avait des fossés tout autour." },
          { jp: "てきを {見|み}る ために、たかい {塔|とう}が ありました。", fr: "Pour surveiller l'ennemi, il y avait une haute tour." },
        ],
        words: [
          ["{米|こめ}", "riz"],
          ["{弥生時代|やよいじだい}", "époque Yayoi"],
        ],
      },
    ],
    culture:
      "Le nom « Yayoi » vient d'un quartier de Tokyo où l'on a découvert en 1884 une poterie différente de celles de la période précédente. Les archéologues l'ont donc nommée d'après le lieu de la découverte. Aujourd'hui, Yayoi est aussi un prénom féminin, et le mot désigne le troisième mois du calendrier traditionnel, mars, quand tout pousse. À Yoshinogari, la riziculture irriguée est le cœur de la vie : on conserve le riz dans des greniers surélevés, loin de l'humidité et des rongeurs.",
    story: {
      title: "L'époque Yayoi : le riz et les premiers villages fortifiés",
      when: "vers 300 av. J.-C. – 250",
      year: -300,
      era: "{弥生時代|やよいじだい}",
      eraFr: "Époque Yayoi",
      text:
        "Vers 300 av. J.-C., la culture du riz inondé arrive du continent dans le nord de Kyūshū, puis se répand dans l'archipel. C'est le début de l'époque Yayoi. Les chasseurs-cueilleurs de la période précédente deviennent peu à peu des paysans. Les récoltes se stockent, la richesse s'accumule, et les villages se disputent les terres et l'eau. Pour se protéger, on creuse des fossés et on dresse des palissades et des tours de guet. Yoshinogari en est le grand exemple : un village entouré de fossés qui a grandi pendant plusieurs siècles. On y a aussi retrouvé des tombes en grandes jarres et des objets de bronze. Les chefs y gagnent un pouvoir croissant.",
      lines: [
        { jp: "{弥生時代|やよいじだい}に {米|こめ}づくりが ひろがりました。", fr: "À l'époque Yayoi, la culture du riz s'est répandue." },
        { jp: "むらを まもる ために、ほりを ほりました。", fr: "Pour protéger le village, on a creusé des fossés." },
      ],
    },
    quiz: [
      {
        q: "Que veut dire {物見櫓|ものみやぐら} ?",
        options: ["Tour de guet", "Grenier", "Tombe"],
        answer: 0,
        why: "物見櫓 est la tour du haut de laquelle on surveille les alentours.",
      },
      {
        q: "Combien paie un adulte pour entrer ?",
        options: ["Rien", "460{円|えん}", "1,000{円|えん}"],
        answer: 1,
        why: "Le panneau indique 大人 460円.",
      },
      {
        q: "Que faisaient les habitants selon le panneau ?",
        options: ["Ils cultivaient le riz", "Ils péchaient des baleines", "Ils construisaient des bateaux"],
        answer: 0,
        why: "Le panneau dit 米を つくっていました.",
      },
    ],
  },
  {
    id: "nagasaki-dejima",
    name: { jp: "{出島|でじま}", fr: "Dejima" },
    region: "kyushu",
    pref: "{長崎県|ながさきけん}",
    city: { jp: "{長崎|ながさき}", fr: "Nagasaki" },
    lat: 32.7437,
    lng: 129.8725,
    kind: "histoire",
    level: 2,
    tagline: "Une petite île artificielle, seule porte vers l'Occident.",
    intro:
      "Au cœur de Nagasaki, Dejima est un ancien îlot artificiel en forme d'éventail. Pendant plus de deux siècles, tandis que le Japon se tenait presque fermé au monde, quelques marchands hollandais y ont habité et commercé. Aujourd'hui, des maisons, des entrepôts et la résidence du chef de comptoir ont été reconstruits et se visitent, avec des panneaux. Dans le quartier, on mange du champon, une soupe de nouilles née à Nagasaki, et du castella, un gâteau venu du Portugal.",
    photos: [
      { file: "nagasaki-dejima-vue.jpg", alt: "Une rue reconstituée de Dejima à Nagasaki, bordée d'anciens entrepôts et de maisons à façades vertes, avec des hortensias roses sous la pluie.", credit: "Smiley.toerist", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Dutch_trading_post,_Nagasaki_2024.jpg" },
      { file: "nagasaki-dejima-1.jpg", alt: "Le mur de pierre de Dejima le long du canal, avec les bâtiments anciens derrière", credit: "Jakub Hałun", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:View_of_the_Former_Dutch_Trading_Post_on_Dejima_from_Tamae_Bridge,_Nagasaki,_20240815_1501_3720.jpg" },
      { file: "nagasaki-dejima-2.jpg", alt: "Dejima et un tramway de Nagasaki dans la rue", credit: "Houjyou-Minori", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Dejima_and_trams_of_Nagasaki.jpg" },
    ],
    readings: [
      {
        type: "billet",
        title: "Le billet d'entrée",
        context: "Au guichet de l'entrée. Les prix sont indicatifs.",
        lines: [
          { jp: "{出島|でじま}", fr: "Dejima" },
          { jp: "{入場券|にゅうじょうけん}", fr: "Billet d'entrée" },
          { jp: "{大人|おとな} 520{円|えん}", fr: "Adulte : 520 yens" },
          { jp: "ようこそ {出島|でじま}へ", fr: "Bienvenue à Dejima" },
        ],
        words: [
          ["{入場券|にゅうじょうけん}", "billet d'entrée"],
          ["{大人|おとな}", "adulte"],
        ],
      },
      {
        type: "plan",
        title: "Les bâtiments reconstitués",
        context: "Sur le plan des lieux.",
        lines: [
          { jp: "カピタン{部屋|べや}", fr: "La résidence du chef de comptoir (le « capitaine »)" },
          { jp: "{蘭学|らんがく}", fr: "Les études hollandaises" },
          { jp: "{出島|でじま}{表門|おもてもん}", fr: "La porte d'entrée de Dejima" },
          { jp: "{倉庫|そうこ}", fr: "Entrepôt" },
        ],
        words: [
          ["{蘭学|らんがく}", "études hollandaises"],
          ["{倉庫|そうこ}", "entrepôt"],
          ["{表門|おもてもん}", "porte principale"],
        ],
      },
      {
        type: "menu",
        title: "Le menu d'un café de Nagasaki",
        context: "À deux pas de Dejima.",
        lines: [
          { jp: "ちゃんぽん", fr: "Soupe de nouilles aux fruits de mer et légumes", price: "1,000円" },
          { jp: "{皿|さら}うどん", fr: "Nouilles croustillantes sautées, sauce épaisse", price: "1,000円" },
          { jp: "トルコライス", fr: "Riz, spaghetti et escalope sur la même assiette", price: "1,100円" },
          { jp: "{角煮|かくに}まんじゅう", fr: "Brioche à la poitrine de porc braisée", price: "500円" },
          { jp: "カステラ", fr: "Un morceau de gâteau castella", price: "450円" },
        ],
        words: [
          ["ちゃんぽん", "soupe de nouilles de Nagasaki"],
          ["カステラ", "castella, gâteau éponge"],
          ["{皿|さら}うどん", "nouilles sautées sur assiette"],
        ],
      },
    ],
    culture:
      "Le castella est arrivé avec les Portugais au XVIe siècle, et son nom viendrait de « Castilla », la Castille. À Nagasaki, on le fait toujours avec des œufs, du sucre, de la farine et du sirop de céréales ; les boîtes se vendent partout en ville. Un autre plat typique, le champon, est né vers 1900 dans un restaurant qui voulait nourrir les étudiants chinois pour un prix modéré. Ces deux mets rappellent que Nagasaki a toujours été une ville ouverte, même au temps du sakoku.",
    story: {
      title: "Le pays fermé et la petite porte de Dejima",
      when: "1641–années 1850",
      year: 1641,
      era: "{江戸時代|えどじだい}",
      eraFr: "Époque d'Edo",
      text:
        "Dans les années 1630, le shogunat Tokugawa limite fortement les contacts avec l'étranger : c'est le « pays fermé », sakoku. Il craint l'influence du christianisme. Dejima est construite en 1636 pour les marchands portugais, qui sont expulsés en 1639. En 1641, le comptoir hollandais de Hirado est transféré à Dejima. Pendant plus de deux siècles, les Hollandais seront les seuls Européens autorisés à commercer avec le Japon. Ils ne sortent presque jamais de leur îlot. Par eux, des livres, des instruments et des idées arrivent : les savants japonais étudient la médecine, l'astronomie et la botanique européennes, ce qu'on appelle les « études hollandaises », rangaku. Le pays rouvre ses ports dans les années 1850.",
      lines: [
        { jp: "{鎖国|さこく}の {間|あいだ}も、{出島|でじま}で オランダと{貿易|ぼうえき}を しました。", fr: "Même pendant le pays fermé, on commerçait avec les Hollandais à Dejima." },
        { jp: "{蘭学|らんがく}は ヨーロッパの がくもんです。", fr: "Les études hollandaises, c'est le savoir européen." },
      ],
    },
    quiz: [
      {
        q: "Combien coûte le {入場券|にゅうじょうけん} adulte ?",
        options: ["320{円|えん}", "520{円|えん}", "1,000{円|えん}"],
        answer: 1,
        why: "Le billet indique 大人 520円.",
      },
      {
        q: "Que veut dire カステラ sur le menu ?",
        options: ["Un gâteau", "Une soupe", "Une boisson"],
        answer: 0,
        why: "Le カステラ est un gâteau éponge venu du Portugal.",
      },
      {
        q: "Combien coûte le ちゃんぽん ?",
        options: ["1,000{円|えん}", "450{円|えん}", "1,100{円|えん}"],
        answer: 0,
        why: "Le ちゃんぽん est à 1,000 yens, le トルコライス à 1,100 yens.",
      },
    ],
  },
];
