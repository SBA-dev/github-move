import type { Niveau } from "../../catalogue/domain/index.ts";
import type { ExerciceDesGenerateursLocaux } from "./contenu-de-lecon.ts";
import { exempleDeQuestion } from "./exemple-de-question.ts";
import type { FormeDuTexte } from "./forme-du-texte.ts";
import { type FormeSansNumeration, leconDuTexte, monTexte, trousEtOrdreDesVers } from "./generateurs-locaux.ts";
import type { TexteDuParent } from "./texte-du-parent.ts";

export type ExercicePossible = Readonly<{
  rang: number;
  exercice: ExerciceDesGenerateursLocaux;
  principal: boolean;
  exempleDeQuestion: string;
}>;

export function exercicesPossibles(texte: TexteDuParent, forme: FormeDuTexte, niveau: Niveau): ExercicePossible[] {
  const principaux = leconDuTexte(texte, forme, niveau).contenu.exercices;
  return [
    ...principaux.map((exercice) => ({ exercice, principal: true })),
    ...complementaires(texte, forme, principaux).map((exercice) => ({ exercice, principal: false })),
  ].map((possible, rang) => ({ rang, ...possible, exempleDeQuestion: exempleDeQuestion(possible.exercice) }));
}

function complementaires(
  texte: TexteDuParent,
  forme: FormeDuTexte,
  principaux: readonly ExerciceDesGenerateursLocaux[],
): ExerciceDesGenerateursLocaux[] {
  switch (forme) {
    case "texteSurLaNumeration":
      return [];
    case "poesie":
      return trousEtOrdreDesVers(texte);
    default:
      return principaux.some(({ type }) => type === "memoriser") ? [] : monTexteOuRien(texte, forme);
  }
}

function monTexteOuRien(texte: TexteDuParent, forme: FormeSansNumeration): ExerciceDesGenerateursLocaux[] {
  const repli = monTexte(texte, forme);
  return repli === undefined ? [] : [repli];
}
