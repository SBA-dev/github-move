import type { CodeDeMatiere, Matiere } from "../../catalogue/domain/index.ts";
import { type EntreesDuJour, leconDuJour } from "./lecon-du-jour.ts";
import { matieresDuParcours } from "./parcours.ts";

/**
 * La matière que « Mon parcours » ouvre : celle que l'enfant a choisie, sinon celle de la leçon du jour (la même que
 * le bouton « Jouer »), sinon le français, sinon la première du parcours.
 */
export function matiereOuverteDuParcours(
  entrees: EntreesDuJour,
  choisie: CodeDeMatiere | undefined,
): Matiere | undefined {
  const { parcours } = entrees;
  if (!parcours) return undefined;
  const matieres = matieresDuParcours(parcours);
  const parCode = (code: CodeDeMatiere | undefined) => matieres.find((matiere) => matiere.code === code);
  const duJour = leconDuJour(entrees);
  return parCode(choisie) ?? parCode(duJour.genre === "aJouer" ? duJour.matiere.code : undefined) ??
    parCode("francais") ?? matieres[0];
}
