// Story #220 : sans voix (voix indisponible ou voix bloquée), un petit badge près de la bulle du personnage guide
// remplace le bandeau du message ; le toucher ouvre le message, qui reste annoncé aux lecteurs d'écran.
import { expect, type Locator, type Page } from "@playwright/test";
import { Then, When } from "./fixtures.ts";
import { avancerJusquAuxChoix } from "./exercices-a-choix.steps.ts";
import { preparerLeRepertoireDeTest } from "../support/voix-enregistree.ts";
import { ouvrirLaPageDeLaLeconDeTest, scenario } from "./voix.steps.ts";

const NOM_DU_BADGE = "Voix absente";
/** Un message replié reste dans la page pour les lecteurs d'écran, sans aucune surface visible. */
const TAILLE_D_UN_MESSAGE_REPLIE = 1;

type Boite = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

const placesNotees = new WeakMap<Page, Map<string, Boite>>();

function badge(page: Page): Locator {
  return page.getByRole("button", { name: NOM_DU_BADGE, exact: true });
}

function messageDuBadge(page: Page, cause: "voix indisponible" | "voix bloquée"): Locator {
  const texte = cause === "voix bloquée" ? "est bloquée par ce navigateur" : "ne peut pas lire cette phrase sur cet appareil";
  return page.getByRole("status").filter({ hasText: texte });
}

/** La bulle du personnage guide, la question, chaque bulle de choix et la barre d'action, chacune avec sa boîte. */
async function placesDesBulles(page: Page): Promise<Map<string, Boite>> {
  const places = new Map<string, Boite>();
  const reperes: [string, Locator][] = [
    ["question", page.getByTestId("question")],
    ["barre d'action", page.getByTestId("barre-d-action")],
    ...(await page.getByTestId("choix").all()).map((choix, i): [string, Locator] => [`choix ${i + 1}`, choix]),
  ];
  for (const [nom, repere] of reperes) {
    const boite = await repere.boundingBox();
    if (boite) places.set(nom, boite);
  }
  return places;
}

async function estReplie(message: Locator): Promise<boolean> {
  const boite = await message.boundingBox();
  return boite === null || (boite.width <= TAILLE_D_UN_MESSAGE_REPLIE && boite.height <= TAILLE_D_UN_MESSAGE_REPLIE);
}

// --- Quand

When(/^Léa ouvre la page de la leçon de test$/, async ({ page }) => {
  await preparerLeRepertoireDeTest(page);
  const etat = scenario(page);
  etat.ouvert = true;
  await ouvrirLaPageDeLaLeconDeTest(page, etat, etat.consigne.texte);
});

When(/^Léa touche (?:encore )?le badge de voix absente$/, async ({ page }) => {
  await badge(page).click();
});

// --- Alors

/** Le badge est posé dans la zone de parole du personnage guide ; la place des bulles est notée à ce moment-là. */
Then(/^Léa voit le badge de voix absente près de la bulle de Noisette$/, async ({ page }) => {
  await avancerJusquAuxChoix(page);
  await expect(page.locator(".guide-et-parole").getByRole("button", { name: NOM_DU_BADGE, exact: true })).toBeVisible();
  await expect(badge(page)).toHaveAttribute("aria-expanded", "false");
  placesNotees.set(page, await placesDesBulles(page));
});

Then(/^Léa voit le badge de voix absente$/, async ({ page }) => {
  await expect(badge(page)).toBeVisible();
});

Then(/^Léa voit un seul badge de voix absente$/, async ({ page }) => {
  await expect(badge(page)).toHaveCount(1);
  await expect(badge(page)).toBeVisible();
});

Then(/^Léa ne voit plus le badge de voix absente$/, async ({ page }) => {
  await expect(badge(page)).toHaveCount(0);
});

Then(/^le message de (voix indisponible|voix bloquée) est replié$/, async ({ page }, cause: "voix indisponible" | "voix bloquée") => {
  await expect(badge(page)).toHaveAttribute("aria-expanded", "false");
  await expect(messageDuBadge(page, cause)).toHaveCount(1);
  await expect.poll(() => estReplie(messageDuBadge(page, cause)), { message: "le message n'occupe aucune place visible" }).toBe(true);
});

Then(/^les lecteurs d'écran entendent « (.+) »$/, async ({ page }, message: string) => {
  const statut = page.getByRole("status").filter({ hasText: message });
  await expect(statut).toHaveCount(1);
  await expect(statut).not.toHaveAttribute("aria-hidden", "true");
});

Then(/^Léa lit le message « (.+) »$/, async ({ page }, message: string) => {
  const statut = page.getByRole("status").filter({ hasText: message });
  await expect(badge(page)).toHaveAttribute("aria-expanded", "true");
  await expect(statut).toBeVisible();
  await expect.poll(async () => !(await estReplie(statut)), { message: "le message ouvert se lit" }).toBe(true);
  await expect(statut).toBeInViewport({ ratio: 1 });
});

Then(/^aucune bulle ni la barre d'action n'a bougé$/, async ({ page }) => {
  const avant = placesNotees.get(page);
  if (!avant) throw new Error("La place des bulles n'a pas été notée : il manque « Léa voit le badge de voix absente près de la bulle de Noisette ».");
  expect(avant.size, "des bulles ont été notées").toBeGreaterThan(2);
  await expect.poll(async () => Object.fromEntries(await placesDesBulles(page))).toEqual(Object.fromEntries(avant));
});

Then(/^la question, toutes les bulles de choix et la barre d'action sont visibles sans défiler$/, async ({ page }) => {
  await expect(page.getByTestId("choix")).not.toHaveCount(0);
  await expect(page.getByTestId("question")).toBeInViewport({ ratio: 1 });
  for (const choix of await page.getByTestId("choix").all()) await expect(choix).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId("barre-d-action")).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => scrollY), "la page n'a pas défilé").toBe(0);
});

Then(/^le badge de voix absente se touche du doigt sur au moins 44 px$/, async ({ page }) => {
  const boite = await badge(page).boundingBox();
  expect(boite?.width ?? 0, "largeur du badge").toBeGreaterThanOrEqual(44);
  expect(boite?.height ?? 0, "hauteur du badge").toBeGreaterThanOrEqual(44);
});
