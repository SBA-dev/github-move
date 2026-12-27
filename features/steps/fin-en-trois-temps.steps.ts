import { expect, type Page } from "@playwright/test";
import { Then, When } from "./fixtures.ts";
import { attendreLaFinDeLaSeance } from "./etoiles-et-fin-de-seance.steps.ts";
import { boutonSuiteDuTemps, carteDeLaFin, ecranDeFinDeSeance, passerALaSuiteDeLaFin } from "../support/temps-de-la-fin.ts";

// Story #219 : fin de séance en 3 temps (aides communes : features/support/temps-de-la-fin.ts).

const DELAI_DE_LA_FIN_MS = 30_000;

const NOMS_DES_CARTES: Readonly<Record<string, string>> = { "de la cabane": "cabane", "de la tenue": "tenue", "de l'épisode": "episode" };

async function attendreSuite(page: Page): Promise<void> {
  await attendreLaFinDeLaSeance(page);
  await expect(boutonSuiteDuTemps(page)).toBeVisible({ timeout: DELAI_DE_LA_FIN_MS });
}

/** Les boutons visibles de la fin, sans « Réécouter » (la parole du personnage guide reste sous les temps). */
async function boutonsVisiblesDeLaFin(page: Page): Promise<string[]> {
  return await ecranDeFinDeSeance(page).getByRole("button").evaluateAll((boutons) =>
    boutons
      .filter((bouton) => (bouton as HTMLElement).offsetParent !== null && bouton.textContent?.trim() !== "Réécouter")
      .map((bouton) => bouton.textContent?.trim() ?? "")
  );
}

async function attendreLeTemps(page: Page, temps: string): Promise<void> {
  await expect(ecranDeFinDeSeance(page)).toHaveAttribute("data-temps", temps, { timeout: DELAI_DE_LA_FIN_MS });
}

// --- Quand

When(/^Léa choisit « Suite » à la fin de la séance$/, async ({ page }) => {
  await attendreSuite(page);
  await boutonSuiteDuTemps(page).click();
});

When(/^Léa passe à la suite de la fin de la séance( au clavier)?$/, async ({ page }, auClavier?: string) => {
  await attendreLaFinDeLaSeance(page);
  await passerALaSuiteDeLaFin(page, { auClavier: auClavier !== undefined });
});

When(/^Léa attend 3 secondes à la fin de la séance$/, async ({ page }) => {
  if ((await ecranDeFinDeSeance(page).getAttribute("data-temps")) !== "suite") await attendreSuite(page);
  await page.waitForTimeout(3_000);
});

// --- Alors : temps 1

Then(/^les étoiles de la fin tiennent entières dans l'écran, sans défiler$/, async ({ page }) => {
  await attendreSuite(page);
  const etoiles = ecranDeFinDeSeance(page).getByTestId("etoiles-dessinees");
  await expect(etoiles).toHaveAttribute("data-etat", "affichees");
  const position = await etoiles.evaluate((element) => {
    const boite = element.getBoundingClientRect();
    return { haut: boite.top, bas: boite.bottom, hauteurDeLEcran: window.innerHeight, defilement: window.scrollY };
  });
  expect(position.defilement, "la page n'a pas défilé").toBe(0);
  expect(position.haut, "le haut des étoiles est dans l'écran").toBeGreaterThanOrEqual(0);
  expect(position.bas, "le bas des étoiles est dans l'écran").toBeLessThanOrEqual(position.hauteurDeLEcran);
});

Then(/^la fin de la séance ne propose que « Suite »$/, async ({ page }) => {
  await attendreSuite(page);
  expect(await boutonsVisiblesDeLaFin(page)).toEqual(["Suite"]);
});

Then(/^la fin de la séance montre toujours les étoiles$/, async ({ page }) => {
  await expect(ecranDeFinDeSeance(page)).toHaveAttribute("data-temps", "etoiles");
  await expect(ecranDeFinDeSeance(page).getByTestId("etoiles-dessinees")).toBeVisible();
});

// --- Alors : temps 2

