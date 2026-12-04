import { assertEquals, assertThrows } from "@std/assert";
import { Niveau } from "../../catalogue/domain/index.ts";
import { NombreDuTableauInvalide } from "./erreurs.ts";
import { chiffreDuRang, NombreDuTableau, nombresDeLaLecon, nomDuRang, rangsDuNiveau } from "./tableau-de-numeration.ts";
import { TexteDuParent } from "./texte-du-parent.ts";

const cp = Niveau.de("CP");
const ce1 = Niveau.de("CE1");
const ce2 = Niveau.de("CE2");
const cm1 = Niveau.de("CM1");
const cm2 = Niveau.de("CM2");

function ecrits(nombres: NombreDuTableau[]): string[] {
  return nombres.map((nombre) => nombre.ecrit());
}

Deno.test("au CP, le tableau de numération a deux rangs : les unités et les dizaines", () => {
  assertEquals(rangsDuNiveau(cp), ["unites", "dizaines"]);
});

Deno.test("au CE1, la centaine s'ajoute aux rangs du CP", () => {
  assertEquals(rangsDuNiveau(ce1), ["unites", "dizaines", "centaines"]);
});

Deno.test("au CE2, les unités de mille s'ajoutent aux rangs du CE1", () => {
  assertEquals(rangsDuNiveau(ce2), ["unites", "dizaines", "centaines", "unitesDeMille"]);
});

Deno.test("au CM1, la classe des mille est complète : six rangs, de droite à gauche", () => {
  assertEquals(rangsDuNiveau(cm1), [
    "unites",
    "dizaines",
    "centaines",
    "unitesDeMille",
    "dizainesDeMille",
    "centainesDeMille",
  ]);
});

Deno.test("au CM2, le tableau de numération a les mêmes rangs qu'au CM1", () => {
  assertEquals(rangsDuNiveau(cm2), rangsDuNiveau(cm1));
});

Deno.test("chaque rang a son nom d'interface", () => {
  assertEquals(rangsDuNiveau(cm1).map(nomDuRang), [
    "unités",
    "dizaines",
    "centaines",
    "unités de mille",
    "dizaines de mille",
    "centaines de mille",
  ]);
});

Deno.test("le chiffre des dizaines de mille de 346 582 est 4", () => {
  const nombre = NombreDuTableau.de(346582, cm1);

  assertEquals(chiffreDuRang(nombre, "dizainesDeMille"), 4);
});

Deno.test("le chiffre des unités de 472 est 2", () => {
  const nombre = NombreDuTableau.de(472, ce1);

  assertEquals(chiffreDuRang(nombre, "unites"), 2);
});

Deno.test("un nombre de six chiffres s'écrit à la française, avec une espace entre les classes", () => {
  assertEquals(NombreDuTableau.de(346582, cm1).ecrit(), "346 582");
});

Deno.test("un nombre de quatre chiffres s'écrit avec une espace après les mille", () => {
  assertEquals(NombreDuTableau.de(4582, ce2).ecrit(), "4 582");
});

Deno.test("un nombre de trois chiffres s'écrit sans espace", () => {
  assertEquals(NombreDuTableau.de(472, ce1).ecrit(), "472");
});

Deno.test("un nombre du tableau garde sa valeur", () => {
  assertEquals(NombreDuTableau.de(472, ce1).valeur, 472);
});

Deno.test("un nombre à chiffres répétés n'est pas un nombre du tableau", () => {
  assertThrows(() => NombreDuTableau.de(455, ce1), NombreDuTableauInvalide);
});

Deno.test("un nombre d'un seul chiffre n'est pas un nombre du tableau", () => {
  assertThrows(() => NombreDuTableau.de(7, cp), NombreDuTableauInvalide);
});

Deno.test("un nombre qui a plus de chiffres que de rangs du niveau n'est pas un nombre du tableau", () => {
  assertThrows(() => NombreDuTableau.de(4582, ce1), NombreDuTableauInvalide);
});

Deno.test("un nombre négatif ou décimal n'est pas un nombre du tableau", () => {
  assertThrows(() => NombreDuTableau.de(-472, ce1), NombreDuTableauInvalide);
  assertThrows(() => NombreDuTableau.de(47.2, ce1), NombreDuTableauInvalide);
});

Deno.test("un nombre écrit par le parent est repris dans la leçon, puis complété par un nombre fixe du niveau", () => {
  const texte = TexteDuParent.de("Dans 472, quel est le chiffre des dizaines ?");

  assertEquals(ecrits(nombresDeLaLecon(texte, ce1)).slice(0, 1), ["472"]);
  assertEquals(nombresDeLaLecon(texte, ce1).length, 2);
});

