import { useEffect, useId, useRef, useState } from "react";
import { type EntreesDuJour, leconDuJour, tuilesDeMatiere } from "@domain/apprentissage";
import type { CodeDeMatiere } from "@domain/catalogue";
import type { ProfilEnCours } from "@domain/famille";
import {
  type ActionDuBoutonJouer,
  type AutreIdee,
  autresIdeesDuJour,
  boutonJouer,
  type EntreesDuBoutonJouer,
  paroleDuBoutonJouer,
  type QueteDuJour,
  reponseAuRefusDeLaQuete,
  saluer,
  saluerAvecLaSerie,
  type Serie,
  type Univers,
} from "@domain/motivation";
import { BoutonJouerDeLAccueil, type EtatDeLaQueteDuBouton } from "../accueil/BoutonJouerDeLAccueil.tsx";
import { dateDuJourPourLesMachines, dateEnToutesLettres } from "../accueil/date-du-jour.ts";
import { PastilleDeSerie } from "../accueil/PastilleDeSerie.tsx";
import { propositionsDuJour } from "../accueil/quete-du-jour.ts";
import { useQueteDuJour } from "../accueil/useQueteDuJour.ts";
import { useSerie } from "../accueil/useSerie.ts";
import { ObjectifDuJourDeLAccueil } from "../accueil/ObjectifDuJourDeLAccueil.tsx";
import { useObjectifDuJour } from "../accueil/useObjectifDuJour.ts";
import { LeconDuJourDeLAccueil, SansLeconDuJour } from "../accueil/LeconDuJourDeLAccueil.tsx";
import { TuilesDeMatiereDeLAccueil } from "../accueil/TuilesDeMatiereDeLAccueil.tsx";
import { TuilesDuJourDeLAccueil } from "../accueil/TuilesDuJourDeLAccueil.tsx";
import { useEntreesDuJour } from "../accueil/useEntreesDuJour.ts";
import { BulleDuPersonnageGuide } from "../seance/BulleDuPersonnageGuide.tsx";
import { DELAI_MAXIMAL_DE_LECTURE_EN_MS } from "../reseau/delai-maximal-de-lecture.ts";
import { sourceDuTempsDuNavigateur } from "../seance/source-du-temps.ts";
import { usePersonnageQuiParle } from "../seance/usePersonnageQuiParle.ts";
import { PersonnageGuide } from "../univers/index.ts";
import type { QuestionsDuesALAccueil } from "../revision/index.ts";
import { EmplacementDuBadgeDeVoixAbsente, type Voix } from "../voix/index.ts";

type Props = {
  readonly profil: ProfilEnCours;
  readonly univers: Univers;
  readonly voix: Voix;
  /** Faux quand l'enfant revient par l'historique : le personnage guide ne le salue pas une seconde fois. */
  readonly saluer: boolean;
  /** Vrai tant que le test de départ n'est pas fait et qu'il a des questions à poser ; `undefined` pendant la lecture. */
  readonly testDeDepartAProposer: boolean | undefined;
  readonly onMonTestDeDepart: () => void;
  /** Les questions dues de la file de révision ; sans nombre tant que la file n'est pas connue. */
  readonly questionsDues: QuestionsDuesALAccueil;
  /** Vrai quand l'enfant a choisi « Autre chose » pendant cette utilisation : les autres idées restent dépliées. */
  readonly queteRefusee: boolean;
  readonly onRefuserLaQuete: () => void;
  readonly onJeRevise: () => void;
  readonly onCommencerLaLecon: (leconId: string) => void;
  readonly onOuvrirLaMatiere: (matiere: CodeDeMatiere) => void;
  readonly onOuvrirLeParcours: () => void;
  readonly onChangerDEnfant: () => void;
};

/**
 * Ce que dit le personnage guide en arrivant. Avec « tout lire à voix haute », une seule lecture : la salutation, la pastille de série
 * puis ce que fait le bouton « Jouer », qu'il faut donc attendre (`undefined` tant que la série ou le bouton n'est pas connu) ;
 * sans série connue (`null`) ni bouton (`null`), ou après « Autre chose », elles ne sont pas dites.
 */