Then(
  /^la fin de la séance montre seulement la carte (de la cabane|de la tenue|de l'épisode)(?:, avec le dessin du tapis tout doux)?$/,
  async ({ page }, nom: string) => {
    const carte = NOMS_DES_CARTES[nom] ?? nom;
    await attendreLeTemps(page, "recompenses");
    await expect(carteDeLaFin(page, carte)).toBeVisible();
    const montrees = await ecranDeFinDeSeance(page).getByTestId("carte-de-recompense").evaluateAll((cartes) =>
      cartes.filter((element) => (element as HTMLElement).offsetParent !== null).map((element) => element.getAttribute("data-carte"))
    );
    expect(montrees).toEqual([carte]);
    await expect(ecranDeFinDeSeance(page).getByTestId("etoiles-dessinees")).toBeHidden();
    if (carte === "cabane") await expect(carteDeLaFin(page, carte).getByTestId("dessin-de-l-objet")).toHaveAttribute("data-objet", "tapis");
  },
);

Then(/^la carte de la cabane apparaît sans animation$/, async ({ page }) => {
  await expect(page.getByTestId("annonce-de-la-cabane")).toHaveCSS("animation-name", "none");
});

// --- Alors : temps 3

Then(/^la fin de la séance montre (?:toujours )?la suite$/, async ({ page }) => {
  await attendreLeTemps(page, "suite");
  await expect(ecranDeFinDeSeance(page).getByRole("button", { name: "Accueil", exact: true })).toBeVisible();
  await expect(boutonSuiteDuTemps(page)).toHaveCount(0);
});

Then(/^la fin de la séance a un seul bouton principal, « ([^«»]+) »$/, async ({ page }, nom: string) => {
  await attendreLeTemps(page, "suite");
  const principaux = ecranDeFinDeSeance(page).locator("button[data-principal]");
  await expect(principaux).toHaveCount(1);
  await expect(principaux).toHaveText(nom);
  await expect(principaux).toBeVisible();
});

Then(/^« Accueil » est un gros bouton à côté de « ([^«»]+) »$/, async ({ page }, nom: string) => {
  const fin = ecranDeFinDeSeance(page);
  const [accueil, principal] = [
    await fin.getByRole("button", { name: "Accueil", exact: true }).boundingBox(),
    await fin.getByRole("button", { name: nom, exact: true }).boundingBox(),
  ];
  expect(accueil, "« Accueil » visible").not.toBeNull();
  expect(principal, `« ${nom} » visible`).not.toBeNull();
  expect(accueil?.height ?? 0, "« Accueil » est aussi haut que le bouton principal").toBeGreaterThanOrEqual((principal?.height ?? 0) - 1);
  expect(accueil?.height ?? 0, "« Accueil » est un gros bouton").toBeGreaterThanOrEqual(56);
  const milieu = (boite: typeof accueil) => (boite?.y ?? 0) + (boite?.height ?? 0) / 2;
  expect(Math.abs(milieu(accueil) - milieu(principal)), "« Accueil » est sur la même ligne").toBeLessThan(8);
});

Then(/^« ([^«»]+) » et « ([^«»]+) » sont des boutons secondaires avec une icône$/, async ({ page }, premier: string, second: string) => {
  for (const nom of [premier, second]) {
    const bouton = ecranDeFinDeSeance(page).getByRole("button", { name: nom, exact: true });
    await expect(bouton).toBeVisible();
    await expect(bouton).toHaveClass(/secondaire/);
    await expect(bouton).not.toHaveAttribute("data-principal");
    await expect(bouton.locator("svg[data-pictogramme]")).toHaveCount(1);
  }
});

Then(/^Léa voit toujours ses (\d) étoiles? sur 3$/, async ({ page }, etoiles: string) => {
  const fin = ecranDeFinDeSeance(page);
  await expect(fin.getByTestId("etoiles-dessinees")).toBeVisible();
  await expect(fin.locator('[data-testid="etoile"][data-allumee="true"]')).toHaveCount(Number(etoiles));
  await expect(fin.getByTestId("etoiles-gagnees")).toBeVisible();
});

// --- Alors : petit écran

async function verifierLeTempsAffiche(page: Page): Promise<void> {
  const temps = await ecranDeFinDeSeance(page).getAttribute("data-temps");
  const debordement = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(debordement, `temps « ${temps} » : pas de défilement horizontal`).toBeLessThanOrEqual(0);
  const tailles = await ecranDeFinDeSeance(page).getByRole("button").evaluateAll((boutons) =>
    boutons
      .filter((bouton) => (bouton as HTMLElement).offsetParent !== null)
      .map((bouton) => ({ nom: bouton.textContent?.trim(), ...bouton.getBoundingClientRect().toJSON() as DOMRect }))
  );
  for (const { nom, width, height } of tailles) {
    expect(height, `temps « ${temps} » : hauteur de « ${nom} »`).toBeGreaterThanOrEqual(44);
    expect(width, `temps « ${temps} » : largeur de « ${nom} »`).toBeGreaterThanOrEqual(44);
  }
}

Then(/^chaque temps de la fin tient dans la largeur de l'écran et ses boutons mesurent au moins 44 px$/, async ({ page }) => {
  await attendreSuite(page);
  for (let temps = 0; temps < 10; temps++) {
    await verifierLeTempsAffiche(page);
    if ((await ecranDeFinDeSeance(page).getAttribute("data-temps")) === "suite") return;
    const ouEnEst = () => ecranDeFinDeSeance(page).evaluate((fin) => `${fin.getAttribute("data-temps")}:${fin.getAttribute("data-carte")}`);
    const avant = await ouEnEst();
    await boutonSuiteDuTemps(page).click();
    await expect.poll(ouEnEst).not.toBe(avant);
  }
  throw new Error("la fin de la séance n'arrive pas à la suite");
});
