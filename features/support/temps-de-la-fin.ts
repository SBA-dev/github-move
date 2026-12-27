import { expect, type Locator, type Page } from "@playwright/test";

// Story #219 : la fin d'une séance se passe en 3 temps (étoiles, une carte de récompense à la fois, suite).
// On passe d'un temps au suivant par « Suite » (data-testid="suite-du-temps"), qui n'apparaît qu'une fois toute la fin
// connue (lectures du serveur revenues). Le temps affiché est l'attribut data-temps de l'écran de fin :
// "etoiles" | "recompenses" | "suite". Les fins d'un défi, d'une révision ou du test de départ n'ont pas de temps :
// ces aides n'y font rien.

const DELAI_DE_LA_FIN_MS = 30_000;

export function ecranDeFinDeSeance(page: Page): Locator {
  return page.getByTestId("fin-de-seance");
}

export function boutonSuiteDuTemps(page: Page): Locator {
  return ecranDeFinDeSeance(page).getByTestId("suite-du-temps");
}

export function carteDeLaFin(page: Page, carte: string): Locator {
  return ecranDeFinDeSeance(page).locator(`[data-testid="carte-de-recompense"][data-carte="${carte}"]`);
}

async function tempsAffiche(page: Page): Promise<string | null | undefined> {
  const fin = ecranDeFinDeSeance(page);
  if ((await fin.count()) === 0) return undefined;
  return await fin.getAttribute("data-temps");
}

async function toucherSuite(page: Page, auClavier: boolean): Promise<void> {
  const suite = boutonSuiteDuTemps(page);
  if (!(await suite.isVisible())) return;
  if (!auClavier) return await suite.click();
  if (await suite.evaluate((bouton) => bouton === document.activeElement)) await page.keyboard.press("Enter");
}

/** Passe les temps 1 et 2 par « Suite » jusqu'à la suite (temps 3). Sans écran de fin de séance, ne fait rien. */
export async function passerALaSuiteDeLaFin(page: Page, { auClavier = false }: { auClavier?: boolean } = {}): Promise<void> {
  if ((await tempsAffiche(page)) === undefined) return;
  await expect.poll(async () => {
    const temps = await tempsAffiche(page);
    if (temps === undefined || temps === "suite") return true;
    await toucherSuite(page, auClavier);
    return false;
  }, { message: "la fin de la séance arrive à la suite", intervals: [100], timeout: DELAI_DE_LA_FIN_MS }).toBe(true);
}

/**
 * Passe les temps par « Suite » jusqu'à la carte demandée (« cabane », « badge », « episode »…). S'arrête aussi à la
 * suite, sans cette carte : l'assertion qui suit dit alors ce qui manque.
 */
export async function montrerLaCarteDeLaFin(page: Page, carte: string): Promise<void> {
  if ((await tempsAffiche(page)) === undefined) return;
  await expect.poll(async () => {
    if (await carteDeLaFin(page, carte).isVisible()) return true;
    const temps = await tempsAffiche(page);
    if (temps === undefined || temps === "suite") return true;
    await toucherSuite(page, false);
    return false;
  }, { message: `la fin de la séance montre la carte « ${carte} »`, intervals: [100], timeout: DELAI_DE_LA_FIN_MS }).toBe(true);
}

/** Le rang de chaque carte gagnée, dans l'ordre fixe du temps 2 (décision 219.1). */
export async function rangDeLaCarte(page: Page, carte: string): Promise<number> {
  const cartes = await ecranDeFinDeSeance(page).getByTestId("carte-de-recompense").evaluateAll((elements) =>
    elements.map((element) => element.getAttribute("data-carte"))
  );
  const rang = cartes.indexOf(carte);
  expect(rang, `la carte « ${carte} » fait partie de la fin`).toBeGreaterThanOrEqual(0);
  return rang;
}
