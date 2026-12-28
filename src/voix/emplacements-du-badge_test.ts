import { assertEquals } from "@std/assert";
import { EmplacementsDuBadge } from "./emplacements-du-badge.ts";

Deno.test("sans emplacement accroché, le badge n'a pas d'emplacement", () => {
  assertEquals(new EmplacementsDuBadge<string>().lire(), null);
});

Deno.test("le badge prend le dernier emplacement accroché", () => {
  const emplacements = new EmplacementsDuBadge<string>();
  emplacements.accrocher("séance");
  emplacements.accrocher("page de la leçon");
  assertEquals(emplacements.lire(), "page de la leçon");
});

Deno.test("l'écran qui part pendant que le suivant arrive ne retire pas l'emplacement du suivant", () => {
  const emplacements = new EmplacementsDuBadge<string>();
  const retirerLAncien = emplacements.accrocher("écran qui part");
  emplacements.accrocher("écran qui arrive");
  retirerLAncien();
  assertEquals(emplacements.lire(), "écran qui arrive");
});

Deno.test("retirer le seul emplacement laisse le badge sans emplacement, et prévient les abonnés", () => {
  const emplacements = new EmplacementsDuBadge<string>();
  let changements = 0;
  emplacements.abonner(() => changements++);
  const retirer = emplacements.accrocher("séance");
  retirer();
  assertEquals(emplacements.lire(), null);
  assertEquals(changements, 2);
});

Deno.test("un abonné désabonné n'est plus prévenu", () => {
  const emplacements = new EmplacementsDuBadge<string>();
  let changements = 0;
  const desabonner = emplacements.abonner(() => changements++);
  desabonner();
  emplacements.accrocher("séance");
  assertEquals(changements, 0);
});
