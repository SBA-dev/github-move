import { assertEquals } from "@std/assert";
import { pasDuChemin } from "./chemin-de-la-seance.ts";

Deno.test("au début de la séance, aucun pas n'est fait et le premier est le prochain pas (218, règle 1)", () => {
  assertEquals(pasDuChemin({ questionsReussies: 0, total: 3 }), ["prochain", "a-faire", "a-faire"]);
});

Deno.test("chaque question réussie remplit un pas, dans l'ordre du chemin (218, règle 2)", () => {
  assertEquals(pasDuChemin({ questionsReussies: 2, total: 4 }), ["fait", "fait", "prochain", "a-faire"]);
});

Deno.test("quand toutes les questions sont réussies, tous les pas sont faits et il n'y a plus de prochain pas", () => {
  assertEquals(pasDuChemin({ questionsReussies: 3, total: 3 }), ["fait", "fait", "fait"]);
});

Deno.test("une séance sans question n'a aucun pas", () => {
  assertEquals(pasDuChemin({ questionsReussies: 0, total: 0 }), []);
});

Deno.test("le chemin ne compte jamais plus de pas faits que de questions, ni moins que zéro", () => {
  assertEquals(pasDuChemin({ questionsReussies: 5, total: 2 }), ["fait", "fait"]);
  assertEquals(pasDuChemin({ questionsReussies: -1, total: 2 }), ["prochain", "a-faire"]);
});
