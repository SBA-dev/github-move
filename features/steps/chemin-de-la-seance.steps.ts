import { expect, type Locator, type Page } from "@playwright/test";
import { Then } from "./fixtures.ts";
import { recipient } from "./etapes-puis-exercices.steps.ts";
import { DELAI_DE_L_ATTENTE_MS, observer } from "./retours-animes-et-sonores.steps.ts";

// Story #218 : dans la barre du haut de la séance (#183), le chemin de la séance montre l'avancement sans chiffres à
// lire : un pas par question (`data-testid="pas-du-chemin"`, `data-etat` « fait », « prochain » ou « a-faire »), le pas
// gagné brille (`data-eclat`). Les lecteurs d'écran lisent toujours la barre de progression (`role="progressbar"`).
// Les phrases « la barre de progression … » de #97 et #183 lisent ce même chemin.

// --- Repères

function pas(page: Page): Locator {
  return page.getByTestId("pas-du-chemin");
}

function pasFaits(page: Page): Locator {
  return page.locator('[data-testid="pas-du-chemin"][data-etat="fait"]');
}

async function avancementsVus(page: Page): Promise<number[]> {
  const { vu } = await observer(page);
  return vu.filter((observe) => observe.startsWith("avancement:")).map((observe) => Number(observe.slice("avancement:".length)));
}

async function leCheminABrille(page: Page): Promise<void> {
  await expect.poll(async () => (await observer(page)).vu, { timeout: DELAI_DE_L_ATTENTE_MS }).toContain("eclat-du-chemin");
}

async function aucunEclatSurLeChemin(page: Page): Promise<void> {
  await expect(page.locator('[data-testid="pas-du-chemin"][data-eclat="true"]')).toHaveCount(0);
  expect((await observer(page)).vu.filter((vu) => vu === "eclat-du-chemin")).toEqual([]);
}

async function dureeDeLaTransition(page: Page): Promise<number> {
  const duree = await pas(page).first().evaluate((element) => getComputedStyle(element).transitionDuration);
  return Math.max(...duree.split(",").map((valeur) => Number.parseFloat(valeur)));
}

async function voirLesPasFaits(page: Page, faits: number, total: number): Promise<void> {
  await expect(pas(page)).toHaveCount(total);
  await expect(pasFaits(page)).toHaveCount(faits);
  await expect(recipient(page)).toHaveAttribute("data-questions-reussies", String(faits));
}

// --- Alors : ce que l'enfant voit

Then(/^(?:Léa|Tom) voit (?:toujours )?(\d+) pas faits? sur les (\d+) pas du chemin$/, async ({ page }, faits: string, total: string) => {
  await voirLesPasFaits(page, Number(faits), Number(total));
  // Les pas faits sont les premiers du chemin : le chemin se remplit dans l'ordre.
  const etats = await pas(page).evaluateAll((tous) => tous.map((element) => element.getAttribute("data-etat")));
  expect(etats.slice(0, Number(faits)).every((etat) => etat === "fait"), "les premiers pas sont faits").toBe(true);
});

Then(/^le premier pas du chemin est le prochain pas$/, async ({ page }) => {
  await expect(pas(page).first()).toHaveAttribute("data-etat", "prochain");
  await expect(page.locator('[data-testid="pas-du-chemin"][data-etat="prochain"]')).toHaveCount(1);
});

Then(/^Léa ne lit aucun chiffre dans la barre du haut$/, async ({ page }) => {
  const barreDuHaut = page.getByRole("banner");
  await expect(barreDuHaut).toBeVisible();
  await expect(barreDuHaut).not.toContainText(/\d/);
});

Then(/^les lecteurs d'écran lisent la barre de progression « (\d+) sur (\d+) »$/, async ({ page }, reussies: string, total: string) => {
  const barre = page.getByRole("progressbar", { name: "Avancement de la séance" });
  await expect(barre).toHaveCount(1);
  await expect(barre).toHaveAttribute("aria-valuemin", "0");
  await expect(barre).toHaveAttribute("aria-valuenow", String(reussies));
  await expect(barre).toHaveAttribute("aria-valuemax", String(total));
  await expect(barre).toHaveAttribute("aria-valuetext", `${reussies} sur ${total}`);
});

