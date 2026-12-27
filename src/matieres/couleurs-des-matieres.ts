import type { CSSProperties } from "react";
import type { CodeDeMatiere } from "../../supabase/functions/_shared/catalogue/domain/index.ts";

/**
 * La couleur de matière, la même dans tous les univers (décision 217.1). Chacune se lit sur la surface blanche des
 * cartes comme un texte (au moins 4,5:1) et laisse ressortir le dessin crème de son pictogramme.
 */
export const COULEURS_DES_MATIERES: Readonly<Record<CodeDeMatiere, string>> = {
  francais: "#ce3970",
  maths: "#2f6fd1",
  sciences: "#197e8a",
  histoire: "#9e6725",
  anglais: "#7a4fd6",
  emc: "#2d8254",
};

export type HabillageDeLaMatiere = CSSProperties & { readonly "--couleur-de-la-matiere": string };

/** La couleur de matière posée sur un élément : les feuilles de style la lisent par ce jeton. */
export function habillageDeLaMatiere(matiere: CodeDeMatiere): HabillageDeLaMatiere {
  return { "--couleur-de-la-matiere": COULEURS_DES_MATIERES[matiere] };
}
