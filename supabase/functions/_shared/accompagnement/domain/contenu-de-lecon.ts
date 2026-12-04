import type {
  EtapeDeLecon,
  ExerciceBulles,
  ExerciceClasser,
  ExerciceConjugaison,
  ExerciceDictee,
  ExerciceMemoriser,
  ExerciceOrdre,
  ExerciceTrous,
} from "../../catalogue/domain/index.ts";

const NOMBRE_DE_MOTS_DU_TITRE = 3;

export type ExerciceDesGenerateursLocaux =
  | ExerciceDictee
  | ExerciceClasser
  | ExerciceConjugaison
  | ExerciceMemoriser
  | ExerciceTrous
  | ExerciceOrdre
  | ExerciceBulles;

export type ContenuDeLecon = Readonly<{
  titre: string;
  etapes: readonly EtapeDeLecon[];
  exercices: readonly ExerciceDesGenerateursLocaux[];
}>;

export function titreAvecLesPremiers(debut: string, elements: string[]): string {
  const suite = elements.length > NOMBRE_DE_MOTS_DU_TITRE ? "…" : "";
  return `${debut} : ${elements.slice(0, NOMBRE_DE_MOTS_DU_TITRE).join(", ")}${suite}`;
}
