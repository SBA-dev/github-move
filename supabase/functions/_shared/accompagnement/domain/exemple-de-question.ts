import type { ExerciceClasser, ExerciceConjugaison, ExerciceTrous } from "../../catalogue/domain/index.ts";
import type { ExerciceDesGenerateursLocaux } from "./contenu-de-lecon.ts";

const MARQUE_DE_TROU = "\uE000";

export function exempleDeQuestion(exercice: ExerciceDesGenerateursLocaux): string {
  switch (exercice.type) {
    case "dictee":
      return premier(exercice.mots).mot;
    case "classer":
      return exempleDeClassement(exercice);
    case "conjugaison":
      return exempleDeConjugaison(exercice);
    case "memoriser":
      return premier(exercice.vers);
    case "trous":
      return premiereCaseDeTrous(exercice);
    case "ordre":
      return `${exercice.elements.length} phrases à remettre dans l'ordre`;
    case "bulles":
      return premier(exercice.questions).question;
  }
}

function exempleDeClassement(exercice: ExerciceClasser): string {
  const { texte, groupe } = premier(exercice.items);
  const maison = exercice.groupes.find(({ id }) => id === groupe)?.nom ?? groupe;
  return `${texte} → ${maison}`;
}

function premiereCaseDeTrous(exercice: ExerciceTrous): string {
  const texte = exercice.segments
    .map((segment) => segment.type === "trou" ? MARQUE_DE_TROU : segment.texte)
    .join("");
  const phrases = texte.split(/(?<=[.!?])\s+|\n/);
  const avecTrou = phrases.find((phrase) => phrase.includes(MARQUE_DE_TROU)) ?? texte;
  return avecTrou.trim().replaceAll(MARQUE_DE_TROU, "…");
}

function exempleDeConjugaison(exercice: ExerciceConjugaison): string {
  const { pronom, forme } = premier(exercice.formes);
  return `${pronom} ${forme}`;
}

function premier<T>(elements: readonly T[]): T {
  const [element] = elements;
  if (element === undefined) throw new Error("Un exercice n'a aucun élément.");
  return element;
}
