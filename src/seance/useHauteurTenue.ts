import { useLayoutEffect, useRef } from "react";

/**
 * Garde la hauteur qu'avait une zone avant que le personnage guide n'y apparaisse :
 * tant qu'il est là, la zone ne rétrécit pas sous cette hauteur, et l'exercice dessous ne bouge pas.
 */
export function useHauteurTenue(tenue: boolean) {
  const zone = useRef<HTMLDivElement>(null);
  const hauteurAvant = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (!tenue) hauteurAvant.current = zone.current?.offsetHeight;
  });
  return { zone, hauteurTenue: tenue ? hauteurAvant.current : undefined };
}
