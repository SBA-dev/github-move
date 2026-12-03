import { useLayoutEffect, useRef } from "react";

/**
 * Garde la hauteur qu'avait une zone avant que le personnage guide ne parle :
 * tant qu'il parle, la zone ne rétrécit pas sous cette hauteur (sa consigne est alors remplacée par sa parole), et l'exercice dessous ne bouge pas.
 */
export function useHauteurTenue(tenue: boolean) {
  const zone = useRef<HTMLDivElement>(null);
  const hauteurAvant = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (!tenue) hauteurAvant.current = zone.current?.offsetHeight;
  });
  return { zone, hauteurTenue: tenue ? hauteurAvant.current : undefined };
}