function phraseDeLaSalutation(
  prenom: string,
  toutLire: boolean,
  serie: Serie | null | undefined,
  paroleDuBouton: string | null | undefined,
  autreChoseChoisi: boolean,
): string | undefined {
  if (!toutLire) return saluer(prenom);
  if (serie === undefined || paroleDuBouton === undefined) return undefined;
  const salutation = serie === null ? saluer(prenom) : saluerAvecLaSerie(prenom, serie);
  return paroleDuBouton && !autreChoseChoisi ? `${salutation} ${paroleDuBouton}` : salutation;
}

/** Ce que le bouton « Jouer » lit de l'accueil ; `undefined` tant que la quête, la leçon du jour ou le test de départ n'est pas connu. */
function entreesDuBouton(
  entrees: EntreesDuJour | undefined,
  quete: QueteDuJour | null | undefined,
  nombreDeQuestionsDues: number | undefined,
  testDeDepartAProposer: boolean | undefined,
): EntreesDuBoutonJouer | undefined {
  if (entrees === undefined || quete === undefined || testDeDepartAProposer === undefined) return undefined;
  const { leconDuJour: lecon } = propositionsDuJour(entrees, nombreDeQuestionsDues);
  return { quete: quete ?? { genre: "sansQuete" }, leconDuJour: lecon, nombreDeQuestionsDues, testDeDepartAProposer };
}

function etatDeLaQuete(quete: QueteDuJour, action: ActionDuBoutonJouer): EtatDeLaQueteDuBouton {
  if (quete.genre === "accomplie") return "accomplie";
  return quete.genre === action.genre ? "proposee" : "sans-quete";
}

