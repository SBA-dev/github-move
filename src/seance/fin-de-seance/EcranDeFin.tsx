import { type ReactNode, type Ref, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Confettis } from "../../celebration/index.ts";
import { mouvementsReduits } from "../../transitions/index.ts";
import { type Defi, type GrandDefi, leconSuivanteEnFinDeSeance, type Seance } from "@domain/apprentissage";
import { pageDeLaLecon } from "@domain/catalogue";
import {
  annonceDeLObjetRecu,
  calculsReussis,
  type CelebrationDeLaFin,
  celebrationDeLaFin,
  type MeilleuresEtoilesDuProfil,
  titreDeLAnnonce,
  titreDeLAnnonceDuBadge,
  tenueDeLaCelebrationDeLUnivers,
  titreDeLaMatiereReussie,
  type Univers,
} from "@domain/motivation";
import { AnnonceDuDefiOuvert, useDefiOuvertParLaSeance } from "../../defis/index.ts";
import { AnnonceDeLaQueteAccomplie } from "../../accueil/AnnonceDeLaQueteAccomplie.tsx";
import type { QueteLueAvantLaSeance } from "../../accueil/lire-la-quete-du-jour.ts";
import { useQueteAccomplieParLaSeance } from "../../accueil/useQueteAccomplieParLaSeance.ts";
import { AnnonceDuNouvelEpisode } from "../../histoire/AnnonceDuNouvelEpisode.tsx";
import { useEpisodeOuvertParLaSeance } from "../../histoire/useEpisodeOuvertParLaSeance.ts";
import { BOUTON_RELEVER_LE_DEFI, niveauDuProfil } from "../../parcours/index.ts";
import { hasardDuNavigateur } from "../../hasard-navigateur.ts";
import { cleDeTenueDeLaScene, SceneDeCelebration } from "../../univers/celebrations/index.ts";
import { useTenuePortee } from "../../tenue/index.ts";
import { lireLEtatDuTestDeDepart } from "../../test-de-depart/etat-du-test-de-depart.ts";
import { chargerToutesLesLecons } from "../bibliotheque.ts";
import { DessinDeLObjetDeLaCabane } from "../../medailles/DessinDeLaCabane.tsx";
import { IconeDeMatiere } from "../../medailles/IconeDeMatiere.tsx";
import { AnnonceDeLaTenue } from "./AnnonceDeLaTenue.tsx";
import { type NomDuPictogramme, PictogrammeDeLaFin } from "./PictogrammeDeLaFin.tsx";
import {
  boutonPrincipalDeLaFin,
  type CarteDeRecompense,
  cartesDeLaFin,
  premierTempsDeLaFin,
  type TempsDeLaFin,
  tempsSuivant,
} from "./trois-temps-de-la-fin.ts";
import { EtoilesGagnees } from "./EtoilesGagnees.tsx";
import { lireLesMeilleuresEtoilesDuProfil } from "./meilleures-etoiles-du-profil.ts";
import { annonceDesEtoiles, etoilesSurTrois } from "./texte-des-etoiles.ts";
import type { NouveautesDeFin } from "./nouveautes-de-fin.ts";
import { entreesAvantEtApresLaSeance } from "./entrees-avant-et-apres-la-seance.ts";
import { useBadgeGagneParLaSeance } from "./useBadgeGagneParLaSeance.ts";
import { useObjetRecuParLaSeance } from "./useObjetRecuParLaSeance.ts";
import { useTenueRecueParLaSeance } from "./useTenueRecueParLaSeance.ts";
import { useLeconAcquiseParLaSeance } from "./useLeconAcquiseParLaSeance.ts";
import { useMatiereReussieParLaSeance } from "./useMatiereReussieParLaSeance.ts";
import { useSauvegardeDeLaSeance } from "./useSauvegardeDeLaSeance.ts";

type Suivante = { readonly id: string; readonly titre: string };

