import { NOM_DE_L_ECRAN_DES_MEDAILLES } from "@domain/motivation";
import type { Ecran } from "../navigation.ts";
import { type CleDIcone, IconeDeLaNavigation } from "../en-tete/IconeDeLaNavigation.tsx";
import { useModeDys } from "../reglages/index.ts";
import { ACCUEIL, MON_PARCOURS, TITRE_DU_DOCK, TOUTES_LES_LECONS } from "./textes-de-l-accueil.ts";

export type EcranDuDock = "jeu" | "parcours" | "toutes-les-lecons" | "medailles";

const ECRANS_DU_DOCK: readonly { readonly ecran: EcranDuDock; readonly libelle: string; readonly icone: CleDIcone }[] = [
  { ecran: "jeu", libelle: ACCUEIL, icone: "accueil" },
  { ecran: "parcours", libelle: MON_PARCOURS, icone: "parcours" },
  { ecran: "toutes-les-lecons", libelle: TOUTES_LES_LECONS, icone: "lecons" },
  { ecran: "medailles", libelle: NOM_DE_L_ECRAN_DES_MEDAILLES, icone: "medailles" },
];

export function estUnEcranDuDock(ecran: Ecran): ecran is EcranDuDock {
  return ECRANS_DU_DOCK.some((candidat) => candidat.ecran === ecran);
}

type Props = {
  readonly ecranEnCours: EcranDuDock;
  readonly onOuvrir: (ecran: EcranDuDock) => void;
};

/** Le dock de l'enfant : quatre onglets icône + libellé, à un toucher ; celui en cours est dans une pastille. */
export function DockDeLEnfant({ ecranEnCours, onOuvrir }: Props) {
  const modeDys = useModeDys();
  return (
    <nav className="dock" aria-label={TITRE_DU_DOCK} data-mode-dys={modeDys ? "true" : undefined}>
      {ECRANS_DU_DOCK.map(({ ecran, libelle, icone }) => (
        <button
          key={ecran}
          type="button"
          aria-current={ecran === ecranEnCours ? "page" : undefined}
          onClick={() => onOuvrir(ecran)}
        >
          <IconeDeLaNavigation icone={icone} />
          <span className="libelle-de-l-onglet">{libelle}</span>
        </button>
      ))}
    </nav>
  );
}
