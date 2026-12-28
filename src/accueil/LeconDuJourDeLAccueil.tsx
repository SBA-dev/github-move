import type { LeconDuJour } from "@domain/apprentissage";
import { PictogrammeDeMatiere } from "../matieres/index.ts";
import { AUCUNE_LECON_POUR_LA_CLASSE, libelleDeLOnglet } from "../parcours/index.ts";
import {
  COMMENCER,
  PARCOURS_FINI,
  PARCOURS_FINI_ENCOURAGEMENT,
  PARCOURS_FINI_FELICITATION,
  personnageGuideAttend,
} from "./textes-de-l-accueil.ts";

type Props = {
  readonly lecon: Extract<LeconDuJour, { genre: "aJouer" }>;
  readonly personnageGuide: string;
  readonly onCommencer: (leconId: string) => void;
};

/** La grande tuile de la leçon du jour que choisit le domaine, parmi les autres idées quand « Jouer » fait autre chose. */
export function LeconDuJourDeLAccueil({ lecon, personnageGuide, onCommencer }: Props) {
  return (
    <section className="grande-tuile" aria-labelledby="titre-de-la-lecon-du-jour" data-testid="lecon-du-jour">
      <p className="matiere-et-niveau" data-testid="matiere-de-la-lecon-du-jour">
        <PictogrammeDeMatiere matiere={lecon.matiere.code} />
        {libelleDeLOnglet(lecon.matiere.code)} · {lecon.niveau.valeur}
      </p>
      <h2 id="titre-de-la-lecon-du-jour" data-testid="titre-de-la-lecon-du-jour">{lecon.titre}</h2>
      <p>{personnageGuideAttend(personnageGuide)}</p>
      <button type="button" className="commencer" onClick={() => onCommencer(lecon.lecon)}>{COMMENCER}</button>
    </section>
  );
}

/** Ce que l'accueil montre, toujours visible, quand il n'y a pas de leçon du jour : la félicitation du parcours fini, ou l'absence de leçon pour la classe. */
export function SansLeconDuJour({ lecon }: { readonly lecon: LeconDuJour }) {
  switch (lecon.genre) {
    case "parcoursFini":
      return (
        <section className="grande-tuile" aria-labelledby="titre-du-parcours-fini" data-testid="parcours-fini">
          <h2 id="titre-du-parcours-fini">{PARCOURS_FINI_FELICITATION}</h2>
          <p>{PARCOURS_FINI}</p>
          <p>{PARCOURS_FINI_ENCOURAGEMENT}</p>
        </section>
      );
    case "aucuneLeconPourTaClasse":
      return <p className="grande-tuile">{AUCUNE_LECON_POUR_LA_CLASSE}</p>;
    default:
      return null;
  }
}
