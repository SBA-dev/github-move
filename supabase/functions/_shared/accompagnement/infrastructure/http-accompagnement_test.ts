import { assertEquals, assertThrows } from "@std/assert";
import {
  AucuneSectionDuProgramme,
  AucunExerciceChoisi,
  ExercicesPossiblesChanges,
  LeconDeMathsImpossibleAPreparer,
  LeconPersonnelleIntrouvable,
  ParentNonRattache,
} from "../domain/erreurs.ts";
import { EntreeInvalide, lireLaCreation, lireLaSuppression, statutEtMessage } from "./http-accompagnement.ts";

const PROFIL = "3f2b8c1e-9d4a-4b6e-8f10-2a7c5e9d1b34";

Deno.test("le corps d'une création donne le profil, le texte, la classe et la matière facultative", () => {
  const creation = lireLaCreation({ profil: PROFIL, texte: "chaton, maison, poisson", niveau: "CE1", matiere: "emc" });

  assertEquals(creation.profil, PROFIL);
  assertEquals(creation.texte, "chaton, maison, poisson");
  assertEquals(creation.niveau.valeur, "CE1");
  assertEquals(creation.matiere?.code, "emc");
});

Deno.test("sans matière, la création n'en impose pas", () => {
  assertEquals(lireLaCreation({ profil: PROFIL, texte: "abc", niveau: "CP" }).matiere, undefined);
});

Deno.test("un corps de création mal formé est refusé", () => {
  const valide = { profil: PROFIL, texte: "abc", niveau: "CP" };
  assertThrows(() => lireLaCreation({ ...valide, profil: "pas-un-uuid" }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, texte: 12 }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, texte: "a".repeat(10001) }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, matiere: "danse" }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, niveau: "6e" }));
});

Deno.test("seul l'identifiant d'une leçon personnelle se supprime", () => {
  assertEquals(lireLaSuppression({ lecon: "perso-abc" }), { lecon: "perso-abc" });
  assertThrows(() => lireLaSuppression({ lecon: "ma-cp-calcul" }), EntreeInvalide);
  assertThrows(() => lireLaSuppression({}), EntreeInvalide);
});

Deno.test("les erreurs métier deviennent des codes HTTP : non rattaché et introuvable en 404, texte ou section en 400", () => {
  assertEquals(statutEtMessage(new ParentNonRattache()).statut, 404);
  assertEquals(statutEtMessage(new LeconPersonnelleIntrouvable()).statut, 404);
  assertEquals(statutEtMessage(new AucuneSectionDuProgramme()).statut, 400);
  assertEquals(statutEtMessage(new Error("autre")).statut, 500);
});

Deno.test("un texte de maths hors du tableau de numération est refusé en 400 avec son message", () => {
  const erreur = new LeconDeMathsImpossibleAPreparer();

  assertEquals(statutEtMessage(erreur), { statut: 400, message: erreur.message });
});

Deno.test("sans exercices choisis, la demande de création n'en a pas", () => {
  const creation = lireLaCreation({ profil: PROFIL, texte: "abc", niveau: "CP" });

  assertEquals(creation.exercicesChoisis, undefined);
});

Deno.test("les exercices choisis (rang et type) sont repris tels quels dans la demande de création", () => {
  const exercicesChoisis = [{ rang: 0, type: "qcm" }, { rang: 2, type: "ordre" }];

  const creation = lireLaCreation({ profil: PROFIL, texte: "abc", niveau: "CP", exercicesChoisis });

  assertEquals(creation.exercicesChoisis, exercicesChoisis);
});

Deno.test("des exercices choisis mal formés sont refusés", () => {
  const valide = { profil: PROFIL, texte: "abc", niveau: "CP" };
  const choix = { rang: 0, type: "qcm" };
  assertThrows(() => lireLaCreation({ ...valide, exercicesChoisis: "qcm" }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, exercicesChoisis: choix }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, exercicesChoisis: [] }), EntreeInvalide);
  assertThrows(
    () => lireLaCreation({ ...valide, exercicesChoisis: [choix, choix, choix, choix] }),
    EntreeInvalide,
  );
  assertThrows(() => lireLaCreation({ ...valide, exercicesChoisis: [{ rang: 1.5, type: "qcm" }] }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, exercicesChoisis: [{ rang: "0", type: "qcm" }] }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, exercicesChoisis: [{ rang: 3, type: "qcm" }] }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, exercicesChoisis: [{ rang: -1, type: "qcm" }] }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, exercicesChoisis: [{ rang: 0, type: 7 }] }), EntreeInvalide);
  assertThrows(() => lireLaCreation({ ...valide, exercicesChoisis: [{ rang: 0 }] }), EntreeInvalide);
});

Deno.test("aucun exercice choisi est refusé en 400 avec son message", () => {
  const erreur = new AucunExerciceChoisi();

  assertEquals(statutEtMessage(erreur), { statut: 400, message: erreur.message });
});

Deno.test("des exercices possibles qui ont changé sont refusés en 400 avec leur message", () => {
  const erreur = new ExercicesPossiblesChanges();

  assertEquals(statutEtMessage(erreur), { statut: 400, message: erreur.message });
});
