import { useEcouteDUnChoix } from "../../voix/index.ts";

type Props = {
  /** Le choix tel qu'il est écrit : il nomme le bouton. */
  readonly texte: string;
  /** Ce que la voix dit, quand ce n'est pas l'écriture (une heure : « trois heures et quart » pour « 3 h 15 »). */
  readonly texteDit?: string;
  /** La question est réussie : le haut-parleur disparaît sans que les bulles bougent. */
  readonly cache?: boolean;
};

/** Le petit haut-parleur posé à côté d'une bulle ou d'une étiquette : il relit ce choix seul, sans y répondre. */
export function HautParleurDuChoix({ texte, texteDit, cache = false }: Props) {
  const ecouter = useEcouteDUnChoix();
  if (ecouter === undefined) return null;
  return (
    <button
      type="button"
      className="haut-parleur-du-choix"
      data-testid="haut-parleur-du-choix"
      data-cache={cache ? "true" : undefined}
      aria-label={`Écouter « ${texte} »`}
      onClick={() => ecouter(texteDit ?? texte)}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
        <path d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </button>
  );
}
