import { assertEquals } from "@std/assert";
import { lireLecon, Niveau } from "../../catalogue/domain/index.ts";
import type { CodeDeMatiere, Lecon } from "../../catalogue/domain/index.ts";
import { Etoiles } from "./etoiles.ts";
import type { EntreesDuJour } from "./lecon-du-jour.ts";
import { matiereOuverteDuParcours } from "./matiere-ouverte-du-parcours.ts";

function lecon(id: string, matiere: CodeDeMatiere, ordre: number): Lecon {
  return lireLecon({
    id,
    matiere,
    niveau: "CE1",
    titre: `Titre de ${id}`,
    ordre,
    programme: { section: "section", citation: "citation" },
    exercices: [],
  });
}

const lecons = [lecon("fr-1", "francais", 1), lecon("ma-1", "maths", 1), lecon("sc-1", "sciences", 1)];

function entrees(options: { reussies?: string[]; derniere?: CodeDeMatiere } = {}): EntreesDuJour {
  return {
    parcours: {
      lecons,
      niveau: Niveau.de("CE1"),
      meilleuresEtoiles: new Map((options.reussies ?? []).map((id) => [id, Etoiles.de(1)] as [string, Etoiles])),
      leconsReussiesAuTestDeDepart: new Set(),
    },
    matiereDeLaDerniereSeance: options.derniere,
  };
}

Deno.test("sans matière choisie, « Mon parcours » s'ouvre sur la matière de la leçon du jour", () => {
  assertEquals(matiereOuverteDuParcours(entrees({ derniere: "francais" }), undefined)?.code, "maths");
  assertEquals(matiereOuverteDuParcours(entrees(), undefined)?.code, "francais");
  assertEquals(matiereOuverteDuParcours(entrees({ reussies: ["fr-1", "ma-1"] }), undefined)?.code, "sciences");
});

Deno.test("la matière choisie par l'enfant passe avant celle de la leçon du jour", () => {
  assertEquals(matiereOuverteDuParcours(entrees({ derniere: "francais" }), "francais")?.code, "francais");
});

Deno.test("une matière choisie absente du parcours est ignorée", () => {
  assertEquals(matiereOuverteDuParcours(entrees({ derniere: "francais" }), "anglais")?.code, "maths");
});

Deno.test("tout le parcours réussi, « Mon parcours » s'ouvre sur le français", () => {
  assertEquals(
    matiereOuverteDuParcours(entrees({ reussies: ["fr-1", "ma-1", "sc-1"], derniere: "francais" }), undefined)?.code,
    "francais",
  );
});

Deno.test("sans parcours connu, aucune matière n'est ouverte", () => {
  assertEquals(matiereOuverteDuParcours({ parcours: undefined }, undefined), undefined);
});