Deno.test("deux nombres écrits par le parent suffisent, dans l'ordre du texte", () => {
  const texte = TexteDuParent.de("Range 8 105 puis 6 249, deux nombres de la classe des mille.");

  assertEquals(ecrits(nombresDeLaLecon(texte, cm1)), ["8 105", "6 249"]);
});

Deno.test("un nombre écrit sans espace est lu comme un nombre du tableau", () => {
  const texte = TexteDuParent.de("Le chiffre des centaines de 4582 et de 7031");

  assertEquals(ecrits(nombresDeLaLecon(texte, ce2)), ["4 582", "7 031"]);
});

Deno.test("la leçon ne garde que deux nombres du texte du parent", () => {
  const texte = TexteDuParent.de("Les nombres 472, 195, 803 et 261 du tableau de numération");

  assertEquals(ecrits(nombresDeLaLecon(texte, ce1)), ["472", "195"]);
});

Deno.test("les nombres du texte à chiffres répétés ou trop longs pour le niveau sont ignorés", () => {
  const texte = TexteDuParent.de("Tableau de numération : 455, 4582, 7 puis 619");

  assertEquals(ecrits(nombresDeLaLecon(texte, ce1)), ["619", "472"]);
});

Deno.test("sans nombre dans le texte, la leçon prend les deux nombres fixes du CM1", () => {
  const texte = TexteDuParent.de("Les centaines de mille et la classe des mille");

  assertEquals(ecrits(nombresDeLaLecon(texte, cm1)), ["346 582", "905 174"]);
});

Deno.test("sans nombre dans le texte, la leçon prend les deux nombres fixes du CM2", () => {
  const texte = TexteDuParent.de("Les centaines de mille et la classe des mille");

  assertEquals(ecrits(nombresDeLaLecon(texte, cm2)), ["346 582", "905 174"]);
});

Deno.test("sans nombre dans le texte, la leçon prend deux nombres fixes de trois chiffres au CE1", () => {
  const texte = TexteDuParent.de("Les unités, les dizaines et les centaines");

  assertEquals(ecrits(nombresDeLaLecon(texte, ce1)), ["472", "805"]);
});

Deno.test("sans nombre dans le texte, la leçon prend deux nombres fixes de quatre chiffres au CE2", () => {
  const texte = TexteDuParent.de("Les unités de mille dans le tableau de numération");

  assertEquals(ecrits(nombresDeLaLecon(texte, ce2)), ["4 582", "7 031"]);
});

Deno.test("sans nombre dans le texte, la leçon prend deux nombres fixes de deux chiffres au CP", () => {
  const texte = TexteDuParent.de("Les unités et les dizaines");

  assertEquals(ecrits(nombresDeLaLecon(texte, cp)), ["47", "92"]);
});

Deno.test("les nombres de la leçon sont toujours les mêmes pour une même demande", () => {
  const texte = TexteDuParent.de("Le tableau de numération avec 4 582");

  assertEquals(
    ecrits(nombresDeLaLecon(texte, ce2)),
    ecrits(nombresDeLaLecon(texte, ce2)),
  );
});

Deno.test("les nombres de la leçon ont tous des chiffres différents et autant de chiffres que de rangs quand ils sont fixes", () => {
  for (const niveau of [cp, ce1, ce2, cm1, cm2]) {
    const texte = TexteDuParent.de("Le tableau de numération");

    for (const nombre of nombresDeLaLecon(texte, niveau)) {
      const chiffres = nombre.ecrit().replace(/ /g, "");
      assertEquals(new Set(chiffres).size, chiffres.length);
      assertEquals(chiffres.length, rangsDuNiveau(niveau).length);
    }
  }
});

Deno.test("un nombre fixe du niveau déjà écrit par le parent n'est pas répété dans la leçon", () => {
  const texte = TexteDuParent.de("Dans 472, quel est le chiffre des dizaines ?");

  assertEquals(ecrits(nombresDeLaLecon(texte, ce1)), ["472", "805"]);
});

Deno.test("un nombre écrit avec une espace insécable est lu comme avec une espace simple", () => {
  const texte = TexteDuParent.de("Dans 346\u00A0582, quel est le chiffre des dizaines de mille ?");

  assertEquals(ecrits(nombresDeLaLecon(texte, cm1)), ["346 582", "905 174"]);
});

Deno.test("un nombre écrit avec une espace fine insécable est lu comme avec une espace simple", () => {
  const texte = TexteDuParent.de("Dans 346\u202F582, quel est le chiffre des dizaines de mille ?");

  assertEquals(ecrits(nombresDeLaLecon(texte, cm1)), ["346 582", "905 174"]);
});
