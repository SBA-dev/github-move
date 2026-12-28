import { expect, type Page } from "@playwright/test";
import { boutonJouer, deplierLesAutresIdees, laisserLAccueilSeCalculer, surLAccueilDeLea } from "./aujourd-hui.steps.ts";
import { etat, leconDeTitre } from "./etapes-puis-exercices.steps.ts";
import { Then, When } from "./fixtures.ts";

// Story #215 : l'accueil n'a qu'un grand bouton « Jouer » ; le reste est replié sous « Autre chose ».
// La bibliothèque de test de l'accueil de #29 est servie ; les séances de Léa se jouent par l'interface.

const DELAI_DU_CALCUL_MS = 20_000;

const accueil = (page: Page) => page.getByRole("region", { name: /^Accueil de / });
const quete = (page: Page) => accueil(page).getByTestId("quete-du-jour");
const parole = (page: Page) => quete(page).getByTestId("proposition-de-la-quete");
const autreChose = (page: Page) => accueil(page).getByRole("button", { name: "Autre chose", exact: true });
const autresIdees = (page: Page) => accueil(page).getByTestId("autres-idees");
const dock = (page: Page) => page.getByRole("navigation", { name: "Mes écrans", exact: true });

async function verifierLeBouton(page: Page, action: string, paroleAttendue?: string): Promise<void> {
  await surLAccueilDeLea(page);
  await expect(boutonJouer(page, action)).toBeVisible({ timeout: DELAI_DU_CALCUL_MS });
  if (paroleAttendue !== undefined) await expect(parole(page)).toHaveText(paroleAttendue);
}

// --- Ce que fait « Jouer »

Then(/^« Jouer » propose le test de départ, avec « ([^«»]+) »$/, async ({ page }, texte: string) => {
  await verifierLeBouton(page, "testDeDepart", texte);
});

Then(/^« Jouer » propose la séance de révision$/, async ({ page }) => {
  await verifierLeBouton(page, "revision");
});

Then(/^« Jouer » propose « Mon parcours », avec « ([^«»]+) »$/, async ({ page }, texte: string) => {
  await verifierLeBouton(page, "parcours", texte);
});

Then(/^« Jouer » ouvre la leçon « ([^«»]+) », avec « ([^«»]+) »$/, async ({ page }, titre: string, matiere: string) => {
  await verifierLeBouton(page, "lecon");
  await expect(quete(page).getByTestId("titre-de-la-lecon-du-jour")).toHaveText(titre);
  await expect(quete(page).getByTestId("matiere-de-la-lecon-du-jour")).toHaveText(matiere);
});

Then(
  /^l'accueil de Léa dit la quête du jour accomplie, puis propose de continuer avec la leçon « ([^«»]+) »$/,
  async ({ page }, titre: string) => {
    await verifierLeBouton(page, "lecon", `Ta quête du jour est accomplie. On continue avec la leçon « ${titre} » ?`);
    await expect(quete(page)).toHaveAttribute("data-etat", "accomplie");
  },
);

Then(/^l'accueil de Léa ne montre qu'un seul bouton « Jouer »$/, async ({ page }) => {
  await expect(boutonJouer(page)).toHaveCount(1);
  await expect(accueil(page).getByRole("button", { name: "Commencer", exact: true })).toHaveCount(0);
  await expect(accueil(page).getByRole("button", { name: /Mon test de départ/ })).toHaveCount(0);
});

Then(/^l'accueil de Léa ne montre pas de bouton « Jouer »$/, async ({ page }) => {
  await laisserLAccueilSeCalculer(page);
  await expect(boutonJouer(page)).toHaveCount(0);
  await expect(autreChose(page)).toHaveCount(0);
});

When(/^Léa touche « Jouer » sur son accueil$/, async ({ page }) => {
  await surLAccueilDeLea(page);
  await expect(boutonJouer(page)).toBeVisible({ timeout: DELAI_DU_CALCUL_MS });
  const titre = await quete(page).getByTestId("titre-de-la-lecon-du-jour").textContent({ timeout: 1_000 }).catch(() => null);
  if (titre) etat(page).courante = leconDeTitre(page, titre);
  await boutonJouer(page).click();
});

