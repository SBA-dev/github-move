import { assertEquals, assertNotEquals, assertThrows } from "@std/assert";
import { matiereDeCode } from "../../catalogue/domain/index.ts";
import { LeconDeMathsImpossibleAPreparer } from "./erreurs.ts";
import { reconnaitreLaForme } from "./forme-du-texte.ts";
import { TexteDuParent } from "./texte-du-parent.ts";

function texteDeMots(sujet: string, nombreDeMots: number): TexteDuParent {
  const remplissage = Array.from({ length: nombreDeMots - 1 }, () => "beaucoup");
  return TexteDuParent.de([sujet, ...remplissage].join(" "));
}

Deno.test("une liste de noms courts est une liste de mots", () => {
  const texte = TexteDuParent.de("chaton, maison, poisson, garçon");

  assertEquals(reconnaitreLaForme(texte), "listeDeMots");
});

Deno.test("une liste de mots à l'infinitif est une liste de verbes", () => {
  const texte = TexteDuParent.de("chanter, finir, prendre, manger");

  assertEquals(reconnaitreLaForme(texte), "listeDeVerbes");
});

Deno.test("deux éléments seulement ne forment pas une liste", () => {
  const texte = TexteDuParent.de("chaton, maison");

  assertNotEquals(reconnaitreLaForme(texte), "listeDeMots");
});

Deno.test("des vers courts sur plusieurs lignes forment une poésie", () => {
  const texte = TexteDuParent.de(
    [
      "Le soleil se lève sur la colline",
      "Les oiseaux chantent dans le matin",
      "Le vent joue avec les feuilles",
      "La journée commence doucement",
    ].join("\n"),
  );

  assertEquals(reconnaitreLaForme(texte), "poesie");
});

Deno.test("un paragraphe de phrases longues est un texte documentaire", () => {
  const texte = TexteDuParent.de(
    "Les abeilles vivent dans une ruche où chacune a un rôle précis pour toute la colonie pendant l'été. " +
      "Elles récoltent le nectar des fleurs et le transforment lentement en miel que la colonie conserve pour l'hiver. " +
      "Au printemps, la reine pond des milliers d'oeufs dans les alvéoles construites avec de la cire.",
  );

  assertEquals(reconnaitreLaForme(texte), "texteDocumentaire");
});

Deno.test("un texte de plus de 25 mots qui parle d'un pompier est un texte sur un métier", () => {
  const texte = texteDeMots("pompier", 30);

  assertEquals(reconnaitreLaForme(texte), "texteSurUnMetier");
});

Deno.test("un texte de 20 mots qui parle d'un pompier n'est pas un texte sur un métier", () => {
  const texte = texteDeMots("pompier", 20);

  assertNotEquals(reconnaitreLaForme(texte), "texteSurUnMetier");
});

Deno.test("un texte de 25 mots exactement n'est pas un texte sur un métier", () => {
  const texte = texteDeMots("pompier", 25);

  assertNotEquals(reconnaitreLaForme(texte), "texteSurUnMetier");
});

Deno.test("le métier est reconnu malgré les accents et les majuscules", () => {
  const texte = texteDeMots("Médecin", 30);

  assertEquals(reconnaitreLaForme(texte), "texteSurUnMetier");
});

for (
  const mot of [
    "pompier",
    "policier",
    "policière",
    "médecin",
    "infirmier",
    "boulanger",
    "métier",
    "travaille",
  ]
) {
  Deno.test(`le mot « ${mot} » dans un texte de plus de 25 mots en fait un texte sur un métier`, () => {
    const texte = texteDeMots(mot, 30);

    assertEquals(reconnaitreLaForme(texte), "texteSurUnMetier");
  });
}

const ELEMENT_LONG = "le petit chat noir dort";

function versDeMots(nombreDeMots: number): string {
  return Array.from({ length: nombreDeMots }, () => "lune").join(" ");
}

Deno.test("une liste d'éléments de 2 ou 3 mots est une liste de mots", () => {
  const texte = TexteDuParent.de("le chat, la maison, un poisson rouge");

  assertEquals(reconnaitreLaForme(texte), "listeDeMots");
});

Deno.test("une liste dont 4 éléments sur 5 sont courts (80 % pile) n'est pas une liste de mots", () => {
  const texte = TexteDuParent.de(
    `chaton, maison, poisson, garçon, ${ELEMENT_LONG}`,
  );

  assertNotEquals(reconnaitreLaForme(texte), "listeDeMots");
});

Deno.test("une liste dont 5 éléments sur 6 sont courts (plus de 80 %) est une liste de mots", () => {
  const texte = TexteDuParent.de(
    `chaton, maison, poisson, garçon, fleur, ${ELEMENT_LONG}`,
  );

  assertEquals(reconnaitreLaForme(texte), "listeDeMots");
});

Deno.test("une liste avec voir et savoir est une liste de verbes", () => {
  const texte = TexteDuParent.de("voir, savoir, chanter, finir");

  assertEquals(reconnaitreLaForme(texte), "listeDeVerbes");
});

Deno.test("une liste dont 3 verbes sur 4 sont des verbes (75 %) est une liste de verbes", () => {
  const texte = TexteDuParent.de("chanter, finir, prendre, maison");

  assertEquals(reconnaitreLaForme(texte), "listeDeVerbes");
});

Deno.test("une liste dont 2 éléments sur 3 sont des verbes (66 %) est une liste de mots", () => {
  const texte = TexteDuParent.de("chanter, finir, maison");

  assertEquals(reconnaitreLaForme(texte), "listeDeMots");
});

Deno.test("3 vers de 12 mots forment une poésie", () => {
  const texte = TexteDuParent.de(
    [versDeMots(12), versDeMots(12), versDeMots(12)].join("\n"),
  );

  assertEquals(reconnaitreLaForme(texte), "poesie");
});

