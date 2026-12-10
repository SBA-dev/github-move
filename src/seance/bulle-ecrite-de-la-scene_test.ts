import { assertEquals } from "@std/assert";
import { largeurDeLaScene, laSceneMontreSaBulleEcrite } from "./bulle-ecrite-de-la-scene.ts";

Deno.test("Pendant une question, la scène se joue à la taille que la zone de parole lui réserve, pas à celle du petit dessin qu'elle remplace (#209)", () => {
  assertEquals(largeurDeLaScene("100px", 64), 100);
});

Deno.test("Sans taille réservée, la scène se joue à la taille du dessin du personnage guide (163.21)", () => {
  assertEquals(largeurDeLaScene("", 112), 112);
});

Deno.test("La taille réservée se lit même entourée d'espaces, comme la rend le navigateur", () => {
  assertEquals(largeurDeLaScene(" 64px", 112), 64);
});

Deno.test("Une scène de 100 px montre sa bulle écrite (163.21)", () => {
  assertEquals(laSceneMontreSaBulleEcrite(100), true);
});

Deno.test("Sous 100 px, la bulle écrite serait illisible : la scène n'en montre pas (163.21)", () => {
  assertEquals(laSceneMontreSaBulleEcrite(64), false);
  assertEquals(laSceneMontreSaBulleEcrite(80), false);
});
