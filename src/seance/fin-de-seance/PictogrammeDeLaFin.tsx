import type { ReactNode } from "react";

/** Les pictogrammes de la fin : boutons du temps 3, « Suite » et cartes sans dessin propre (décision 219.9). */
export type NomDuPictogramme =
  | "suite"
  | "lecon-suivante"
  | "accueil"
  | "rejouer"
  | "episode"
  | "defi"
  | "toutes-les-lecons"
  | "quete"
  | "matiere";

const TRACES: Readonly<Record<NomDuPictogramme, ReactNode>> = {
  "suite": <path d="M5 12h13M13 6l6 6-6 6" />,
  "lecon-suivante": <path d="M8 5.5v13l10-6.5z" />,
  "accueil": (
    <>
      <path d="M3.5 11.5 12 4l8.5 7.5" />
      <path d="M6 10v9.5h12V10" />
      <path d="M10 19.5v-5h4v5" />
    </>
  ),
  "rejouer": (
    <>
      <path d="M19 12a7 7 0 1 1-2.1-5" />
      <path d="M17.5 3.5v4h-4" />
    </>
  ),
  "episode": (
    <>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" />
      <path d="M12 6.5v13" />
    </>
  ),
  "defi": (
    <>
      <path d="M2.5 20 9.5 9l3.5 5 2.5-3.5 6 9.5z" />
      <path d="M15.5 10.5V3.5l4 2-4 2" />
    </>
  ),
  "toutes-les-lecons": (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
  "quete": (
    <>
      <path d="M6 21V3.5" />
      <path d="M6 4.5h12l-3 4 3 4H6" />
    </>
  ),
  "matiere": (
    <>
      <path d="M7 4h10v4a5 5 0 0 1-10 0z" />
      <path d="M7 6H4.5a2.5 2.5 0 0 0 2.8 3.4M17 6h2.5a2.5 2.5 0 0 1-2.8 3.4" />
      <path d="M12 13v4M8.5 20.5h7l-1-3.5h-5z" />
    </>
  ),
};

/** Un pictogramme décoratif : le texte voisin dit la même chose. */
export function PictogrammeDeLaFin({ nom }: { readonly nom: NomDuPictogramme }) {
  return (
    <svg className="pictogramme-de-la-fin" viewBox="0 0 24 24" aria-hidden="true" data-pictogramme={nom}>
      {TRACES[nom]}
    </svg>
  );
}
