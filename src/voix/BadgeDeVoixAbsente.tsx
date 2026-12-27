import { createContext, useCallback, useContext, useId, useState } from "react";

/** Pose le badge près de la bulle du personnage guide ; la fonction rendue le retire de cet endroit. */
export type PoserLeBadge = (emplacement: HTMLElement) => () => void;

export const ContexteDuBadgeDeVoixAbsente = createContext<PoserLeBadge>(() => () => {});

/** L'endroit, dans la zone de parole du personnage guide, où se pose le badge de voix absente (#220). Il ne prend aucune place. */
export function EmplacementDuBadgeDeVoixAbsente() {
  const poser = useContext(ContexteDuBadgeDeVoixAbsente);
  const accrocher = useCallback((element: HTMLSpanElement | null) => (element ? poser(element) : undefined), [poser]);
  return <span ref={accrocher} className="emplacement-du-badge-de-voix-absente" />;
}

type Props = {
  /** Le message de voix bloquée ou de voix indisponible, s'il y en a un. */
  readonly message: string | undefined;
};

/**
 * Sans voix, un petit badge remplace le bandeau : il ne décale rien, et le toucher ouvre le message (pour le parent).
 * Le message reste toujours dans la zone annoncée aux lecteurs d'écran, replié tant qu'on ne l'ouvre pas (#220).
 * Un nouveau message arrive replié.
 */
export function BadgeDeVoixAbsente({ message }: Props) {
  const [messageOuvert, setMessageOuvert] = useState<string | undefined>();
  const ouvert = message !== undefined && messageOuvert === message;
  const idDuMessage = useId();
  return (
    <div className="voix-absente">
      {message !== undefined && (
        <button
          type="button"
          className="badge-de-voix-absente"
          aria-label="Voix absente"
          aria-expanded={ouvert}
          aria-controls={idDuMessage}
          onClick={() => setMessageOuvert(ouvert ? undefined : message)}
        >
          <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
            <circle cx="16" cy="16" r="14.5" className="pastille-du-badge" />
            <path d="M8 13v6h4l5 4V9l-5 4H8z" fill="currentColor" />
            <path d="M20 13l6 6M26 13l-6 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
      )}
      <div
        role="status"
        id={idDuMessage}
        className={ouvert ? "message-de-voix-absente" : "message-de-voix-absente visuellement-cache"}
        data-ouvert={ouvert || undefined}
      >
        {message}
      </div>
    </div>
  );
}
