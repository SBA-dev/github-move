import type { Univers } from "@domain/motivation";
import type { EtatDuSon } from "@domain/voix";
import { PortraitDuPersonnageGuide } from "../univers/index.ts";
import { BoutonSon } from "./BoutonSon.tsx";
import { IconeDeLaNavigation } from "./IconeDeLaNavigation.tsx";

export type Enfant = { readonly prenom: string; readonly niveau: string };

type Props = {
  readonly surAccueil: boolean;
  readonly enfant?: Enfant;
  readonly univers: Univers;
  readonly modeDys: boolean;
  readonly son: EtatDuSon;
  readonly retourPossible: boolean;
  readonly onBasculerLeSon: () => void;
  readonly onAccueil: () => void;
  readonly onRetour: () => void;
  readonly onEspaceParent: () => void;
};

/**
 * L'en-tête de l'application, sur une ligne : Retour s'il y a lieu, puis le profil de l'enfant en cours (qui ramène à
 * « Qui joue ? ») ou, sans enfant, le nom de l'application ; puis le son et « Parent ».
 */
export function EnTete({ surAccueil, enfant, univers, modeDys, son, retourPossible, onBasculerLeSon, onAccueil, onRetour, onEspaceParent }: Props) {
  const Titre = surAccueil ? "h1" : "p";
  return (
    <header className="en-tete" data-mode-dys={modeDys ? "true" : undefined}>
      {retourPossible && (
        <button type="button" className="retour-de-l-en-tete" aria-label="Retour" onClick={onRetour}>
          <IconeDeLaNavigation icone="retour" />
        </button>
      )}
      {enfant
        ? (
          <button type="button" className="profil-de-l-en-tete" onClick={onAccueil}>
            <PortraitDuPersonnageGuide univers={univers} />
            <span className="enfant" data-testid="enfant-en-cours">{enfant.prenom} · {enfant.niveau}</span>
            <span className="visuellement-cache">, changer de profil</span>
          </button>
        )
        : (
          <Titre className="nom-application">
            <button type="button" onClick={onAccueil}>Savanturier</button>
          </Titre>
        )}
      <div className="outils">
        <BoutonSon son={son} onBasculer={onBasculerLeSon} />
        <button type="button" className="bouton-parent" aria-label="Espace parent" onClick={onEspaceParent}>
          <IconeDeLaNavigation icone="cadenas" />
          <span className="libelle-de-l-outil">Parent</span>
        </button>
      </div>
    </header>
  );
}
