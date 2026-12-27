import { expect, type Locator, type Page } from "@playwright/test";
import { Then } from "./fixtures.ts";

// Story #184 : hors séance, un en-tête d'une ligne (profil, son, « Parent ») et un dock d'onglets icône + libellé.

const enTete = (page: Page): Locator => page.getByRole("banner");
const dock = (page: Page): Locator => page.getByRole("navigation", { name: "Mes écrans", exact: true });
const ongletsDuDock = (page: Page): Locator => dock(page).getByRole("button");
const commandesDeLEnTete = (page: Page): Locator => enTete(page).getByRole("button");
const boutonParent = (page: Page): Locator => enTete(page).getByRole("button", { name: "Espace parent", exact: true });

/** Le profil de l'en-tête : le bouton qui porte le prénom et la classe de l'enfant en cours. */
export function profilDeLEnTete(page: Page): Locator {
  return commandesDeLEnTete(page).filter({ has: page.getByTestId("enfant-en-cours") });
}

type Boite = { x: number; y: number; width: number; height: number };

async function boitesDe(elements: Locator): Promise<Boite[]> {
  const boites: Boite[] = [];
  for (const element of await elements.all()) {
    const boite = await element.boundingBox();
    expect(boite, "élément visible").not.toBeNull();
    if (boite) boites.push(boite);
  }
  return boites;
}

/** Sur une seule ligne : chaque élément commence avant que le plus haut ne finisse. */
async function surUneSeuleLigne(elements: Locator, quoi: string) {
  const boites = await boitesDe(elements);
  expect(boites.length, quoi).toBeGreaterThan(1);
  const plusBasDesHauts = Math.max(...boites.map((b) => b.y));
  const plusHautDesBas = Math.min(...boites.map((b) => b.y + b.height));
  expect(plusBasDesHauts, `${quoi} sur une seule ligne`).toBeLessThan(plusHautDesBas);
}

Then(
  /^l'en-tête montre, dans l'ordre, le petit dessin de (\S+) avec « (.+) », le son et « Parent »$/,
  async ({ page }, personnage: string, profil: string) => {
    const commandes = commandesDeLEnTete(page);
    await expect(commandes).toHaveCount(3);
    await expect(commandes.nth(0).getByTestId("enfant-en-cours")).toHaveText(profil);
    await expect(commandes.nth(0).locator(`[data-portrait-du-personnage-guide="${personnage}"]`)).toBeVisible();
    await expect(commandes.nth(1)).toHaveAccessibleName("Son");
    await expect(commandes.nth(2)).toHaveAccessibleName("Espace parent");
    await expect(commandes.nth(2)).toHaveText("Parent");
  },
);

Then(/^l'en-tête ne montre ni « Savanturier » ni « Retour »$/, async ({ page }) => {
  await expect(enTete(page).getByText("Savanturier")).toHaveCount(0);
  await expect(enTete(page).getByRole("button", { name: "Retour" })).toHaveCount(0);
});

Then(/^le bouton « Parent » de l'en-tête montre un cadenas dessiné$/, async ({ page }) => {
  await expect(boutonParent(page)).toHaveText("Parent");
  const cadenas = boutonParent(page).locator('svg[data-icone="cadenas"]');
  await expect(cadenas).toBeVisible();
  await expect(cadenas).toHaveAttribute("aria-hidden", "true");
});

Then(/^les lecteurs d'écran l'annoncent « Espace parent »$/, async ({ page }) => {
  await expect(boutonParent(page)).toHaveAccessibleName("Espace parent");
});

Then(/^l'en-tête de la page de la leçon propose « Retour », dessiné d'une flèche$/, async ({ page }) => {
  await expect(page).toHaveURL(/\/lecon\/[^/]+$/);
  const retour = enTete(page).getByRole("button", { name: "Retour", exact: true });
  await expect(retour).toBeVisible();
  await expect(retour.locator('svg[data-icone="retour"]')).toBeVisible();
});

