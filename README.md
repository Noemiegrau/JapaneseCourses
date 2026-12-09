# 日本語 90 jours

Programme de japonais à deux : une heure par jour pendant 90 jours, et une carte du Japon pour voyager en lisant.
Tout tourne sur votre Mac, sans hébergement : le Mac sert le site aux iPhone du même Wi-Fi et garde la
progression dans une base de données.

## Démarrer

1. Double-cliquez sur **`Lancer.command`**.
   Une fenêtre Terminal s'ouvre et le site s'affiche dans le navigateur (`http://localhost:8090`).
2. La première fois, donnez vos deux prénoms et dites qui tient l'appareil.
3. Pour arrêter : fermez la fenêtre Terminal (ou `Ctrl + C`).

Il faut **Node.js 24 ou plus** (<https://nodejs.org>, bouton « LTS »). Le tout premier lancement installe les
bibliothèques et prépare l'interface : il demande une connexion Internet et prend une minute. Ensuite, plus besoin
d'Internet, sauf pour le fond de carte détaillé de la section Voyage.

Au premier lancement, macOS peut demander « Autoriser node à accepter les connexions entrantes ? » :
répondez **Autoriser**, sinon l'iPhone ne pourra pas se connecter.

## Chaque jour

L'écran **Aujourd'hui** affiche le programme du jour : cinq étapes, une couleur par méthode.
Touchez l'étape en couleur, faites-la, puis « Suivant » vous amène à la suivante.

| Étape | Méthode | Durée | Qui |
|---|---|---|---|
| Révisions (violet) | Mémoire : cartes espacées | 10 min | chacun son tour |
| Leçon (bleu) | Comprendre : le prof du jour explique | 15 min | à deux |
| Quiz (ambre) | Se tester | 5 min | chacun son tour |
| À deux (rose) | Parler : dialogues, jeux de rôle | 20 min | à deux |
| Écoute (vert) | Écouter, répéter, lire | 10 min | à deux |

Quand les cinq étapes sont faites, posez le **tampon 済** : il ouvre le jour suivant et met les cartes
du jour dans les révisions du lendemain. Le jour change à 4 h du matin.

## Revenir en arrière

Chaque validation (étape, réponse à une carte, score, tampon, visite d'un lieu…) est enregistrée dans un journal.

- Juste après une validation, un bandeau propose **Annuler**.
- **Nous → Historique** montre tout ce qui a été fait, par qui et quand. Chaque ligne peut être annulée, puis
  rétablie. Si quelque chose a changé depuis au même endroit, l'appli le dit et ne casse rien.
- Une remise à zéro ou un import peuvent aussi être annulés.

## Voyage

L'onglet **Voyage** ouvre une carte du Japon : 78 lieux réels, du nord de Hokkaidō aux îles d'Okinawa.

- **Carte** : zoomez, changez de région, touchez une épingle. Chaque lieu a ses photos, sa présentation et des
  **textes japonais à lire** comme sur place : panneaux, menus avec les prix, billets, annonces de gare, plaquettes
  de vœux, papiers de prédiction, petits dialogues. La traduction est cachée : touchez pour la voir. Touchez un
  texte japonais pour l'entendre. Les furigana (lecture au-dessus des kanji) se masquent d'un bouton.
- **Mini-quiz** : trois questions par lieu. Réussi, le lieu reçoit son tampon et entre dans votre passeport.
- **Voyages** : dix itinéraires à suivre étape par étape (Tokyo en une journée, la route du Tōkaidō, les anciennes
  capitales, les samouraïs, le voyage gourmand…).
- **Frise** : les récits des lieux rangés dans l'ordre de l'histoire du Japon, de l'époque Jōmon à aujourd'hui.
- **Passeport** : vos tampons, chacun le sien.
- **Escale du jour** : un lieu proposé chaque jour, aussi affiché en bas de l'écran « Aujourd'hui ».

Le fond de carte détaillé (rues, noms en japonais) vient de l'Institut géographique du Japon et demande Internet.
Sans Internet, la carte des préfectures, les épingles, les fiches et les photos fonctionnent quand même.

Les photos viennent de Wikimedia Commons, sous licence libre. L'auteur et la licence sont affichés sous chaque
photo et réunis dans `photos/CREDITS.md`. Les prix et horaires des fiches sont donnés à titre d'exemple de lecture :
vérifiez-les avant un vrai voyage.

## À deux

**Sur le même appareil** : la pastille en haut à droite d'« Aujourd'hui » change de personne.
Les révisions et le quiz sont personnels ; l'appli propose de passer l'appareil à la fin de chacun.

**Sur deux appareils** (Mac + iPhone, ou deux iPhone) :

1. Le Mac doit être allumé, avec `Lancer.command` en marche, et tout le monde sur le **même Wi-Fi**.
2. Sur le Mac, onglet **Nous** → **Appareils** : visez le QR code avec l'appareil photo de l'iPhone
   (ou tapez l'adresse affichée dans Safari).
3. Sur l'iPhone, choisissez « C'est moi » sur votre prénom.
4. Dans Safari : Partager → **Sur l'écran d'accueil**. L'appli s'ouvre ensuite en plein écran, comme une vraie.

Tout se synchronise en une seconde : étapes, scores, tampons, cartes, lieux visités.
Le point vert sur la pastille signifie « synchronisé avec le Mac ».

À savoir :

- Si le Mac est éteint, l'iPhone ne peut pas **ouvrir** la page. Une page déjà ouverte continue de
  fonctionner et renvoie tout au Mac dès qu'il revient.
- L'adresse en `.local` suit le nom du Mac (Réglages Système → Général → Partage → Nom d'hôte local).
  Si elle change, refaites l'étape 2 et le raccourci de l'écran d'accueil. L'adresse en chiffres peut
  aussi changer quand la box redémarre.

## Démonstration en ligne

Une version de démonstration, sans serveur, peut être publiée sur GitHub Pages pour voir l'appli de n'importe où :
<https://noemiegrau.github.io/JapaneseCourses/>

Dans cette version, la progression et l'historique restent dans le navigateur de chaque appareil : rien n'est
partagé entre vous deux, et rien ne rejoint la base du Mac. Pour le vrai programme à deux, utilisez `Lancer.command`
à la maison.

Pour la mettre à jour après une modification :

    npm run build:pages -- --envoyer     # compile dans dist-pages/ et envoie sur la branche gh-pages

## Vos données

- La progression est dans la base **`donnees/japonais.db`** (SQLite). Une copie est faite chaque jour
  (14 gardées) et avant chaque remise à zéro ou import (5 gardées), dans `donnees/sauvegardes/`.
  Ce dossier n'est pas versionné par git.
- **Nous → Exporter une sauvegarde** crée un fichier à garder ; **Importer** le relit. Les sauvegardes des
  anciennes versions sont acceptées.
- Les réglages propres à un appareil (qui le tient, thème, vitesse du son, lettres latines) restent dans son
  navigateur.

## La lecture en lettres latines

Sous le japonais s'affiche sa transcription en lettres latines (« ねこが すきです。 » → *neko ga suki desu.*) :
dans les leçons, le vocabulaire, les cartes, le quiz, l'écoute, le tirage au sort et la section Voyage.
Elle n'apparaît pas là où la lecture est justement ce qu'il faut trouver : cartes et questions de kana, écriture
de mémoire. Les voyelles longues portent un trait (ō, ū) ; les particules は, へ, を s'écrivent comme elles se
disent (wa, e, o).

- Pour la masquer partout : **Nous → Lettres latines sous le japonais → Non**.
- Dans une fiche de la section Voyage, elle suit le bouton des furigana (振り仮名).
- La transcription est calculée (`src/shared/romaji.ts`), pas saisie à la main. Pour les longs noms composés de
  la section Voyage, la coupure des mots vient de `src/shared/places/coupes.ts`, préparé par
  `node outils/couper-mots.mjs` (propose les coupures) puis relu ; `--ecrire` l'enregistre.

## Le son

Chaque mot, kana et phrase a son fichier dans `audio/`, enregistré avec la voix japonaise du Mac (Kyoko).
Les sons sont entourés de silence et mis au même volume. Un kana seul garde sa durée naturelle (« a », pas « aa »).
Pour les textes de la section Voyage, la voix reçoit la lecture en kana partout où elle lirait un kanji autrement
que la fiche.

Pour refaire les sons après avoir modifié le contenu :

    npm run audio                    # seulement ce qui manque
    npm run audio -- --force         # tout refaire
    npm run audio -- --sons-isoles   # seulement les kana seuls (あ, か, きゃ…)

Un son refait remplace l'ancien sur les téléphones sans rien faire : l'adresse de chaque son porte une révision
qui change avec les fichiers.

Pour une voix plus naturelle : Réglages Système → Accessibilité → Contenu énoncé → Voix du système →
Gérer les voix → Japonais → téléchargez « Kyoko (Premium) », puis :

    npm run audio -- --force --voix "Kyoko (Premium)"

Nécessite macOS.

## Pour modifier le projet

    npm install          # une fois
    npm run dev          # serveur + interface avec rechargement à chaud (http://localhost:5173)
    npm run verifier     # types (TypeScript) et style (ESLint)
    npm test             # tests de la logique et du serveur
    npm run test:e2e     # parcours complets dans de vrais navigateurs (Chromium et WebKit)
    npm run build        # prépare l'interface servie par Lancer.command
    npm run build:pages  # prépare la démonstration sans serveur (dist-pages/)

| Dossier ou fichier | Rôle |
|---|---|
| `Lancer.command` | Démarre tout d'un double-clic |
| `src/shared/` | La logique commune au serveur et à l'interface : contenu des 90 jours (`data.ts`), jours, cartes et quiz (`core.ts`), progression (`state.ts`), actions et annulation (`actions.ts`) |
| `src/shared/romaji.ts` | La transcription du japonais en lettres latines |
| `src/shared/places/` | Les lieux de la section Voyage (un fichier par zone), les itinéraires, les furigana |
| `src/server/` | Le serveur (Express) et la base de données (SQLite) avec son journal |
| `src/client/` | L'interface (React) : `screens/` les écrans, `ui/` les composants, `map/` la section Voyage |
| `audio/`, `photos/` | Les sons et les photos |
| `outils/` | Fabrication des sons, recherche de photos, contrôles du contenu |
| `tests/` | Tests unitaires (`unit/`) et de bout en bout (`e2e/`) |
| `reports/` | Étude sur les méthodes d'apprentissage du japonais |

Comment ça marche : le serveur fait foi. Chaque geste est une « action » appliquée tout de suite à l'écran, gardée
en file d'attente dans le navigateur, puis envoyée au Mac, qui l'écrit dans la base avec de quoi la défaire.
Un flux d'événements prévient les autres appareils.

Ajouter ou corriger un lieu :

    node outils/photo.mjs belles "Itsukushima"        # photos primées de Wikimedia Commons
    node outils/photo.mjs chercher "厳島神社 鳥居"       # recherche normale
    node outils/photo.mjs prendre "File:Titre.jpg" miyajima-itsukushima-3
    node outils/verifier-lieux.mjs                     # structure des fiches, coordonnées, annotations
    node outils/verifier-lectures.mjs                  # lectures (furigana) comparées à l'analyseur de macOS
    node outils/verifier-credits.mjs                   # auteurs et licences comparés à Wikimedia Commons

Options du serveur : `--port 8090`, `--sans-navigateur`, `--donnees <dossier>`.
