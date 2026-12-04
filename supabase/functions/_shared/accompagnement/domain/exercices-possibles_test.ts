import { assertEquals, assertThrows } from "@std/assert";
import { Niveau } from "../../catalogue/domain/index.ts";
import { LeconImpossibleAPreparer } from "./erreurs.ts";
import { exempleDeQuestion } from "./exemple-de-question.ts";
import { type ExercicePossible, exercicesPossibles } from "./exercices-possibles.ts";
import type { FormeDuTexte } from "./forme-du-texte.ts";
import { TexteDuParent } from "./texte-du-parent.ts";

const CE1 = Niveau.de("CE1");
const CM1 = Niveau.de("CM1");

const LISTE_DE_MOTS = "chaton, maison, poisson, garçon";
const LISTE_DE_VERBES = "chanter, finir, prendre, manger";
const POESIE = [
  "Le vent souffle sur la colline",
  "La lune brille dans la nuit",
  "Les étoiles dansent et filent",
  "Le jour revient avec le bruit",
].join("\n");
const TEXTE_DOCUMENTAIRE = [
  "Les abeilles construisent des ruches.",
  "Les abeilles fabriquent du miel.",
  "Une reine pond beaucoup d'oeufs.",
  "Les ouvrières butinent les fleurs.",
  "Le miel nourrit toute la colonie.",
  "Ainsi, la ruche vit tout l'été.",
].join(" ");
const TEXTE_SUR_UN_METIER =
  "Le pompier travaille à la caserne. Il part vite quand on l'appelle, il éteint les incendies et il aide les gens en danger toute la journée.";
const TEXTE_SUR_LA_NUMERATION =
  "Chiffres et nombres, Classe des mille, Centaines de mille, Dizaines de mille, Unités de mille";

const FORMES_ET_TEXTES: ReadonlyArray<readonly [string, FormeDuTexte, string, Niveau]> = [
  ["liste de mots", "listeDeMots", LISTE_DE_MOTS, CE1],
  ["liste de verbes", "listeDeVerbes", LISTE_DE_VERBES, CE1],
  ["poésie", "poesie", POESIE, CE1],
  ["texte documentaire", "texteDocumentaire", TEXTE_DOCUMENTAIRE, CE1],
  ["texte sur un métier", "texteSurUnMetier", TEXTE_SUR_UN_METIER, CE1],
  ["texte sur la numération", "texteSurLaNumeration", TEXTE_SUR_LA_NUMERATION, CM1],
];

function possiblesDe(texte: string, forme: FormeDuTexte, niveau: Niveau = CE1): ExercicePossible[] {
  return exercicesPossibles(TexteDuParent.de(texte), forme, niveau);
}

function types(possibles: ExercicePossible[]): string[] {
  return possibles.map((possible) => possible.exercice.type);
}

function principaux(possibles: ExercicePossible[]): boolean[] {
  return possibles.map((possible) => possible.principal);
}

Deno.test("une liste de mots donne la dictée, principale, et « Mon texte », complémentaire", () => {
  const possibles = possiblesDe(LISTE_DE_MOTS, "listeDeMots");

  assertEquals(types(possibles), ["dictee", "memoriser"]);
  assertEquals(principaux(possibles), [true, false]);
  assertEquals(possibles[0].exercice.titre, "J'écris les mots");
  assertEquals(possibles[1].exercice.titre, "Mon texte");
});

Deno.test("« Mon texte » d'une liste de mots reprend les mots de la liste", () => {
  const [, monTexte] = possiblesDe(LISTE_DE_MOTS, "listeDeMots");

  assertEquals(monTexte.exercice.type === "memoriser" && monTexte.exercice.vers, [
    "chaton",
    "maison",
    "poisson",
    "garçon",
  ]);
});

Deno.test("une liste de verbes donne le classement et la conjugaison, principaux, et « Mon texte », complémentaire", () => {
  const possibles = possiblesDe(LISTE_DE_VERBES, "listeDeVerbes");

  assertEquals(types(possibles), ["classer", "conjugaison", "memoriser"]);
  assertEquals(principaux(possibles), [true, true, false]);
  assertEquals(possibles[2].exercice.titre, "Mon texte");
});

Deno.test("une poésie donne « mémoriser », principal, puis le texte à trous et l'ordre, complémentaires", () => {
  const possibles = possiblesDe(POESIE, "poesie");

  assertEquals(types(possibles), ["memoriser", "trous", "ordre"]);
  assertEquals(principaux(possibles), [true, false, false]);
  assertEquals(possibles[1].exercice.titre, "Les mots envolés");
  assertEquals(possibles[2].exercice.titre, "Dans l'ordre");
});

Deno.test("l'ordre complémentaire d'une poésie remet les vers dans l'ordre", () => {
  const [, , ordre] = possiblesDe(POESIE, "poesie");

  assertEquals(ordre.exercice.type === "ordre" && ordre.exercice.elements, POESIE.split("\n"));
});

