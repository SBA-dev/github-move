import { createContext, useContext } from "react";

/** Relit un seul choix (bulle ou étiquette), en coupant ce qui se dit. Absent hors de l'application : pas de haut-parleur. */
export type EcouterUnChoix = (texteDit: string) => void;

export const ContexteDeLEcouteDUnChoix = createContext<EcouterUnChoix | undefined>(undefined);

export const useEcouteDUnChoix = () => useContext(ContexteDeLEcouteDUnChoix);
