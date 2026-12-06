import type { EtapeDeLecon, Exercice } from "../../catalogue/domain/index.ts";

const NOMBRE_DE_MOTS_DU_TITRE = 3;

export type ContenuDeLecon = Readonly<{
  titre: string;
  etapes: readonly EtapeDeLecon[];
  exercices: readonly Exercice[];
}>;

export function titreAvecLesPremiers(debut: string, elements: string[]): string {
  const suite = elements.length > NOMBRE_DE_MOTS_DU_TITRE ? "…" : "";
  return `${debut} : ${elements.slice(0, NOMBRE_DE_MOTS_DU_TITRE).join(", ")}${suite}`;
}
