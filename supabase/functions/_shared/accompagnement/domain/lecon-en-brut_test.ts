import { assertEquals } from "@std/assert";
import { type Lecon, matiereDeCode, Niveau } from "../../catalogue/domain/index.ts";
import { sectionDeTest } from "../test_utils/sections-de-test.ts";
import { leconEnBrut } from "./lecon-en-brut.ts";
import { preparerUneLeconPersonnelle } from "./preparer-une-lecon-personnelle.ts";

function leconDeNumeration(): Omit<Lecon, "id"> {
  return preparerUneLeconPersonnelle(
    { texte: "chiffre des dizaines, chiffre des unités", niveau: Niveau.de("CE1"), matiere: matiereDeCode("maths") },
    [sectionDeTest({ id: "maths-ce1", matiere: "maths", niveaux: ["CE1"] })],
  ).lecon;
}

Deno.test("une leçon de numération se met en brut avec ses exercices classer puis bulles", () => {
  const brut = leconEnBrut(leconDeNumeration(), "x") as { exercices: { type: string }[] };

  assertEquals(brut.exercices.map((exercice) => exercice.type), ["classer", "bulles"]);
});
