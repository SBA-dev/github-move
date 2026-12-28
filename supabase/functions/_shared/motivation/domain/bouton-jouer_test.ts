import { assertEquals } from "@std/assert";
import { autresIdeesDuJour, boutonJouer, type EntreesDuBoutonJouer, paroleDuBoutonJouer } from "./bouton-jouer.ts";

const leconDuJour = { genre: "aJouer", lecon: "lecon-in", titre: "Le son in" } as const;

function entrees(modifs: Partial<EntreesDuBoutonJouer>): EntreesDuBoutonJouer {
  return {
    quete: { genre: "lecon", lecon: "lecon-in", titre: "Le son in" },
    leconDuJour,
    nombreDeQuestionsDues: 0,
    testDeDepartAProposer: false,
    ...modifs,
  };
}

// --- R1 : ce que fait « Jouer »

Deno.test("tant que le test de départ n'est pas fait, « Jouer » ouvre le test de départ, même avec une quête", () => {
  assertEquals(boutonJouer(entrees({ testDeDepartAProposer: true })), { genre: "testDeDepart" });
  assertEquals(
    boutonJouer(
      entrees({
        testDeDepartAProposer: true,
        quete: { genre: "revision", nombreDeQuestionsDues: 2 },
        nombreDeQuestionsDues: 2,
      }),
    ),
    { genre: "testDeDepart" },
  );
});

Deno.test("« Jouer » fait la quête de révision", () => {
  assertEquals(
    boutonJouer(entrees({ quete: { genre: "revision", nombreDeQuestionsDues: 3 }, nombreDeQuestionsDues: 3 })),
    { genre: "revision", nombreDeQuestionsDues: 3 },
  );
});

Deno.test("« Jouer » fait la quête de leçon", () => {
  assertEquals(boutonJouer(entrees({})), { genre: "lecon", lecon: "lecon-in", titre: "Le son in" });
});

Deno.test("la quête accomplie, « Jouer » propose la leçon du jour", () => {
  assertEquals(
    boutonJouer(entrees({ quete: { genre: "accomplie", quete: "revision" } })),
    { genre: "lecon", lecon: "lecon-in", titre: "Le son in" },
  );
});

Deno.test("la quête accomplie et tout le parcours réussi, « Jouer » ouvre « Mon parcours »", () => {
  assertEquals(
    boutonJouer(entrees({ quete: { genre: "accomplie", quete: "lecon" }, leconDuJour: { genre: "parcoursFini" } })),
    { genre: "parcours" },
  );
});

Deno.test("sans quête parce que tout le parcours est réussi, « Jouer » ouvre « Mon parcours »", () => {
  assertEquals(boutonJouer(entrees({ quete: { genre: "aucune" }, leconDuJour: { genre: "parcoursFini" } })), {
    genre: "parcours",
  });
});

Deno.test("sans quête mais avec une leçon du jour (file de révision illisible), « Jouer » propose la leçon du jour", () => {
  assertEquals(
    boutonJouer(entrees({ quete: { genre: "sansQuete" }, nombreDeQuestionsDues: undefined })),
    { genre: "lecon", lecon: "lecon-in", titre: "Le son in" },
  );
});

Deno.test("sans aucune leçon pour la classe ni quête, il n'y a pas de bouton « Jouer »", () => {
  assertEquals(
    boutonJouer(entrees({ quete: { genre: "sansQuete" }, leconDuJour: { genre: "aucuneLeconPourTaClasse" } })),
    undefined,
  );
  assertEquals(boutonJouer(entrees({ quete: { genre: "sansQuete" }, leconDuJour: { genre: "inconnue" } })), undefined);
});

// --- R2 : ce que dit le personnage guide

Deno.test("le personnage guide dit ce que fait « Jouer »", () => {
  const cas: [Partial<EntreesDuBoutonJouer>, string | undefined][] = [
    [
      { testDeDepartAProposer: true },
      "Ta quête du jour : un petit jeu de questions, pour commencer au bon endroit. On y va ?",
    ],
    [
      { quete: { genre: "revision", nombreDeQuestionsDues: 3 }, nombreDeQuestionsDues: 3 },
      "Ta quête du jour : réviser 3 petites erreurs des jours passés. On y va ?",
    ],
    [{}, "Ta quête du jour : la leçon « Le son in ». On y va ?"],
    [
      { quete: { genre: "accomplie", quete: "revision" } },
      "Ta quête du jour est accomplie. On continue avec la leçon « Le son in » ?",
    ],
    [
      { quete: { genre: "accomplie", quete: "lecon" }, leconDuJour: { genre: "parcoursFini" } },
      "Ta quête du jour est accomplie. On rejoue une leçon pour gagner des étoiles ?",
    ],
    [
      { quete: { genre: "aucune" }, leconDuJour: { genre: "parcoursFini" } },
      "On rejoue une leçon pour gagner des étoiles ?",
    ],
    [{ quete: { genre: "sansQuete" }, nombreDeQuestionsDues: undefined }, "On découvre la leçon « Le son in » ?"],
    [{ quete: { genre: "sansQuete" }, leconDuJour: { genre: "aucuneLeconPourTaClasse" } }, undefined],
  ];
  for (const [modifs, parole] of cas) assertEquals(paroleDuBoutonJouer(entrees(modifs)), parole);
});

// --- R3 : les autres idées, sous « Autre chose »

Deno.test("les autres idées ne répètent pas ce que fait « Jouer »", () => {
  assertEquals(autresIdeesDuJour(entrees({})), []);
  assertEquals(
    autresIdeesDuJour(entrees({ quete: { genre: "revision", nombreDeQuestionsDues: 3 }, nombreDeQuestionsDues: 3 })),
    ["leconDuJour"],
  );
});

Deno.test("avec le test de départ à faire, les autres idées gardent « À revoir » puis la leçon du jour", () => {
  assertEquals(
    autresIdeesDuJour(
      entrees({
        testDeDepartAProposer: true,
        quete: { genre: "revision", nombreDeQuestionsDues: 2 },
        nombreDeQuestionsDues: 2,
      }),
    ),
    ["revision", "leconDuJour"],
  );
});

Deno.test("sans leçon à jouer ni question due, il n'y a pas d'autre idée", () => {
  assertEquals(autresIdeesDuJour(entrees({ quete: { genre: "aucune" }, leconDuJour: { genre: "parcoursFini" } })), []);
});