Then(/^Léa est toujours sur son accueil$/, async ({ page }) => {
  await laisserLAccueilSeCalculer(page);
  await expect(accueil(page)).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Le son in", exact: true })).toHaveCount(0);
});

// --- Les autres idées

Then(/^l'accueil de Léa montre « Jouer » puis « Autre chose »$/, async ({ page }) => {
  await surLAccueilDeLea(page);
  await expect(quete(page).getByRole("button")).toHaveText(["Jouer", "Autre chose"], { timeout: DELAI_DU_CALCUL_MS });
});

Then(/^les autres idées de l'accueil de Léa sont repliées$/, async ({ page }) => {
  await expect(autreChose(page)).toHaveAttribute("aria-expanded", "false", { timeout: DELAI_DU_CALCUL_MS });
  await expect(autresIdees(page)).toBeHidden();
  await expect(accueil(page).getByTestId("objectif-du-jour")).toBeHidden();
  await expect(accueil(page).getByTestId("tuile-de-matiere").first()).toBeHidden();
});

When(/^Léa touche de nouveau « Autre chose »$/, async ({ page }) => {
  await expect(autreChose(page)).toHaveAttribute("aria-expanded", "true");
  await autreChose(page).click();
});

Then(/^les autres idées de l'accueil de Léa ne proposent ni « Commencer » ni la tuile « À revoir »$/, async ({ page }) => {
  await deplierLesAutresIdees(page);
  await expect(accueil(page).getByTestId("objectif-du-jour")).toBeVisible({ timeout: DELAI_DU_CALCUL_MS });
  await expect(autresIdees(page).getByRole("button", { name: "Commencer", exact: true })).toHaveCount(0);
  await expect(autresIdees(page).getByTestId("tuile-du-jour")).toHaveCount(0);
});

// --- « Mon parcours »

Then(/^« Mon parcours » est ouvert sur l'onglet « ([^«»]+) »$/, async ({ page }, matiere: string) => {
  await expect(page.getByRole("heading", { level: 2, name: "Mon parcours", exact: true })).toBeVisible();
  await expect(page.getByRole("tab", { name: matiere, exact: true })).toHaveAttribute("aria-selected", "true", { timeout: DELAI_DU_CALCUL_MS });
});

// --- Petit écran, lecteur d'écran

Then(/^« Jouer » est visible sans défiler, au-dessus du dock$/, async ({ page }) => {
  await surLAccueilDeLea(page);
  await expect(boutonJouer(page)).toBeVisible({ timeout: DELAI_DU_CALCUL_MS });
  expect(await page.evaluate(() => scrollY), "la page n'a pas défilé").toBe(0);
  const bouton = await boutonJouer(page).boundingBox();
  const barre = await dock(page).boundingBox();
  const hauteur = page.viewportSize()?.height ?? 0;
  expect(bouton, "« Jouer » a une boîte").not.toBeNull();
  expect(barre, "le dock a une boîte").not.toBeNull();
  expect((bouton?.y ?? 0) + (bouton?.height ?? 0), "« Jouer » finit au-dessus du dock").toBeLessThanOrEqual(barre?.y ?? 0);
  expect(bouton?.y ?? -1, "« Jouer » commence dans l'écran").toBeGreaterThanOrEqual(0);
  expect(barre?.y ?? hauteur, "le dock est dans l'écran").toBeLessThanOrEqual(hauteur);
});

Then(/^les lecteurs d'écran annoncent « Jouer », décrit par la quête du jour de la leçon « ([^«»]+) »$/, async ({ page }, titre: string) => {
  await surLAccueilDeLea(page);
  await expect(boutonJouer(page)).toBeVisible({ timeout: DELAI_DU_CALCUL_MS });
  await expect(boutonJouer(page)).toHaveAccessibleName("Jouer");
  await expect(boutonJouer(page)).toHaveAccessibleDescription(`Ta quête du jour : la leçon « ${titre} ». On y va ?`);
});

Then(/^les lecteurs d'écran annoncent que « Autre chose » déplie les autres idées, repliées$/, async ({ page }) => {
  await expect(autreChose(page)).toHaveAttribute("aria-expanded", "false");
  const cible = await autreChose(page).getAttribute("aria-controls");
  expect(cible, "« Autre chose » désigne les autres idées").toBe(await autresIdees(page).getAttribute("id"));
});