/**
 * « Suite » attend que toute la fin soit connue (décision 219.3). Si une lecture du serveur traîne, il apparaît quand
 * même après ce délai : l'enfant n'est jamais retenu sur les étoiles (aucun compte à rebours n'est montré).
 */
const DELAI_DE_SUITE_SI_UNE_LECTURE_TRAINE_MS = 8_000;

/** `suivante` est absente quand la fin de la séance ne propose aucune leçon. */
type LaSuite = { readonly suivante: Suivante | undefined };

type Props = {
  readonly seance: Seance;
  /** L'univers du profil : son personnage guide reçoit les tenues. */
  readonly univers: Univers;
  /** Niveau du profil en cours : la leçon suivante se cherche dans le parcours de ce niveau. */
  readonly niveau: string;
  /** Fait dire au personnage guide ses paroles de fin ; sans étoiles (fluence seule), il a déjà tout dit. */
  readonly onDireLaFin: (etoiles: number | undefined, nouveautes: NouveautesDeFin) => void;
  /** Les meilleures étoiles du profil lues au lancement de la séance, avant que celle-ci ne les change ; `undefined` si elles n'ont pas pu être lues. */
  readonly meilleuresEtoilesAvant: Promise<MeilleuresEtoilesDuProfil | undefined>;
  /** Le nombre de séances terminées lu au lancement de la séance, avant que celle-ci ne s'y ajoute ; `undefined` s'il n'a pas pu être lu. */
  readonly nombreDeSeancesAvant: Promise<number | undefined>;
  /** La quête du jour lue au lancement de la séance, avant que celle-ci ne la change ; `undefined` si elle n'a pas pu être lue. */
  readonly queteAvant: Promise<QueteLueAvantLaSeance | undefined>;
  /** Le prénom de l'enfant, pour la fête de la quête accomplie. */
  readonly prenom: string;
  readonly onRejouer: () => void;
  readonly onLireLEpisode: (numero: number) => void;
  readonly onLeconSuivante: (leconId: string) => void;
  readonly onToutesLesLecons: () => void;
  readonly onReleverLeDefi: (defi: Defi | GrandDefi) => void;
  readonly onAccueil: () => void;
  /** Dit à l'écran de séance si la célébration de l'univers est jouée : son personnage guide se retire alors, la bulle reste. */
  readonly onCelebrationDeLUnivers: (jouee: boolean) => void;
  /** Le personnage guide, sa bulle et « Réécouter » : ils restent sous les temps de la fin (décision 219.8). */
  readonly paroleDuPersonnageGuide: ReactNode;
  /** Sans voix, la félicitation de la dernière bonne réponse attend « Continuer » (#79) : « Suite » attend aussi. */
  readonly enfantAttendu: boolean;
};

type PropsDuBouton = {
  readonly pictogramme: NomDuPictogramme;
  readonly texte: string;
  readonly principal?: boolean;
  readonly secondaire?: boolean;
  readonly onClick: () => void;
  readonly bouton?: Ref<HTMLButtonElement>;
};

/** Un bouton du temps 3 : son pictogramme, puis son nom ; le principal est le seul en couleur pleine et en grand. */
function BoutonDeLaFin({ pictogramme, texte, principal = false, secondaire = false, onClick, bouton }: PropsDuBouton) {
  const classe = principal ? "bouton-de-la-fin principal" : secondaire ? "bouton-de-la-fin secondaire" : "bouton-de-la-fin gros";
  return (
    <button type="button" ref={bouton} className={classe} data-principal={principal || undefined} onClick={onClick}>
      <PictogrammeDeLaFin nom={pictogramme} />
      <span>{texte}</span>
    </button>
  );
}

/** Une carte du temps 2 : cachée tant que ce n'est pas son tour ; son encart (role="status") reste toujours là. */
function CarteDeLaFin({ carte, courante, illustration, children }: {
  readonly carte: CarteDeRecompense;
  readonly courante: CarteDeRecompense | undefined;
  readonly illustration: ReactNode;
  readonly children: ReactNode;
}) {
  const montree = carte === courante;
  return (
    <div className="carte-de-recompense" id={`carte-de-la-fin-${carte}`} data-testid="carte-de-recompense" data-carte={carte} hidden={!montree}>
      {montree && <div className="illustration-de-la-carte">{illustration}</div>}
      {children}
    </div>
  );
}

