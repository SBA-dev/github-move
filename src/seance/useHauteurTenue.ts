import { useLayoutEffect, useRef, useState } from "react";

/**
 * Garde la hauteur qu'avait une zone avant que le personnage guide ne parle pendant une question :
 * tant qu'il parle, la zone ne rétrécit pas sous cette hauteur (sa consigne est alors remplacée par sa parole), et l'exercice dessous ne bouge pas.
 * La hauteur n'est mesurée que pendant la question, quand il se tait ; hors question, elle est oubliée (une mesure d'étape de leçon serait périmée).
 */
export function useHauteurTenue(dansUneQuestion: boolean, personnageParle: boolean) {
  const zone = useRef<HTMLDivElement>(null);
  const [hauteurAvant, setHauteurAvant] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (!dansUneQuestion) setHauteurAvant(undefined);
    else if (!personnageParle) setHauteurAvant(zone.current?.offsetHeight);
  });
  return { zone, hauteurTenue: dansUneQuestion && personnageParle ? hauteurAvant : undefined };
}