Deno.test("un vers de 13 mots fait un texte documentaire", () => {
  const texte = TexteDuParent.de(
    [versDeMots(12), versDeMots(13), versDeMots(12)].join("\n"),
  );

  assertEquals(reconnaitreLaForme(texte), "texteDocumentaire");
});

Deno.test("2 lignes courtes seulement ne forment pas une poésie", () => {
  const texte = TexteDuParent.de(
    ["Le soleil se lève", "Les oiseaux chantent"].join("\n"),
  );

  assertEquals(reconnaitreLaForme(texte), "texteDocumentaire");
});

const MATHS = matiereDeCode("maths");
const FRANCAIS = matiereDeCode("francais");
const TEXTE_DE_L_ISSUE =
  "Chiffres et nombres, Classe des mille, Centaines de mille, Dizaines de mille, Unités de mille";

Deno.test("en maths, un texte sur la classe des mille est un texte sur la numération", () => {
  const texte = TexteDuParent.de(TEXTE_DE_L_ISSUE);

  assertEquals(reconnaitreLaForme(texte, MATHS), "texteSurLaNumeration");
});

Deno.test("sans matière, un texte sur la classe des mille est un texte sur la numération", () => {
  const texte = TexteDuParent.de("classe des mille");

  assertEquals(reconnaitreLaForme(texte), "texteSurLaNumeration");
});

Deno.test("sans matière, la numération est testée avant les listes", () => {
  const texte = TexteDuParent.de("numération, rang, nombre, chiffre");

  assertEquals(reconnaitreLaForme(texte), "texteSurLaNumeration");
});

Deno.test("sans matière, la numération est testée avant le texte sur un métier", () => {
  const texte = TexteDuParent.de(`pompier ${versDeMots(30)} classe des unités`);

  assertEquals(reconnaitreLaForme(texte), "texteSurLaNumeration");
});

for (
  const indice of [
    "numération",
    "classe des mille",
    "classe des unités",
    "unité de mille",
    "unités de mille",
    "dizaine de mille",
    "dizaines de mille",
    "centaine de mille",
    "centaines de mille",
    "chiffre des",
  ]
) {
  Deno.test(`en maths, l'indice « ${indice} » en majuscules fait un texte sur la numération`, () => {
    const texte = TexteDuParent.de(`Voici ${indice.toUpperCase()} pour la leçon`);

    assertEquals(reconnaitreLaForme(texte, MATHS), "texteSurLaNumeration");
  });
}

Deno.test("en maths, une liste de mots n'est pas préparable", () => {
  const texte = TexteDuParent.de("chaton, maison, poisson, garçon");

  assertThrows(() => reconnaitreLaForme(texte, MATHS), LeconDeMathsImpossibleAPreparer);
});

Deno.test("en maths, doubles et moitiés n'est pas préparable", () => {
  const texte = TexteDuParent.de("doubles et moitiés");

  assertThrows(() => reconnaitreLaForme(texte, MATHS), LeconDeMathsImpossibleAPreparer);
});

Deno.test("en maths, les tables de 2 et de 5 ne sont pas préparables", () => {
  const texte = TexteDuParent.de("tables de 2 et de 5");

  assertThrows(() => reconnaitreLaForme(texte, MATHS), LeconDeMathsImpossibleAPreparer);
});

Deno.test("en maths, une dizaine ou une centaine suffit à parler de numération", () => {
  const texte = TexteDuParent.de("une dizaine, une centaine");

  assertEquals(reconnaitreLaForme(texte, MATHS), "texteSurLaNumeration");
});

Deno.test("sans matière, une dizaine d'oiseaux n'est pas un texte sur la numération", () => {
  const texte = TexteDuParent.de(
    "Une dizaine d'oiseaux se posent sur les branches du grand chêne et chantent ensemble pendant que le jour se lève.",
  );

  assertNotEquals(reconnaitreLaForme(texte), "texteSurLaNumeration");
});

Deno.test("en français, une dizaine d'oiseaux n'est pas un texte sur la numération", () => {
  const texte = TexteDuParent.de(
    "Une dizaine d'oiseaux se posent sur les branches du grand chêne et chantent ensemble pendant que le jour se lève.",
  );

  assertNotEquals(reconnaitreLaForme(texte, FRANCAIS), "texteSurLaNumeration");
});

Deno.test("en français, le texte sur la classe des mille garde la forme de liste de mots", () => {
  const texte = TexteDuParent.de("classe des mille, unités, rang, chiffre");

  assertEquals(reconnaitreLaForme(texte, FRANCAIS), "listeDeMots");
});

Deno.test("sans matière, une énumération n'est pas un texte sur la numération", () => {
  const texte = TexteDuParent.de("La virgule sépare les mots d'une énumération : pommes, poires, prunes.");

  assertNotEquals(reconnaitreLaForme(texte), "texteSurLaNumeration");
});

Deno.test("sans matière, un texte sur les dizaines de milliers est un texte sur la numération", () => {
  const texte = TexteDuParent.de("les dizaines de milliers");

  assertEquals(reconnaitreLaForme(texte), "texteSurLaNumeration");
});

Deno.test("sans matière, le chiffre des ventes n'est pas un texte sur la numération", () => {
  const texte = TexteDuParent.de("Le chiffre des ventes du marché a doublé.");

  assertNotEquals(reconnaitreLaForme(texte), "texteSurLaNumeration");
});

Deno.test("sans matière, le chiffre des dizaines est un texte sur la numération", () => {
  const texte = TexteDuParent.de("Quel est le chiffre des dizaines ?");

  assertEquals(reconnaitreLaForme(texte), "texteSurLaNumeration");
});