/** Sans bibliothèque (hors ligne, pas encore en cache), l'écran de fin reste valable : il ne dit rien de la suite. */
function bibliothequeIndisponible(): void {}

/** La suite de la séance : `undefined` tant qu'elle n'est pas connue (ou sans bibliothèque), pour ne proposer ni « Toutes les leçons » ni leçon suivante à tort. */
function useLaSuite(seance: Seance, niveau: string): LaSuite | undefined {
  const [suite, setSuite] = useState<LaSuite | undefined>();
  const { enfant, lecon: leconId } = seance;
  useEffect(() => {
    const niveauDeLEnfant = niveauDuProfil(niveau);
    if (!niveauDeLEnfant) return;
    let annule = false;
    void Promise.all([
      chargerToutesLesLecons(),
      lireLesMeilleuresEtoilesDuProfil(enfant),
      lireLEtatDuTestDeDepart(enfant),
    ]).then(([lecons, meilleuresEtoiles, testDeDepart]) => {
      const entrees = {
        lecons,
        niveau: niveauDeLEnfant,
        meilleuresEtoiles,
        leconsReussiesAuTestDeDepart: testDeDepart.leconsReussies,
      };
      if (annule || lecons.length === 0) return;
      const idSuivante = leconSuivanteEnFinDeSeance(entrees, leconId);
      const prochaine = lecons.find((lecon) => lecon.id === idSuivante);
      setSuite({ suivante: prochaine && { id: prochaine.id, titre: pageDeLaLecon(prochaine).titre } });
    }).catch(bibliothequeIndisponible);
    return () => {
      annule = true;
    };
  }, [enfant, leconId, niveau]);
  return suite;
}

/**
 * La fin de la séance en 3 temps (#219) : les étoiles gagnées en grand (temps 1), une carte de récompense à la fois
 * (temps 2), puis la suite à choisir (temps 3). L'enfant passe d'un temps au suivant par « Suite », jamais une minuterie.
 * Les paroles du personnage guide restent sous les temps.
 */
