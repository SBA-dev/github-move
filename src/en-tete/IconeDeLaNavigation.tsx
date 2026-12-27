import { type ReactNode, useId } from "react";

export type CleDIcone = "accueil" | "parcours" | "lecons" | "medailles" | "son" | "muet" | "cadenas" | "retour";

const CONTOUR = "#5E3416";
const HALO = "#FFFBEF";

function Volume({ id, clair, fonce }: { readonly id: string; readonly clair: string; readonly fonce: string }) {
  return (
    <radialGradient id={id} cx="35%" cy="30%" r="75%">
      <stop offset="0" stopColor={clair} />
      <stop offset="1" stopColor={fonce} />
    </radialGradient>
  );
}

/** Un trait ouvert garde un halo clair dessous, pour rester lisible sur une pastille de couleur. */
function TraitAvecHalo({ d, epaisseur }: { readonly d: string; readonly epaisseur: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={HALO} strokeWidth={epaisseur + 3} strokeLinecap="round" />
      <path d={d} fill="none" stroke={CONTOUR} strokeWidth={epaisseur} strokeLinecap="round" />
    </>
  );
}

const HAUT_PARLEUR = "M7 19h7l10-8v26l-10-8H7z";

/** Les dessins, accrochés à une clé (jamais au libellé affiché) ; `id` préfixe les dégradés pour qu'ils restent uniques. */
const DESSINS: Readonly<Record<CleDIcone, (id: string) => ReactNode>> = {
  accueil: (id) => (
    <>
      <defs>
        <Volume id={`${id}-mur`} clair="#FFE07A" fonce="#FFB81C" />
        <Volume id={`${id}-toit`} clair="#FF8A73" fonce="#D9472F" />
      </defs>
      <path d="M10 22v17a3 3 0 0 0 3 3h22a3 3 0 0 0 3-3V22" fill={`url(#${id}-mur)`} stroke={CONTOUR} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M6 23.5 22 9.5a3 3 0 0 1 4 0l16 14" fill={`url(#${id}-toit)`} stroke={CONTOUR} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M19.5 42V33a4.5 4.5 0 0 1 9 0v9z" fill="#4C8FF5" stroke={CONTOUR} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="24" cy="22" r="3" fill="#BFE5FF" stroke={CONTOUR} strokeWidth="2" />
    </>
  ),
  parcours: (id) => (
    <>
      <defs>
        <Volume id={`${id}-carte`} clair="#FFFBEF" fonce="#F3DDB0" />
      </defs>
      <path d="M6 12.5 17 8l14 4.5L42 8v27.5L31 40l-14-4.5L6 40z" fill={`url(#${id}-carte)`} stroke={CONTOUR} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M17 8v27.5M31 12.5V40" stroke="#E2C48C" strokeWidth="1.5" />
      <path d="M11 34c5 0 6-6 11-6s5-7 10-9" fill="none" stroke="#E8604C" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 4.5" />
      <path d="M34 22V9" stroke={CONTOUR} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M34 9.5h7.5l-2.5 3 2.5 3H34z" fill="#4FB37A" stroke={CONTOUR} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="11" cy="34" r="2.6" fill="#FFC93C" stroke={CONTOUR} strokeWidth="1.8" />
    </>
  ),
  lecons: (id) => (
    <>
      <defs>
        <Volume id={`${id}-rouge`} clair="#FF9A85" fonce="#D9472F" />
        <Volume id={`${id}-bleu`} clair="#8DB8FF" fonce="#2F6FDB" />
        <Volume id={`${id}-vert`} clair="#8EDCAE" fonce="#2F9A63" />
      </defs>
      <rect x="7" y="12" width="9" height="29" rx="2.5" fill={`url(#${id}-rouge)`} stroke={CONTOUR} strokeWidth="2.5" />
      <rect x="17.5" y="8" width="10" height="33" rx="2.5" fill={`url(#${id}-bleu)`} stroke={CONTOUR} strokeWidth="2.5" />
      <rect x="30" y="12" width="9" height="29" rx="2.5" fill={`url(#${id}-vert)`} stroke={CONTOUR} strokeWidth="2.5" transform="rotate(14 35 41)" />
      <path d="M9.5 18h4M20 14h5M20 34h5" stroke="#FFF4DD" strokeWidth="2" strokeLinecap="round" />
      <TraitAvecHalo d="M4 42.5h40" epaisseur={2.5} />
    </>
  ),
  medailles: (id) => (
    <>
      <defs>
        <Volume id={`${id}-or`} clair="#FFF0A8" fonce="#F2A814" />
      </defs>
      <path d="M14 5h8l5 14h-8z" fill="#4C8FF5" stroke={CONTOUR} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M34 5h-8l-5 14h8z" fill="#E8604C" stroke={CONTOUR} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="24" cy="30" r="13" fill={`url(#${id}-or)`} stroke={CONTOUR} strokeWidth="2.5" />
      <path d="m24 22.5 2.3 4.7 5.2.7-3.8 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.8-3.6 5.2-.7z" fill="#FFFBEF" stroke={CONTOUR} strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
  son: (id) => (
    <>
      <defs>
        <Volume id={`${id}-son`} clair="#8DB8FF" fonce="#2F6FDB" />
      </defs>
      <path d={HAUT_PARLEUR} fill={`url(#${id}-son)`} stroke={CONTOUR} strokeWidth="2.5" strokeLinejoin="round" />
      <TraitAvecHalo d="M30 18a8 8 0 0 1 0 12M35 13a15 15 0 0 1 0 22" epaisseur={3} />
    </>
  ),
  muet: (id) => (
    <>
      <defs>
        <Volume id={`${id}-muet`} clair="#C9D3E3" fonce="#8A97AD" />
      </defs>
      <path d={HAUT_PARLEUR} fill={`url(#${id}-muet)`} stroke={CONTOUR} strokeWidth="2.5" strokeLinejoin="round" />
      <TraitAvecHalo d="m30 19 10 10m0-10L30 29" epaisseur={3.2} />
    </>
  ),
  cadenas: (id) => (
    <>
      <defs>
        <Volume id={`${id}-cadenas`} clair="#FFE07A" fonce="#F2A814" />
      </defs>
      <path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke={CONTOUR} strokeWidth="7" strokeLinecap="round" />
      <path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#C9D3E3" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="9" y="21" width="30" height="21" rx="5" fill={`url(#${id}-cadenas)`} stroke={CONTOUR} strokeWidth="2.5" />
      <circle cx="24" cy="29.5" r="3" fill={CONTOUR} />
      <path d="M24 31v5" stroke={CONTOUR} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  retour: (id) => (
    <>
      <defs>
        <Volume id={`${id}-fleche`} clair="#8DB8FF" fonce="#2F6FDB" />
      </defs>
      <path
        d="M21 9 7 22.5a2 2 0 0 0 0 3L21 39a2 2 0 0 0 3.4-1.4V31H38a3 3 0 0 0 3-3v-8a3 3 0 0 0-3-3H24.4v-6.6A2 2 0 0 0 21 9z"
        fill={`url(#${id}-fleche)`}
        stroke={CONTOUR}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </>
  ),
};

/** Une icône dessinée de l'en-tête ou du dock : décorative, le libellé du bouton porte le sens. */
export function IconeDeLaNavigation({ icone }: { readonly icone: CleDIcone }) {
  const id = useId();
  return (
    <svg className="icone-de-la-navigation" viewBox="0 0 48 48" aria-hidden="true" focusable="false" data-icone={icone}>
      {DESSINS[icone](id)}
    </svg>
  );
}
