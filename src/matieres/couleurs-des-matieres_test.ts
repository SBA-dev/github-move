import { assert, assertEquals } from "@std/assert";
import { toutesLesMatieres } from "../../supabase/functions/_shared/catalogue/domain/index.ts";
import { COULEURS_DES_MATIERES, habillageDeLaMatiere } from "./couleurs-des-matieres.ts";

// Story #217, règle R4 : chaque matière a sa couleur, la même dans tous les univers, avec un contraste suffisant.

const SURFACE_DES_CARTES = "#ffffff";
const CREME_DU_DESSIN = "#fff6e0";
const CONTRASTE_D_UN_TEXTE = 4.5;
const CONTRASTE_D_UN_DESSIN = 3;

function luminance(hexa: string): number {
  const [r, v, b] = [1, 3, 5].map((debut) => Number.parseInt(hexa.slice(debut, debut + 2), 16) / 255)
    .map((canal) => canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

function contraste(premiere: string, seconde: string): number {
  const [claire, sombre] = [luminance(premiere), luminance(seconde)].sort((a, b) => b - a);
  return (claire + 0.05) / (sombre + 0.05);
}

Deno.test("Chaque matière du Catalogue a sa propre couleur de matière", () => {
  const couleurs = toutesLesMatieres().map(({ code }) => COULEURS_DES_MATIERES[code]);
  assertEquals(new Set(couleurs).size, toutesLesMatieres().length);
});

for (const { code } of toutesLesMatieres()) {
  Deno.test(`La couleur de matière « ${code} » se lit sur la surface blanche des cartes, comme un texte`, () => {
    assert(contraste(COULEURS_DES_MATIERES[code], SURFACE_DES_CARTES) >= CONTRASTE_D_UN_TEXTE);
  });

  Deno.test(`Le dessin crème du pictogramme « ${code} » se détache de sa couleur de matière`, () => {
    assert(contraste(COULEURS_DES_MATIERES[code], CREME_DU_DESSIN) >= CONTRASTE_D_UN_DESSIN);
  });
}

Deno.test("L'habillage d'une matière pose sa couleur de matière, sans dépendre de l'univers (décision 217.1)", () => {
  assertEquals(habillageDeLaMatiere("maths"), { "--couleur-de-la-matiere": COULEURS_DES_MATIERES.maths });
});