/** Là où arrive l'enfant qui vient de choisir son profil : la date, son personnage guide qui le salue, le bouton « Jouer », puis le reste replié sous « Autre chose ». */
export function AccueilDeLEnfant(
  {
    profil,
    univers,
    voix,
    saluer: aSaluer,
    testDeDepartAProposer,
    questionsDues,
    queteRefusee,
    onRefuserLaQuete,
    onMonTestDeDepart,
    onJeRevise,
    onCommencerLaLecon,
    onOuvrirLaMatiere,
    onOuvrirLeParcours,
    onChangerDEnfant,
  }: Props,
) {
  const { parole, rangDuMotPrononce, humeur, dire, montrer, faireSilence } = usePersonnageQuiParle(voix);
  const [salutationALire] = useState(aSaluer);
  const [maintenant, setMaintenant] = useState(() => sourceDuTempsDuNavigateur.maintenant());
  useEffect(() => {
    const auRetourDeLApplication = () => {
      if (document.visibilityState === "visible") setMaintenant(sourceDuTempsDuNavigateur.maintenant());
    };
    document.addEventListener("visibilitychange", auRetourDeLApplication);
    return () => document.removeEventListener("visibilitychange", auRetourDeLApplication);
  }, []);
  const entrees = useEntreesDuJour(profil);
  const objectif = useObjectifDuJour(profil.id, maintenant);
  const serie = useSerie(profil.id, maintenant);
  const [serieDeLaSalutation, setSerieDeLaSalutation] = useState(serie);
  if (serieDeLaSalutation === undefined && serie !== undefined) setSerieDeLaSalutation(serie);
  const quete = useQueteDuJour(profil.id, maintenant, entrees, questionsDues.nombre, questionsDues.lue);
  const duBouton = entreesDuBouton(entrees, quete, questionsDues.nombre, testDeDepartAProposer);
  const action = duBouton && boutonJouer(duBouton);
  const paroleDuBouton = duBouton && (paroleDuBoutonJouer(duBouton) ?? null);
  const [paroleDeLaSalutation, setParoleDeLaSalutation] = useState(paroleDuBouton);
  if (paroleDeLaSalutation === undefined && paroleDuBouton !== undefined) setParoleDeLaSalutation(paroleDuBouton);
  useEffect(() => {
    const abandon = setTimeout(() => setParoleDeLaSalutation((attendue) => attendue ?? null), DELAI_MAXIMAL_DE_LECTURE_EN_MS);
    return () => clearTimeout(abandon);
  }, []);
  const [autreChoseALArrivee] = useState(queteRefusee);
  const phraseALire = phraseDeLaSalutation(profil.prenom, profil.reglages.toutLireAVoixHaute, serieDeLaSalutation, paroleDeLaSalutation, autreChoseALArrivee);
  useEffect(() => {
    if (salutationALire) {
      const salutation = { texte: saluer(profil.prenom), nature: "accueil" } as const;
      if (phraseALire === undefined) montrer(salutation);
      else void dire({ ...salutation, aLire: phraseALire });
    }
    return faireSilence;
  }, [salutationALire, profil.prenom, phraseALire, dire, montrer, faireSilence]);

  const [autresIdeesDepliees, setAutresIdeesDepliees] = useState(queteRefusee);
  const idDesAutresIdees = useId();
  const guideEtParole = useRef<HTMLDivElement>(null);
  const jouer = () => {
    if (action?.genre === "testDeDepart") onMonTestDeDepart();
    else if (action?.genre === "revision") onJeRevise();
    else if (action?.genre === "lecon") onCommencerLaLecon(action.lecon);
    else if (action?.genre === "parcours") onOuvrirLeParcours();
  };
  const basculerLesAutresIdees = () => {
    if (autresIdeesDepliees) {
      setAutresIdeesDepliees(false);
      return;
    }
    setAutresIdeesDepliees(true);
    onRefuserLaQuete();
    void dire({ texte: reponseAuRefusDeLaQuete(), nature: "accueil" });
    guideEtParole.current?.focus();
  };

  const lecon = entrees && leconDuJour(entrees);
  const autresIdees: readonly AutreIdee[] = duBouton ? autresIdeesDuJour(duBouton) : [];
  const avecLeBouton = action !== undefined && duBouton !== undefined && paroleDuBouton;

  return (
    <section className="accueil-de-l-enfant" aria-label={`Accueil de ${profil.prenom}`}>
      <p className="date-du-jour">
        <time dateTime={dateDuJourPourLesMachines(maintenant)}>{dateEnToutesLettres(maintenant)}</time>
      </p>
      <div className="guide-et-parole" ref={guideEtParole} tabIndex={-1}>
        <EmplacementDuBadgeDeVoixAbsente />
        <PersonnageGuide univers={univers} humeur={humeur} />
        <BulleDuPersonnageGuide texte={parole?.texte} nature={parole?.nature} rangDuMotPrononce={rangDuMotPrononce} />
      </div>
      {avecLeBouton && (
        <BoutonJouerDeLAccueil
          action={action}
          parole={paroleDuBouton}
          etatDeLaQuete={etatDeLaQuete(duBouton.quete, action)}
          lecon={lecon?.genre === "aJouer" ? lecon : undefined}
          autresIdeesDepliees={autresIdeesDepliees}
          idDesAutresIdees={idDesAutresIdees}
          onJouer={jouer}
          onAutreChose={basculerLesAutresIdees}
        />
      )}
      {lecon && <SansLeconDuJour lecon={lecon} />}
      {serie && <PastilleDeSerie serie={serie} />}
      <div className="autres-idees" id={idDesAutresIdees} data-testid="autres-idees" hidden={avecLeBouton ? !autresIdeesDepliees : false}>
        {autresIdees.includes("revision") && questionsDues.nombre !== undefined && (
          <TuilesDuJourDeLAccueil tuiles={[{ genre: "revision", nombreDeQuestionsDues: questionsDues.nombre }]} onMonTestDeDepart={onMonTestDeDepart} onJeRevise={onJeRevise} />
        )}
        {lecon?.genre === "aJouer" && autresIdees.includes("leconDuJour") && (
          <LeconDuJourDeLAccueil lecon={lecon} personnageGuide={univers.personnageGuide.nom} onCommencer={onCommencerLaLecon} />
        )}
        {objectif && <ObjectifDuJourDeLAccueil objectif={objectif} />}
        {entrees?.parcours && <TuilesDeMatiereDeLAccueil tuiles={tuilesDeMatiere(entrees.parcours)} onOuvrir={onOuvrirLaMatiere} />}
      </div>
      <button type="button" className="secondaire" onClick={onChangerDEnfant}>Changer d'enfant</button>
    </section>
  );
}