export function EcranDeFin({ seance, univers, niveau, onDireLaFin, meilleuresEtoilesAvant, nombreDeSeancesAvant, queteAvant, prenom, onRejouer, onLireLEpisode, onLeconSuivante, onToutesLesLecons, onReleverLeDefi, onAccueil, onCelebrationDeLUnivers, paroleDuPersonnageGuide, enfantAttendu }: Props) {
  const { terminee, message } = useSauvegardeDeLaSeance(seance);
  const suite = useLaSuite(seance, niveau);
  const suivante = suite?.suivante;
  const { pret, objet } = useObjetRecuParLaSeance(
    meilleuresEtoilesAvant,
    seance.lecon,
    terminee !== undefined,
    terminee?.etoiles,
  );
  const { prete: tenuePrete, tenue } = useTenueRecueParLaSeance(
    meilleuresEtoilesAvant,
    seance.lecon,
    terminee !== undefined,
    terminee?.etoiles,
  );
  const { pret: badgePret, badge } = useBadgeGagneParLaSeance(
    meilleuresEtoilesAvant,
    seance.lecon,
    terminee !== undefined,
    terminee?.etoiles,
  );
  const { pret: acquisePret, acquise: leconAcquise } = useLeconAcquiseParLaSeance(
    meilleuresEtoilesAvant,
    seance.lecon,
    terminee !== undefined,
    terminee?.etoiles,
  );
  const finie = terminee !== undefined;
  // Lues une fois la séance terminée seulement : les étoiles gagnées sont alors déjà retenues pour « après ».
  const entrees = useMemo(
    () => finie ? entreesAvantEtApresLaSeance({ enfant: seance.enfant, lecon: seance.lecon }, niveau, meilleuresEtoilesAvant).catch(() => undefined) : undefined,
    [finie, seance.enfant, seance.lecon, niveau, meilleuresEtoilesAvant],
  );
  const { pret: episodePret, episode } = useEpisodeOuvertParLaSeance(nombreDeSeancesAvant, terminee !== undefined);
  const { pret: defiPret, defi: defiOuvert } = useDefiOuvertParLaSeance(seance.enfant, entrees, terminee !== undefined);
  const { pret: matierePrete, reussie: matiereReussie } = useMatiereReussieParLaSeance(entrees, terminee !== undefined);
  const [celebration, setCelebration] = useState<CelebrationDeLaFin | undefined>();
  const [tenuePortee] = useTenuePortee(seance.enfant);
  const faitsDeLaFin = useMemo(() => ({ defiRelevePourLaPremiereFois: false, matiereReussieParLaSeance: matiereReussie, tenueRecue: tenue }), [matiereReussie, tenue]);
  useEffect(() => {
    if (!matierePrete || !tenuePrete || celebration) return;
    setCelebration(celebrationDeLaFin(faitsDeLaFin, univers.cle, hasardDuNavigateur));
  }, [matierePrete, tenuePrete, faitsDeLaFin, univers.cle, celebration]);
  const tenueDeLaScene = celebration && cleDeTenueDeLaScene(tenueDeLaCelebrationDeLUnivers(faitsDeLaFin, tenuePortee));
  const musiqueDeLaCelebration = celebration?.sorte === "univers" ? celebration.celebration.musique : undefined;
  const { prete: quetePrete, accomplie: queteAccomplie } = useQueteAccomplieParLaSeance(queteAvant, seance.enfant, terminee !== undefined);
  const accueil = useRef<HTMLButtonElement>(null);
  const suiteDuTemps = useRef<HTMLButtonElement>(null);
  const dite = useRef(false);
  const toutPret = terminee !== undefined && celebration !== undefined && pret && tenuePrete && episodePret && badgePret && acquisePret &&
    quetePrete && defiPret && matierePrete;
  useEffect(() => {
    if (dite.current || !toutPret) return;
    dite.current = true;
    onDireLaFin(terminee.etoiles, { objet, tenue, episode, badge, leconAcquise, queteAccomplie, defiOuvert, musiqueDeLaCelebration });
  }, [toutPret, terminee, objet, tenue, episode, badge, leconAcquise, queteAccomplie, defiOuvert, musiqueDeLaCelebration, onDireLaFin]);
  const [etoilesAffichees, setEtoilesAffichees] = useState(false);
  const afficherToutesLesEtoiles = useCallback(() => setEtoilesAffichees(true), []);

  const sansMouvement = mouvementsReduits();
  const etoiles = terminee?.etoiles;
  const scores = Object.entries(terminee?.scoresDeFluence ?? {});
  const cartes = useMemo(() =>
    cartesDeLaFin({
      matiereReussie: matiereReussie,
      objet: objet !== undefined,
      tenue: tenue !== undefined,
      episode: episode !== undefined,
      badge: badge !== undefined,
      queteAccomplie,
      defiOuvert: defiOuvert !== undefined,
    }), [matiereReussie, objet, tenue, episode, badge, queteAccomplie, defiOuvert]);
  const [tempsChoisi, setTempsChoisi] = useState<TempsDeLaFin | undefined>();
  const resultatAMontrer = etoiles !== undefined || scores.length > 0;
  const resultatMontre = terminee !== undefined && (etoiles === undefined || etoilesAffichees);
  const [lectureTrainante, setLectureTrainante] = useState(false);
  useEffect(() => {
    if (!resultatMontre || toutPret) return;
    const minuterie = setTimeout(() => setLectureTrainante(true), DELAI_DE_SUITE_SI_UNE_LECTURE_TRAINE_MS);
    return () => clearTimeout(minuterie);
  }, [resultatMontre, toutPret]);
  const finConnue = toutPret || lectureTrainante;
  const temps: TempsDeLaFin = tempsChoisi ?? (finConnue ? premierTempsDeLaFin(resultatAMontrer, cartes) : { temps: "etoiles" });
  const carteCourante = temps.temps === "recompenses" ? temps.carte : undefined;
  const suiteProposee = finConnue && resultatMontre && !enfantAttendu && temps.temps !== "suite";
  const passerAuTempsSuivant = () => setTempsChoisi(tempsSuivant(temps, cartes));
  // Le focus suit les temps : « Suite » tant qu'il y a un temps à passer, puis « Accueil » (décision 219.5).
  // Le focus ne fait pas défiler : c'est la scène entière (étoiles ou carte, et « Suite ») qui est amenée dans l'écran.
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (temps.temps === "suite") return accueil.current?.focus();
    if (!suiteProposee) return;
    suiteDuTemps.current?.focus({ preventScroll: true });
    scene.current?.scrollIntoView({ block: "nearest" });
  }, [temps.temps, carteCourante, suiteProposee]);

  const celebrationAffichable = resultatMontre && temps.temps === "etoiles";
  const sceneAffichee = celebrationAffichable && celebration?.sorte === "univers";
  useEffect(() => {
    onCelebrationDeLUnivers(sceneAffichee);
    return () => onCelebrationDeLUnivers(false);
  }, [sceneAffichee, onCelebrationDeLUnivers]);
  const principal = boutonPrincipalDeLaFin({ suiteConnue: suite !== undefined, leconSuivante: suivante !== undefined });
  const laSuite = (
    <div className="suite-de-la-seance" data-testid="suite-de-la-seance" hidden={temps.temps !== "suite"}>
      {suivante && <p data-testid="ensuite">Ensuite : {suivante.titre}</p>}
      <div className="actions-de-fin">
        <div className="actions-principales-de-fin">
          {principal === "lecon-suivante" && suivante && (
            <BoutonDeLaFin pictogramme="lecon-suivante" texte="Leçon suivante" principal onClick={() => onLeconSuivante(suivante.id)} />
          )}
          {principal === "toutes-les-lecons" && (
            <BoutonDeLaFin pictogramme="toutes-les-lecons" texte="Toutes les leçons" principal onClick={onToutesLesLecons} />
          )}
          <BoutonDeLaFin pictogramme="accueil" texte="Accueil" principal={principal === "accueil"} bouton={accueil} onClick={onAccueil} />
        </div>
        <div className="actions-secondaires-de-fin">
          <BoutonDeLaFin pictogramme="rejouer" texte="Rejouer" secondaire onClick={onRejouer} />
          {episode && <BoutonDeLaFin pictogramme="episode" texte="Lire l'épisode" secondaire onClick={() => onLireLEpisode(episode.numero)} />}
          {defiOuvert && <BoutonDeLaFin pictogramme="defi" texte={BOUTON_RELEVER_LE_DEFI} secondaire onClick={() => onReleverLeDefi(defiOuvert)} />}
        </div>
      </div>
    </div>
  );
  return (
    <motion.div
      className="fin-de-seance"
      data-testid="fin-de-seance"
      data-temps={temps.temps}
      data-carte={carteCourante}
      data-transition={sansMouvement ? "aucune" : "fondu"}
      initial={sansMouvement ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {celebrationAffichable && celebration?.sorte === "commune" && <Confettis />}
      <div className="scene-de-la-fin" data-temps={temps.temps} ref={scene}>
        {etoiles !== undefined && (
          <div className="etoiles-de-la-fin" hidden={temps.temps === "recompenses"}>
            <EtoilesGagnees nombre={etoiles} onToutesAffichees={afficherToutesLesEtoiles} />
            <p className="etoiles-gagnees" data-testid="etoiles-gagnees">{etoilesSurTrois(etoiles)}</p>
            <p className="visuellement-cache" aria-live="polite" data-testid="annonce-des-etoiles">
              {etoilesAffichees && etoiles > 0 ? annonceDesEtoiles(etoiles) : ""}
            </p>
          </div>
        )}
        {scores.length > 0 && (
          <ul className="scores-de-fluence" aria-label="Scores de fluence" data-testid="scores-de-fluence" hidden={temps.temps === "recompenses"}>
            {scores.map(([exercice, score]) => (
              <li key={exercice} data-testid="score-de-fluence" data-score={score}>
                {exercice} : {calculsReussis(score)}
              </li>
            ))}
          </ul>
        )}
        {celebration?.sorte === "univers" && celebrationAffichable && (
          <SceneDeCelebration celebration={celebration.celebration} tenue={tenueDeLaScene} />
        )}
        <div className="cartes-de-la-fin" data-testid="cartes-de-la-fin" hidden={temps.temps !== "recompenses"}>
          <CarteDeLaFin carte="matiere" courante={carteCourante} illustration={<PictogrammeDeLaFin nom="matiere" />}>
            <div className="pour-la-matiere" role="status" data-testid="annonce-de-la-matiere-reussie">
              {matiereReussie && <p>{titreDeLaMatiereReussie()}</p>}
            </div>
          </CarteDeLaFin>
          <CarteDeLaFin carte="cabane" courante={carteCourante} illustration={objet && <DessinDeLObjetDeLaCabane objet={objet} />}>
            <div className="pour-la-cabane" role="status" data-testid="annonce-de-la-cabane">
              {objet && (
                <>
                  <strong>{titreDeLAnnonce()}</strong>
                  <p>{annonceDeLObjetRecu(objet)}</p>
                </>
              )}
            </div>
          </CarteDeLaFin>
          <CarteDeLaFin carte="tenue" courante={carteCourante} illustration={undefined}>
            <AnnonceDeLaTenue univers={univers} tenue={tenue} sansPersonnageGuide={sceneAffichee} />
          </CarteDeLaFin>
          <CarteDeLaFin carte="episode" courante={carteCourante} illustration={<PictogrammeDeLaFin nom="episode" />}>
            <AnnonceDuNouvelEpisode episode={episode} />
          </CarteDeLaFin>
          <CarteDeLaFin carte="badge" courante={carteCourante} illustration={badge && <IconeDeMatiere matiere={badge.matiere} />}>
            <div className="pour-le-badge" role="status" data-testid="annonce-de-nouveau-badge">
              {badge && (
                <>
                  <strong>{titreDeLAnnonceDuBadge()}</strong>
                  <p>{badge.nom}</p>
                </>
              )}
            </div>
          </CarteDeLaFin>
          <CarteDeLaFin carte="quete" courante={carteCourante} illustration={<PictogrammeDeLaFin nom="quete" />}>
            <AnnonceDeLaQueteAccomplie prenom={prenom} accomplie={queteAccomplie} />
          </CarteDeLaFin>
          <CarteDeLaFin carte="defi" courante={carteCourante} illustration={<PictogrammeDeLaFin nom="defi" />}>
            <AnnonceDuDefiOuvert defi={defiOuvert} />
          </CarteDeLaFin>
        </div>
        {suiteProposee && (
          <button
            type="button"
            ref={suiteDuTemps}
            className="suite-du-temps"
            data-testid="suite-du-temps"
            aria-describedby={carteCourante && `carte-de-la-fin-${carteCourante}`}
            onClick={passerAuTempsSuivant}
          >
            <span>Suite</span>
            <PictogrammeDeLaFin nom="suite" />
          </button>
        )}
      </div>
      {/* Au temps 3, la suite passe avant la parole du personnage guide, déjà entendue : ses boutons sont visibles sans défiler. */}
      {temps.temps === "suite" && laSuite}
      {paroleDuPersonnageGuide}
      {temps.temps !== "suite" && laSuite}
      <p className="message-erreur" role="status" data-testid="sauvegarde">{message}</p>
    </motion.div>
  );
}
