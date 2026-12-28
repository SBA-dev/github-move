import type { EtatDansLeParcours } from "@domain/apprentissage";
import type { CodeDeMatiere } from "@domain/catalogue";
import { habillageDeLaMatiere, PictogrammeDeMatiere } from "../matieres/index.ts";
import { EtatDeLaLecon } from "./EtatDeLaLecon.tsx";

type Props = {
  readonly titre: string;
  readonly repere: string;
  readonly etat: EtatDansLeParcours;
  readonly annonce: string;
  readonly testid: string;
  /** La matière de la leçon, montrée par son pictogramme et sa couleur de matière (#217). */
  readonly matiere?: CodeDeMatiere;
  readonly onOuvrir: () => void;
};

/** Une leçon qui s'ouvre au toucher et au clavier, hors du parcours : jamais numérotée. */
export function BoutonDeLecon({ titre, repere, etat, annonce, testid, matiere, onOuvrir }: Props) {
  return (
    <button
      type="button"
      className="lecon-du-parcours"
      data-testid={testid}
      data-etat={etat.genre}
      data-matiere={matiere}
      style={matiere && habillageDeLaMatiere(matiere)}
      aria-label={annonce}
      onClick={onOuvrir}
    >
      {matiere && <PictogrammeDeMatiere matiere={matiere} />}
      <span className="place-de-la-lecon" aria-hidden="true">{repere}</span>
      <span className="titre-de-la-lecon" aria-hidden="true">{titre}</span>
      <EtatDeLaLecon etat={etat} />
    </button>
  );
}
