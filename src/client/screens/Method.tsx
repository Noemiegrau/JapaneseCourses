/* Method.tsx — « La méthode » : où l'on en sera au jour 90, l'heure type, pourquoi ça marche, ressources, la suite. */
import { totals } from "../../shared/core.ts";
import type { Step } from "../../shared/state.ts";
import { STEP, useTitle } from "../util.ts";
import { Icon } from "../ui/Icon.tsx";
import { Jp } from "../ui/Jp.tsx";
import { useBack } from "../ui/Flow.tsx";
import { asset } from "../env.ts";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Hr({ id, children }: { id: Step; children: string }) {
  const s = STEP[id];
  return (
    <div className={"m-" + id}>
      <span className="bd"><Icon name={s.ico} /></span>
      <div><b>{id === "eco" ? "Écoute ou lecture" : s.t}<small>{s.min} min · {s.m.toLowerCase()}</small></b><span>{children}</span></div>
    </div>
  );
}

export function Method() {
  const back = useBack();
  useTitle("La méthode");
  const T = totals;
  return (
    <div className="guide enter">
      <a className="back" href={asset("nous")} onClick={e => { e.preventDefault(); back("/nous"); }}><Icon name="left" />Nous deux</a>
      <div className="pagehd" style={{ marginTop: 6 }}><h1>La méthode</h1></div>

      <h2>Où vous en serez au jour 90</h2>
      <p>Environ 90 heures de travail actif, à deux. Avec ce programme, vous aurez vu :</p>
      <div className="big3">
        <div><b>92</b>kana (hiragana et katakana)</div>
        <div><b>{T.kj}</b>kanji</div>
        <div><b>{T.voc}</b>mots et expressions</div>
        <div><b>~80 %</b>de la grammaire du N5</div>
      </div>
      <p>Concrètement : lire et écrire les kana sans hésiter, vous présenter, parler de votre journée, de vos goûts et de vos projets, faire des courses, commander au restaurant, demander votre chemin, expliquer un symptôme, et tenir une conversation simple entre vous en japonais neutre. Vous comprendrez des dialogues lents pour débutants, pas encore la télé japonaise.</p>
      <p><strong>Ce qui ne sera pas encore là, soyons honnêtes :</strong> le N5 complet. Les estimations varient beaucoup selon les sources : de 150 à 250 heures selon certaines écoles, et 250 à 450 heures pour les apprenants sans connaissance des kanji d'après les données du JLPT (2010-2015). 90 heures, c'est donc un tiers à la moitié du chemin, avec des bases solides.</p>

      <h2>Votre heure, 7 jours sur 7</h2>
      <p>Cinq étapes, toujours dans le même ordre, chacune avec sa couleur. Depuis l'accueil, touchez l'étape : elle s'ouvre, et vous enchaîne sur la suivante.</p>
      <div className="hr">
        <Hr id="rev">Chacun son tour sur le même appareil, ou chacun sur le sien. Répondez de tête, à voix haute, avant de retourner la carte.</Hr>
        <Hr id="lec">Le « prof du jour » (vous alternez) lit la leçon et l'explique à l'autre sans regarder l'écran. L'autre pose des questions. Puis lecture à voix haute des mots du jour.</Hr>
        <Hr id="quiz">Les dix mêmes questions pour chacun, sur la leçon du jour : écouter, choisir, associer, remettre dans l'ordre, écrire. Comparez vos scores.</Hr>
        <Hr id="duo">5 min d'échauffement : refaire plus vite une activité de la semaine passée. Puis jeu, jeu de rôle ou dictée. Parler, se tromper, se corriger : c'est le cœur du programme.</Hr>
        <Hr id="eco">Podcast NHK ou shadowing (répéter en même temps que l'audio, une demi-seconde derrière). À partir du jour 22, un jour sur quatre : un petit livre facile et gratuit.</Hr>
      </div>
      <p className="sm">Un jour raté ? Pas de panique : la carte avance à votre rythme, pas au calendrier. Reprenez où vous en étiez, et faites toujours au moins les 10 min de révisions.</p>

      <h2>Pourquoi ça marche</h2>
      <ul>
        <li><strong>Répétition espacée.</strong> Revoir juste avant d'oublier, à intervalles croissants, est l'une des techniques les mieux validées (méta-analyse de Cepeda et al., 2006 ; Dunlosky et al., 2013, qui la classent « haute utilité »). C'est l'étape Révisions : 1, 2, 4, 7, 15 puis 30 jours.</li>
        <li><strong>Se tester plutôt que relire.</strong> L'effet test (Roediger et Karpicke, 2006) : chercher la réponse dans sa tête fixe bien mieux que relire. D'où les cartes, le quiz, les dictées.</li>
        <li><strong>Enseigner à l'autre.</strong> Préparer une explication et la donner fait mieux retenir que réviser seul (Fiorella et Mayer, 2013-2014). D'où le prof du jour.</li>
        <li><strong>Parler pour de vrai.</strong> Les hypothèses de l'interaction (Long) et de la production (Swain) : c'est en devant se faire comprendre qu'on repère ce qui manque. Vous avez un partenaire de conversation à domicile, c'est un luxe.</li>
        <li><strong>Images mentales.</strong> Associer une image à un signe (méthode des mots-clés, Atkinson et Raugh, 1975) accélère l'apprentissage des kana et des kanji. Inventez vos histoires à deux, plus elles sont absurdes, mieux ça marche.</li>
        <li><strong>Peu mais tous les jours.</strong> Une heure quotidienne vaut mieux que 7 heures le dimanche, et le sommeil consolide ce qui a été vu dans la journée (Diekelmann et Born, 2010).</li>
        <li><strong>Shadowing.</strong> Répéter en simultané améliore l'écoute et la prononciation chez les apprenants (Hamada, 2016).</li>
        <li><strong>Les quatre piliers.</strong> Pour Paul Nation (2007), un bon programme partage le temps entre comprendre (écouter, lire), produire (parler, écrire), étudier la langue et gagner en fluidité. D'où la lecture facile, et l'échauffement où l'on refait du connu de plus en plus vite (technique 4/3/2, Nation, 1989).</li>
        <li><strong>Des mots en contexte.</strong> Chaque carte de vocabulaire montre une phrase d'exemple au verso : on retient mieux un mot avec son usage (ses particules, ses verbes) que seul.</li>
        <li><strong>Écrire de mémoire.</strong> Pour les kana et les kanji : regarder, cacher le modèle, écrire, vérifier. C'est l'effet test appliqué à l'écriture, bien plus efficace que recopier.</li>
      </ul>

      <h2>Les règles du duo</h2>
      <ol>
        <li>Les formules du jour 7 (<Jp text="おはよう" />, <Jp text="いただきます" />, <Jp text="ただいま" />…) remplacent le français à la maison dès la première semaine.</li>
        <li>Mettez des post-it en japonais sur les objets du duplex au fil des leçons (<Jp text="つくえ" />, <Jp text="まど" />, <Jp text="れいぞうこ" />…).</li>
        <li>Le dimanche (jour bilan), une partie se fait sans un mot de français.</li>
        <li>Pas de moquerie, mais correction obligatoire : on reprend la phrase juste, une fois, et on continue.</li>
        <li>Touchez n'importe quel mot japonais surligné pour l'entendre.</li>
      </ol>

      <h2>Ressources (toutes gratuites)</h2>
      <ul>
        <li><strong>Le japonais en douceur</strong> (NHK World), 48 leçons audio de 10 min, expliquées en français : le fil de votre étape Écoute. Dans votre appli de podcasts ou sur <a href="https://www.deezer.com/fr/show/602952" {...ext}>Deezer</a>.</li>
        <li><strong>Guide des hiragana de Tofugu</strong>, avec une image mnémotechnique par signe : <a href="https://www.tofugu.com/japanese/learn-hiragana/" {...ext}>tofugu.com</a> (même guide pour les katakana).</li>
        <li><strong>Jisho</strong>, dictionnaire avec l'ordre des traits des kanji : <a href="https://jisho.org" {...ext}>jisho.org</a>.</li>
        <li><strong>Nihongo con Teppei for beginners</strong> (podcast) et <strong>Comprehensible Japanese</strong> (YouTube) : du japonais simple, pour l'oreille.</li>
        <li><strong>Livres gradués Tadoku</strong>, gratuits, dès le niveau 0 : <a href="https://tadoku.org/japanese/en/free-books-en/" {...ext}>tadoku.org</a>.</li>
        <li><strong>Exemples officiels du JLPT</strong> : <a href="https://www.jlpt.jp/e/" {...ext}>jlpt.jp</a>, rubrique « Sample Questions ».</li>
        <li><strong>Irodori</strong> (Fondation du Japon), méthode pensée pour vivre et travailler au Japon, ressources en français : <a href="https://www.mcjp.fr/fr/irodori" {...ext}>mcjp.fr/irodori</a>. Idéal pour la suite.</li>
      </ul>

      <h2>Après les 90 jours</h2>
      <p>Le JLPT a lieu en France deux fois par an, d'habitude le premier dimanche de juillet et de décembre. Pour la session de juillet 2027, les inscriptions ouvrent début mars (calendrier de l'<a href="https://inalco.fr/inscription-au-jlpt-japanese-language-proficiency-test" {...ext}>Inalco</a>, à vérifier pour votre centre). Les frais étaient de 80 € pour le N5 en 2025.</p>
      <div className="tbl">
        <table>
          <thead><tr><th>Objectif</th><th>Rythme après le jour 90</th><th>Heures cumulées</th><th>Verdict</th></tr></thead>
          <tbody>
            <tr><td>N5 juillet 2027</td><td>1 h 30 par jour</td><td>~270 h</td><td>Faisable, serré</td></tr>
            <tr><td>N5 décembre 2027</td><td>1 h par jour</td><td>~360 h</td><td>Confortable</td></tr>
            <tr><td>N4 2028</td><td>1 h par jour</td><td>~700 h</td><td>Réaliste avant un départ</td></tr>
          </tbody>
        </table>
      </div>
      <p>Pour la suite : passez à Irodori niveau Elementary (A2), gardez les révisions quotidiennes, et ajoutez un échange avec un locuteur natif une fois par semaine (tandem ou professeur en ligne).</p>
    </div>
  );
}
