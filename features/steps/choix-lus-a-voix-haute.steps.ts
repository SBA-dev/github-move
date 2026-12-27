// Story #216 : « tout lire à voix haute » coché d'avance au CP et au CE1, et un haut-parleur sur chaque bulle et
// chaque étiquette à poser, qui relit ce choix seul sans y répondre.
import { expect, type Page } from "@playwright/test";
import { Given, Then, When } from "./fixtures.ts";
import { bulle } from "./etapes-puis-exercices.steps.ts";
import { avancerJusquAuxChoix, demarrer } from "./exercices-a-choix.steps.ts";
import { formulaireDeCreation, pageCourante } from "./profils-enfants.steps.ts";
import type { Famille } from "../support/famille.ts";

const TOUT_LIRE = "Tout lire à voix haute";

async function formulaireDuNouvelEnfant(famille: Famille) {
  const formulaire = formulaireDeCreation(await pageCourante(famille));
  await expect(formulaire).toBeVisible();
  return formulaire;
}

function hautParleur(conteneur: Page, texte: string) {
  return conteneur.getByRole("button", { name: `Écouter « ${texte} »`, exact: true });
}

// --- Le formulaire « Ajouter un enfant »

When(/^Paul choisit la classe « (CP|CE1|CE2|CM1|CM2) » pour le nouvel enfant$/, async ({ famille }, classe: string) => {
  const formulaire = await formulaireDuNouvelEnfant(famille);
  await formulaire.getByLabel("Classe").selectOption({ label: classe });
});

Given(/^Paul a décoché « Tout lire à voix haute » pour le nouvel enfant de CP$/, async ({ famille }) => {
  const formulaire = await formulaireDuNouvelEnfant(famille);
  await formulaire.getByLabel("Classe").selectOption({ label: "CP" });
  const caseAcocher = formulaire.getByRole("checkbox", { name: TOUT_LIRE, exact: true });
  await expect(caseAcocher).toBeChecked();
  await caseAcocher.uncheck();
});

Then(/^la case « Tout lire à voix haute » du nouvel enfant est (cochée|décochée)$/, async ({ famille }, etat: string) => {
  const caseAcocher = (await formulaireDuNouvelEnfant(famille)).getByRole("checkbox", { name: TOUT_LIRE, exact: true });
  if (etat === "cochée") await expect(caseAcocher).toBeChecked();
  else await expect(caseAcocher).not.toBeChecked();
});

// --- Les haut-parleurs des bulles

Then(
  /^chacun des choix « ([^«»]+) », « ([^«»]+) », « ([^«»]+) » et « ([^«»]+) » a son haut-parleur$/,
  async ({ page }, a: string, b: string, c: string, d: string) => {
    await avancerJusquAuxChoix(page);
    const choix = page.getByTestId("choix-de-la-question");
    for (const texte of [a, b, c, d]) {
      const paire = choix.locator(".bulle-et-haut-parleur").filter({ hasText: texte });
      await expect(paire.getByTestId("choix")).toHaveText(texte);
      await expect(paire.getByRole("button", { name: `Écouter « ${texte} »`, exact: true })).toBeVisible();
    }
    await expect(choix.getByTestId("haut-parleur-du-choix")).toHaveCount(4);
  },
);

When(/^Léa touche le haut-parleur du choix « ([^«»]+) »$/, async ({ page }, texte: string) => {
  await avancerJusquAuxChoix(page);
  await hautParleur(page, texte).click();
});

Then(/^la question « ([^«»]+) » attend encore sa réponse$/, async ({ page }, question: string) => {
  await expect(page.getByTestId("question")).toHaveText(question);
  await expect(page.locator('[data-testid="choix"][data-ecarte="true"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="choix"][aria-disabled="true"]')).toHaveCount(0);
  await expect(bulle(page)).not.toHaveAttribute("data-nature", /encouragement|felicitation/);
});

Then(/^chaque haut-parleur et sa bulle se touchent du doigt sur au moins 44 px, sans se chevaucher$/, async ({ page }) => {
  await avancerJusquAuxChoix(page);
  await expect(page.getByTestId("haut-parleur-du-choix").first()).toBeVisible();
  const paires = await page.locator(".bulle-et-haut-parleur").all();
  expect(paires.length).toBeGreaterThan(0);
  for (const paire of paires) {
    const laBulle = await paire.getByTestId("choix").boundingBox();
    const leHautParleur = await paire.getByTestId("haut-parleur-du-choix").boundingBox();
    if (laBulle === null || leHautParleur === null) throw new Error("bulle ou haut-parleur invisible");
    for (const boite of [laBulle, leHautParleur]) {
      expect(boite.width).toBeGreaterThanOrEqual(44);
      expect(boite.height).toBeGreaterThanOrEqual(44);
    }
    const separes = leHautParleur.x >= laBulle.x + laBulle.width || leHautParleur.x + leHautParleur.width <= laBulle.x ||
      leHautParleur.y >= laBulle.y + laBulle.height || leHautParleur.y + leHautParleur.height <= laBulle.y;
    expect(separes, "le haut-parleur ne chevauche pas sa bulle").toBe(true);
  }
});

// --- Les haut-parleurs des étiquettes

When(/^Léa touche le haut-parleur de l'étiquette « ([^«»]+) »$/, async ({ page }, texte: string) => {
  await demarrer(page);
  await hautParleur(page, texte).click();
});

Then(/^l'étiquette « ([^«»]+) » attend encore d'être posée$/, async ({ page }, texte: string) => {
  const plateau = page.getByTestId("etiquettes-a-placer");
  await expect(plateau.getByRole("button", { name: texte, exact: true })).toBeVisible();
  await expect(page.getByTestId("etiquette-posee")).toHaveCount(0);
  await expect(bulle(page)).not.toHaveAttribute("data-nature", "encouragement");
});
