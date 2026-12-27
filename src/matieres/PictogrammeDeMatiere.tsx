import { type ReactNode, useId } from "react";
import type { CodeDeMatiere } from "@domain/catalogue";
import { COULEURS_DES_MATIERES } from "./couleurs-des-matieres.ts";

const CONTOUR = "#5B3A22";
const CREME = "#FFF6E0";
const OR = "#FFC93C";
const ROUGE = "#E8604C";
const BLEU = "#4C8FF5";
const VERT = "#4FB37A";
const YEUX = "#1B1530";

const TRAIT = { stroke: CONTOUR, strokeWidth: 3.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const TRAIT_FIN = { ...TRAIT, strokeWidth: 2 } as const;

function Perle({ x, y, couleur }: { readonly x: number; readonly y: number; readonly couleur: string }) {
  return <circle cx={x} cy={y} r="5.5" fill={couleur} {...TRAIT_FIN} />;
}

/** Les dessins, accrochés au code de la matière (jamais à son libellé). Aucun texte : rien à lire. */
const DESSINS: Readonly<Record<CodeDeMatiere, ReactNode>> = {
  // Un livre ouvert et ses lignes.
  francais: (
    <>
      <path d="M16 34 Q32 28 50 36 Q68 28 84 34 V72 Q68 66 50 74 Q32 66 16 72 Z" fill={CREME} {...TRAIT} />
      <path d="M50 36 V74" fill="none" {...TRAIT} />
      <path
        d="M24 44 Q33 41 42 45 M24 53 Q33 50 42 54 M58 45 Q67 41 76 44 M58 54 Q67 50 76 53"
        fill="none"
        stroke="#E8A0B8"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  // Un boulier à trois tringles de perles.
  maths: (
    <>
      <rect x="18" y="22" width="64" height="56" rx="8" fill={CREME} {...TRAIT} />
      <path d="M24 37 H76 M24 50 H76 M24 63 H76" stroke={CONTOUR} strokeWidth="2.5" />
      <Perle x={32} y={37} couleur={ROUGE} />
      <Perle x={44} y={37} couleur={ROUGE} />
      <Perle x={32} y={50} couleur={OR} />
      <Perle x={44} y={50} couleur={OR} />
      <Perle x={56} y={50} couleur={OR} />
      <Perle x={32} y={63} couleur={VERT} />
      <Perle x={68} y={63} couleur={VERT} />
    </>
  ),
  // Une loupe sur une feuille.
  sciences: (
    <>
      <path d="M22 70 Q20 40 50 26 Q58 52 40 70 Q32 76 22 70 Z" fill="#7FD08E" {...TRAIT} />
      <path d="M24 72 Q34 54 46 36" fill="none" {...TRAIT} strokeWidth="2.5" />
      <path d="M64 62 L80 78" fill="none" stroke={CONTOUR} strokeWidth="9" strokeLinecap="round" />
      <path d="M64 62 L80 78" fill="none" stroke={OR} strokeWidth="4" strokeLinecap="round" />
      <circle cx="56" cy="52" r="16" fill="#DDF3FF" fillOpacity=".85" {...TRAIT} />
      <path d="M48 46 Q51 41 57 40" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Une tour de château et son fanion.
  histoire: (
    <>
      <path d="M30 80 V40 H36 V33 H44 V40 H56 V33 H64 V40 H70 V80 Z" fill={CREME} {...TRAIT} />
      <path d="M43 80 V66 Q50 58 57 66 V80" fill="#9C5A33" {...TRAIT} />
      <path d="M46 56 V50 Q50 45 54 50 V56 Z" fill={BLEU} {...TRAIT_FIN} />
      <path d="M50 33 V16" fill="none" {...TRAIT} />
      <path d="M50 17 L64 21 L50 26 Z" fill={OR} {...TRAIT} strokeWidth="2.5" />
    </>
  ),
  // Deux bulles de dialogue.
  anglais: (
    <>
      <path
        d="M14 28 Q14 20 22 20 H54 Q62 20 62 28 V44 Q62 52 54 52 H32 L22 60 L24 52 H22 Q14 52 14 44 Z"
        fill={CREME}
        {...TRAIT}
      />
      <path
        d="M86 50 Q86 42 78 42 H48 Q40 42 40 50 V66 Q40 74 48 74 H68 L78 82 L76 74 H78 Q86 74 86 66 Z"
        fill={OR}
        {...TRAIT}
      />
      <circle cx="28" cy="36" r="3" fill={CONTOUR} />
      <circle cx="38" cy="36" r="3" fill={CONTOUR} />
      <circle cx="48" cy="36" r="3" fill={CONTOUR} />
      <path d="M54 58 H72" stroke={CONTOUR} strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  // Deux amis souriants et un cœur.
  emc: (
    <>
      <path
        d="M50 22 C46 14 34 16 36 26 C38 32 50 38 50 38 C50 38 62 32 64 26 C66 16 54 14 50 22 Z"
        fill={ROUGE}
        {...TRAIT}
        strokeWidth="2.5"
      />
      <path d="M14 84 Q14 62 32 62 Q50 62 50 84 Z" fill={OR} {...TRAIT} />
      <path d="M50 84 Q50 62 68 62 Q86 62 86 84 Z" fill={BLEU} {...TRAIT} />
      <circle cx="32" cy="50" r="12" fill="#F2C9A0" {...TRAIT} />
      <circle cx="68" cy="50" r="12" fill="#9C6B45" {...TRAIT} />
      <circle cx="28" cy="49" r="1.8" fill={YEUX} />
      <circle cx="36" cy="49" r="1.8" fill={YEUX} />
      <circle cx="64" cy="49" r="1.8" fill={YEUX} />
      <circle cx="72" cy="49" r="1.8" fill={YEUX} />
      <path d="M28 54 Q32 58 36 54 M64 54 Q68 58 72 54" fill="none" stroke={YEUX} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
};

/**
 * Le pictogramme de matière : son dessin sur un disque de sa couleur de matière. Décoratif : le nom de la matière,
 * toujours écrit à côté, est ce que lisent les lecteurs d'écran (décision 217.3).
 */
export function PictogrammeDeMatiere({ matiere }: { readonly matiere: CodeDeMatiere }) {
  const idDuReflet = useId();
  return (
    <svg
      className="pictogramme-de-matiere"
      data-testid="pictogramme-de-matiere"
      data-matiere={matiere}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={idDuReflet} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity=".35" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="disque-de-la-matiere" cx="50" cy="50" r="48" fill={COULEURS_DES_MATIERES[matiere]} />
      <circle cx="50" cy="50" r="48" fill={`url(#${idDuReflet})`} />
      {DESSINS[matiere]}
    </svg>
  );
}
