import { assertEquals, assertThrows } from "@std/assert";
import { Niveau } from "../../catalogue/domain/index.ts";
import { sectionDeTest } from "../test_utils/sections-de-test.ts";
import { AucunExerciceChoisi, ExercicesPossiblesChanges } from "./erreurs.ts";
import { ExercicesChoisis, retenirLesExercicesChoisis } from "./exercices-choisis.ts";
import { type LeconPreparee, preparerUneLeconPersonnelle } from "./preparer-une-lecon-personnelle.ts";

const TEXTE_DOCUMENTAIRE = [
  "Les abeilles construisent des ruches.",
  "Les abeilles fabriquent du miel.",
  "Une reine pond beaucoup d'oeufs.",
  "Les ouvrières butinent les fleurs.",
  "Le miel nourrit toute la colonie.",
  "Ainsi, la ruche vit tout l'été.",
].join(" ");
const SECTIONS = [sectionDeTest({ id: "francais-ce1", niveaux: ["CE1"] })];

// Exercices possibles attendus : rang 0 trous, rang 1 ordre, rang 2 memoriser.
function leconPreparee(): LeconPreparee {
  return preparerUneLeconPersonnelle({ texte: TEXTE_DOCUMENTAIRE, niveau: Niveau.de("CE1") }, SECTIONS);
}

const types = (preparee: LeconPreparee) => preparee.lecon.exercices.map(({ type }) => type);

Deno.test("aucun exercice choisi est refusé", () => {
  assertThrows(() => ExercicesChoisis.de([]), AucunExerciceChoisi);
});

Deno.test("la leçon retenue ne garde que l'exercice choisi", () => {
  const retenue = retenirLesExercicesChoisis(leconPreparee(), ExercicesChoisis.de([{ rang: 1, type: "ordre" }]));

  assertEquals(types(retenue), ["ordre"]);
});

Deno.test("la leçon retenue garde les exercices dans l'ordre des exercices possibles, quel que soit l'ordre du choix", () => {
  const choix = ExercicesChoisis.de([{ rang: 2, type: "memoriser" }, { rang: 0, type: "trous" }]);

  const retenue = retenirLesExercicesChoisis(leconPreparee(), choix);

  assertEquals(types(retenue), ["trous", "memoriser"]);
});

Deno.test("la leçon retenue garde le contenu de l'exercice possible choisi", () => {
  const preparee = leconPreparee();

  const retenue = retenirLesExercicesChoisis(preparee, ExercicesChoisis.de([{ rang: 2, type: "memoriser" }]));

  assertEquals(retenue.lecon.exercices, [preparee.exercicesPossibles[2].exercice]);
});

Deno.test("le titre, les étapes, la section et la citation de la leçon ne changent pas avec le choix", () => {
  const preparee = leconPreparee();

  const retenue = retenirLesExercicesChoisis(preparee, ExercicesChoisis.de([{ rang: 2, type: "memoriser" }]));

  assertEquals(
    [retenue.lecon.titre, retenue.lecon.etapes, retenue.section, retenue.lecon.programme],
    [preparee.lecon.titre, preparee.lecon.etapes, preparee.section, preparee.lecon.programme],
  );
});

Deno.test("un rang qui n'existe pas parmi les exercices possibles est refusé", () => {
  const choix = ExercicesChoisis.de([{ rang: 3, type: "trous" }]);

  assertThrows(() => retenirLesExercicesChoisis(leconPreparee(), choix), ExercicesPossiblesChanges);
});

Deno.test("un rang choisi deux fois est refusé", () => {
  const choix = ExercicesChoisis.de([{ rang: 0, type: "trous" }, { rang: 0, type: "trous" }]);

  assertThrows(() => retenirLesExercicesChoisis(leconPreparee(), choix), ExercicesPossiblesChanges);
});

Deno.test("un type qui ne correspond pas à l'exercice possible de ce rang est refusé", () => {
  const choix = ExercicesChoisis.de([{ rang: 0, type: "ordre" }]);

  assertThrows(() => retenirLesExercicesChoisis(leconPreparee(), choix), ExercicesPossiblesChanges);
});
