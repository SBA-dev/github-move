import { AucunExerciceChoisi, ExercicesPossiblesChanges } from "./erreurs.ts";
import type { LeconPreparee } from "./preparer-une-lecon-personnelle.ts";

export type ExerciceChoisi = Readonly<{ rang: number; type: string }>;

export class ExercicesChoisis {
  private constructor(readonly exercices: readonly ExerciceChoisi[]) {}

  static de(exercices: readonly ExerciceChoisi[]): ExercicesChoisis {
    if (exercices.length === 0) throw new AucunExerciceChoisi();
    return new ExercicesChoisis(exercices.map(({ rang, type }) => ({ rang, type })));
  }
}

export function retenirLesExercicesChoisis(preparee: LeconPreparee, choisis: ExercicesChoisis): LeconPreparee {
  const rangs = choisis.exercices.map(({ rang }) => rang);
  const tousDifferents = new Set(rangs).size === rangs.length;
  const tousConnus = choisis.exercices.every(({ rang, type }) =>
    preparee.exercicesPossibles[rang]?.exercice.type === type
  );
  if (!tousDifferents || !tousConnus) throw new ExercicesPossiblesChanges();
  const exercices = preparee.exercicesPossibles
    .filter(({ rang }) => rangs.includes(rang))
    .map(({ exercice }) => exercice);
  return { ...preparee, lecon: { ...preparee.lecon, exercices } };
}