Then(/^le chemin avance d'un pas, qui brille$/, async ({ page }) => {
  await leCheminABrille(page);
  expect(new Set(await avancementsVus(page)).size, "le chemin a avancé").toBeGreaterThan(1);
  expect(await dureeDeLaTransition(page), "le pas se remplit en douceur").toBeGreaterThan(0);
});

Then(/^le chemin n'a jamais reculé$/, async ({ page }) => {
  const vus = await avancementsVus(page);
  expect(vus.length, "l'avancement a été observé").toBeGreaterThan(0);
  expect(vus.every((valeur, rang) => rang === 0 || valeur >= (vus[rang - 1] as number)), `avancements vus : ${vus.join(", ")}`).toBe(true);
});

Then(/^le pas fait a la couleur principale de l'univers$/, async ({ page }) => {
  await expect(pasFaits(page)).toHaveCount(1);
  const couleurs = () =>
    pasFaits(page).first().evaluate((element) => {
      const racine = element.closest(".application") ?? document.documentElement;
      const temoin = document.createElement("span");
      temoin.style.backgroundColor = getComputedStyle(racine).getPropertyValue("--principale").trim();
      document.body.append(temoin);
      const principale = getComputedStyle(temoin).backgroundColor;
      temoin.remove();
      return { fond: getComputedStyle(element).backgroundColor, principale };
    });
  expect((await couleurs()).principale, "l'univers pose une couleur principale").not.toBe("");
  // Le pas se remplit en douceur : on attend la fin de sa transition.
  await expect.poll(async () => {
    const { fond, principale } = await couleurs();
    return fond === principale;
  }).toBe(true);
});

Then(/^le chemin montre (\d+) pas faits? sur (\d+) d'un coup, sans briller$/, async ({ page }, faits: string, total: string) => {
  await voirLesPasFaits(page, Number(faits), Number(total));
  await aucunEclatSurLeChemin(page);
  expect(await dureeDeLaTransition(page), "le pas n'a aucune transition").toBe(0);
});

Then(/^Tom voit les (\d+) pas du chemin sur une seule ligne, dans la largeur de l'écran$/, async ({ page }, total: string) => {
  await expect(pas(page)).toHaveCount(Number(total));
  const largeur = page.viewportSize()?.width ?? 360;
  const boites = await pas(page).evaluateAll((tous) => tous.map((element) => element.getBoundingClientRect().toJSON() as DOMRect));
  const centres = boites.map((boite) => boite.y + boite.height / 2);
  expect(Math.max(...centres) - Math.min(...centres), "tous les pas sont sur la même ligne").toBeLessThan(10);
  expect(Math.min(...boites.map((boite) => boite.x)), "le premier pas est dans l'écran").toBeGreaterThanOrEqual(0);
  expect(Math.max(...boites.map((boite) => boite.x + boite.width)), "le dernier pas est dans l'écran").toBeLessThanOrEqual(largeur);
  expect(Math.min(...boites.map((boite) => boite.width)), "chaque pas reste visible").toBeGreaterThanOrEqual(4);
});

Then(/^la page ne défile pas de côté$/, async ({ page }) => {
  const debordement = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(debordement).toBeLessThanOrEqual(0);
});

// --- Phrases de #97 et #183 qui lisent la barre de progression : c'est le chemin de la séance

Then(/^la barre de progression n'avance pas$/, async ({ page }) => {
  await aucunEclatSurLeChemin(page);
  expect(new Set(await avancementsVus(page)).size, "le chemin n'a pas avancé").toBeLessThanOrEqual(1);
});

Then(/^la barre de progression avance d'un coup, sans éclat$/, async ({ page }) => {
  expect(new Set(await avancementsVus(page)).size).toBe(2);
  await aucunEclatSurLeChemin(page);
  expect(await dureeDeLaTransition(page), "le pas n'a aucune transition").toBe(0);
});