Then(/^chaque onglet du dock montre une icône dessinée au-dessus de son libellé$/, async ({ page }) => {
  const onglets = await ongletsDuDock(page).all();
  expect(onglets).toHaveLength(4);
  for (const onglet of onglets) {
    const icone = onglet.locator("svg[data-icone]");
    const libelle = onglet.locator(".libelle-de-l-onglet");
    await expect(icone).toHaveCount(1);
    await expect(icone).toHaveAttribute("aria-hidden", "true");
    await expect(libelle).toBeVisible();
    const [boiteDeLIcone, boiteDuLibelle] = await Promise.all([icone.boundingBox(), libelle.boundingBox()]);
    expect(boiteDeLIcone && boiteDuLibelle && boiteDeLIcone.y + boiteDeLIcone.height <= boiteDuLibelle.y + 1, "icône au-dessus du libellé").toBe(true);
  }
});

/** La couleur principale de l'univers, calculée comme le navigateur la peint. */
function couleurDeLUnivers(page: Page): Promise<string> {
  return page.locator(".application").evaluate((application) => {
    const temoin = document.createElement("div");
    temoin.style.backgroundColor = "var(--principale)";
    application.append(temoin);
    const couleur = getComputedStyle(temoin).backgroundColor;
    temoin.remove();
    return couleur;
  });
}

const fondDe = (element: Locator): Promise<string> => element.evaluate((el) => getComputedStyle(el).backgroundColor);

Then(/^l'onglet « ([^«»]+) » du dock est dans une pastille de la couleur de l'univers$/, async ({ page }, nom: string) => {
  const onglet = dock(page).getByRole("button", { name: nom, exact: true });
  await expect(onglet).toHaveAttribute("aria-current", "page");
  await expect.poll(() => fondDe(onglet)).toBe(await couleurDeLUnivers(page));
});

Then(/^les autres onglets du dock n'ont pas de pastille$/, async ({ page }) => {
  const couleur = await couleurDeLUnivers(page);
  const autres = await dock(page).locator('button:not([aria-current="page"])').all();
  expect(autres).toHaveLength(3);
  for (const onglet of autres) expect(await fondDe(onglet)).not.toBe(couleur);
});

Then(/^les commandes de l'en-tête sont sur une seule ligne$/, async ({ page }) => {
  await surUneSeuleLigne(commandesDeLEnTete(page), "les commandes de l'en-tête");
});

Then(/^les onglets du dock sont sur une seule ligne, en bas de l'écran$/, async ({ page }) => {
  await surUneSeuleLigne(ongletsDuDock(page), "les onglets du dock");
  const boite = await dock(page).boundingBox();
  const hauteur = page.viewportSize()?.height ?? 0;
  expect(boite, "dock visible").not.toBeNull();
  expect(Math.abs((boite?.y ?? 0) + (boite?.height ?? 0) - hauteur), "le dock touche le bas de l'écran").toBeLessThanOrEqual(1);
});

Then(/^chaque commande de l'en-tête et chaque onglet du dock mesurent au moins 44 px de haut et de large$/, async ({ page }) => {
  for (const boite of [...await boitesDe(commandesDeLEnTete(page)), ...await boitesDe(ongletsDuDock(page))]) {
    expect(boite.height).toBeGreaterThanOrEqual(44);
    expect(boite.width).toBeGreaterThanOrEqual(44);
  }
});

Then(/^l'en-tête et le dock n'affichent aucun emoji, seulement des icônes dessinées$/, async ({ page }) => {
  for (const zone of [enTete(page), dock(page)]) {
    expect(await zone.innerText()).not.toMatch(/\p{Extended_Pictographic}/u);
  }
  for (const commande of [...await commandesDeLEnTete(page).all(), ...await ongletsDuDock(page).all()]) {
    await expect(commande.locator('svg[aria-hidden="true"]').first()).toBeVisible();
  }
});

async function ecritEnModeDys(element: Locator, quoi: string) {
  const style = await element.evaluate((el) => {
    const calcule = getComputedStyle(el);
    return { police: calcule.fontFamily, espacement: calcule.letterSpacing };
  });
  expect(style.police, `police du mode dys sur ${quoi}`).toContain("Andika");
  expect(style.espacement, `lettres espacées sur ${quoi}`).not.toBe("normal");
}

Then(/^le profil de l'en-tête et les libellés du dock sont écrits en mode dys$/, async ({ page }) => {
  await ecritEnModeDys(page.getByTestId("enfant-en-cours"), "le profil");
  for (const libelle of await dock(page).locator(".libelle-de-l-onglet").all()) {
    await ecritEnModeDys(libelle, `« ${await libelle.textContent()} »`);
  }
});
