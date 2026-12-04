import type {
  ExerciceBulles,
  ExerciceClasser,
  ExerciceConjugaison,
  ExerciceDictee,
  ExerciceMemoriser,
  ExerciceOrdre,
  ExerciceTrous,
} from "../../catalogue/domain/index.ts";

export type ExerciceDesGenerateursLocaux =
  | ExerciceDictee
  | ExerciceClasser
  | ExerciceConjugaison
  | ExerciceMemoriser
  | ExerciceTrous
  | ExerciceOrdre
  | ExerciceBulles;

export function exempleDeQuestion(exercice: ExerciceDesGenerateursLocaux): string {
  switch (exercice.type) {
    case "dictee":
      return exercice.mots[0].mot;
    case "classer":
      return exempleDeClassement(exercice);
    case "conjugaison":
      return `${exercice.formes[0].pronom} ${exercice.formes[0].forme}`;
    case "memoriser":
      return exercice.vers[0];
    case "trous":
      return premiereCaseDeTrous(exercice);
    case "ordre":
      return `${exercice.elements.length} phrases à remettre dans l'ordre`;
    case "bulles":
      return exercice.questions[0].question;
  }
}

function exempleDeClassement(exercice: ExerciceClasser): string {
  const [{ texte, groupe }] = exercice.items;
  const maison = exercice.groupes.find(({ id }) => id === groupe)?.nom ?? groupe;
  return `${texte} → ${maison}`;
}

function premiereCaseDeTrous(exercice: ExerciceTrous): string {
  const phrase = exercice.segments
    .map((segment) => segment.type === "trou" ? "…" : segment.texte)
    .join("");
  return phrase.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? phrase;
}