Deno.test("l'exemple de question du texte à trous d'une poésie est le premier vers qui contient un trou, et lui seul", () => {
  const [, trous] = possiblesDe(POESIE, "poesie");
  if (trous.exercice.type !== "trous") {
    throw new Error("Le deuxième exercice possible d'une poésie est un texte à trous.");
  }
  const motsCaches = trous.exercice.motsAttendus;
  const versTroues = POESIE.split("\n")
    .filter((vers) => motsCaches.some((mot) => vers.split(/[^\p{L}]+/u).includes(mot)))
    .map((vers) => vers.replace(/\p{L}+/gu, (mot) => motsCaches.includes(mot) ? "…" : mot));

  assertEquals(exempleDeQuestion(trous.exercice), versTroues[0]);
});

Deno.test("un texte documentaire donne le texte à trous et l'ordre, principaux, et « Mon texte », complémentaire", () => {
  const possibles = possiblesDe(TEXTE_DOCUMENTAIRE, "texteDocumentaire");

  assertEquals(types(possibles), ["trous", "ordre", "memoriser"]);
  assertEquals(principaux(possibles), [true, true, false]);
  assertEquals(possibles[2].exercice.titre, "Mon texte");
});

Deno.test("un texte sur un métier de deux phrases donne le texte à trous, principal, et « Mon texte », complémentaire", () => {
  const possibles = possiblesDe(TEXTE_SUR_UN_METIER, "texteSurUnMetier");

  assertEquals(types(possibles), ["trous", "memoriser"]);
  assertEquals(principaux(possibles), [true, false]);
});

Deno.test("un texte sur la numération donne le classement et les bulles, principaux, sans « Mon texte »", () => {
  const possibles = possiblesDe(TEXTE_SUR_LA_NUMERATION, "texteSurLaNumeration", CM1);

  assertEquals(types(possibles), ["classer", "bulles"]);
  assertEquals(principaux(possibles), [true, true]);
});

Deno.test("sans exercice principal possible, « Mon texte » devient l'exercice principal", () => {
  const possibles = possiblesDe("Le chat dort sur le lit. Il est bien là.", "texteDocumentaire");

  assertEquals(types(possibles), ["memoriser"]);
  assertEquals(principaux(possibles), [true]);
  assertEquals(possibles[0].exercice.titre, "Mon texte");
});

Deno.test("une liste de mots tous écartés se replie sur « Mon texte », principal", () => {
  const possibles = possiblesDe("zoo@\nchat@\nlion@", "listeDeMots");

  assertEquals(types(possibles), ["memoriser"]);
  assertEquals(principaux(possibles), [true]);
});

Deno.test("un texte qui ne permet aucun exercice possible est impossible à préparer", () => {
  assertThrows(() => possiblesDe("Le chat dort.", "texteDocumentaire"), LeconImpossibleAPreparer);
});

Deno.test("« Mon texte » garde 12 lignes au plus", () => {
  const possibles = possiblesDe(
    Array.from({ length: 15 }, (_, i) => `zoo${i}@`).join("\n"),
    "listeDeMots",
  );

  assertEquals(possibles[0].exercice.type === "memoriser" && possibles[0].exercice.vers.length, 12);
});

for (const [nom, forme, texte, niveau] of FORMES_ET_TEXTES) {
  Deno.test(`les exercices possibles de la forme « ${nom} » sont rangés 0, 1, 2 dans l'ordre`, () => {
    const possibles = possiblesDe(texte, forme, niveau);

    assertEquals(possibles.map((possible) => possible.rang), possibles.map((_, rang) => rang));
  });

  Deno.test(`la forme « ${nom} » donne 3 exercices possibles au plus, de types tous différents`, () => {
    const possibles = possiblesDe(texte, forme, niveau);

    assertEquals(possibles.length <= 3, true);
    assertEquals(new Set(types(possibles)).size, possibles.length);
  });

  Deno.test(`la forme « ${nom} » a au moins un exercice possible principal`, () => {
    assertEquals(principaux(possiblesDe(texte, forme, niveau)).includes(true), true);
  });

  Deno.test(`l'exemple de question d'un exercice possible de la forme « ${nom} » vient de son exercice`, () => {
    const possibles = possiblesDe(texte, forme, niveau);

    assertEquals(
      possibles.map((possible) => possible.exempleDeQuestion),
      possibles.map((possible) => exempleDeQuestion(possible.exercice)),
    );
  });

  Deno.test(`les exercices possibles de la forme « ${nom} » sont les mêmes à chaque préparation`, () => {
    assertEquals(possiblesDe(texte, forme, niveau), possiblesDe(texte, forme, niveau));
  });
}

Deno.test("en maths, aucun exercice possible n'est une dictée, une conjugaison ni un exercice à mémoriser", () => {
  const possibles = possiblesDe(TEXTE_SUR_LA_NUMERATION, "texteSurLaNumeration", CM1);

  const interdits = types(possibles).filter((type) => ["dictee", "conjugaison", "memoriser"].includes(type));
  assertEquals(interdits, []);
});
