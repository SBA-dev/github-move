import { useId } from "react";
import type { LeconDuJour } from "@domain/apprentissage";
import type { ActionDuBoutonJouer } from "@domain/motivation";
import { PictogrammeDeMatiere } from "../matieres/index.ts";
import { libelleDeLOnglet } from "../parcours/index.ts";
import { AUTRE_CHOSE, JOUER } from "./textes-de-l-accueil.ts";

/** Où en est la quête du jour, pour le bouton : il la propose, elle est accomplie, ou il fait autre chose (test de départ, parcours). */
export type EtatDeLaQueteDuBouton = "proposee" | "accomplie" | "sans-quete";

type Props = {
  readonly action: ActionDuBoutonJouer;
  /** Ce que le personnage guide dit du bouton. */
  readonly parole: string;
  readonly etatDeLaQuete: EtatDeLaQueteDuBouton;
  /** La leçon du jour, montrée avec sa matière quand « Jouer » l'ouvre. */
  readonly lecon: Extract<LeconDuJour, { genre: "aJouer" }> | undefined;
  /** Vrai quand les autres idées, que « Autre chose » montre et cache, sont dépliées. */
  readonly autresIdeesDepliees: boolean;
  readonly idDesAutresIdees: string;
  readonly onJouer: () => void;
  readonly onAutreChose: () => void;
};

function TriangleDeJeu() {
  return (
    <svg className="icone-du-bouton-jouer" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
    </svg>
  );
}

/**
 * Le seul grand bouton de l'accueil : la parole du personnage guide dit ce qu'il fait, la leçon qu'il ouvre est montrée avec sa matière,
 * et « Autre chose » déplie le reste de l'accueil. Rien ne démarre sans le toucher.
 */
export function BoutonJouerDeLAccueil(
  { action, parole, etatDeLaQuete, lecon, autresIdeesDepliees, idDesAutresIdees, onJouer, onAutreChose }: Props,
) {
  const idDeLaParole = useId();
  return (
    <section className="bouton-jouer quete-du-jour" data-testid="quete-du-jour" data-etat={etatDeLaQuete} data-action={action.genre} aria-label="Quête du jour">
      <p id={idDeLaParole} data-testid="proposition-de-la-quete">{parole}</p>
      {action.genre === "lecon" && lecon && (
        <div className="lecon-du-bouton-jouer" data-testid="lecon-du-jour">
          <p className="matiere-et-niveau" data-testid="matiere-de-la-lecon-du-jour">
            <PictogrammeDeMatiere matiere={lecon.matiere.code} />
            {libelleDeLOnglet(lecon.matiere.code)} · {lecon.niveau.valeur}
          </p>
          <p className="titre-de-la-lecon" data-testid="titre-de-la-lecon-du-jour">{lecon.titre}</p>
        </div>
      )}
      <button type="button" className="jouer action-principale" aria-describedby={idDeLaParole} onClick={onJouer}>
        <TriangleDeJeu />
        <span>{JOUER}</span>
      </button>
      <button type="button" className="secondaire autre-chose" aria-expanded={autresIdeesDepliees} aria-controls={idDesAutresIdees} onClick={onAutreChose}>
        {AUTRE_CHOSE}
      </button>
    </section>
  );
}
