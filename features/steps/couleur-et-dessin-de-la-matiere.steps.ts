import { expect, type Locator, type Page } from "@playwright/test";
import type { DataTable } from "playwright-bdd";
import { Then } from "./fixtures.ts";
import { surLAccueilDeLea } from "./aujourd-hui.steps.ts";

// Story #217 : chaque matière a son pictogramme de matière (dessin décoratif) et sa couleur de matière, la même dans
// tous les univers (décision 217.1). Les scénarios sont dans 29, 25 et 31, tagués @issue-217.
// On vérifie ce qui est dessiné par ses attributs (data-matiere) et par la couleur réellement peinte, jamais par un tracé.

const DELAI_DE_L_ECRAN_MS = 20_000;

/** La couleur de chaque matière, telle que l'enfant la voit (jetons de matière, décision 217.1). */
const MATIERES: Readonly<Record<string, { readonly code: string; readonly couleur: string }>> = {
  "Français": { code: "francais", couleur: "rgb(206, 57, 112)" },
  "Maths": { code: "maths", couleur: "rgb(47, 111, 209)" },
  "Sciences": { code: "sciences", couleur: "rgb(25, 126, 138)" },
  "Histoire-géo": { code: "histoire", couleur: "rgb(158, 103, 37)" },
  "Anglais": { code: "anglais", couleur: "rgb(122, 79, 214)" },
  "Vivre ensemble": { code: "emc", couleur: "rgb(45, 130, 84)" },
};

const PAR_CODE = new Map(Object.values(MATIERES).map((matiere) => [matiere.code, matiere]));

function matiereNommee(nom: string): { readonly code: string; readonly couleur: string } {
  const matiere = MATIERES[nom];
  if (!matiere) throw new Error(`Matière inconnue : ${nom}`);
  return matiere;
}

function matiereDeCode(code: string | null): { readonly code: string; readonly couleur: string } {
  const matiere = code ? PAR_CODE.get(code) : undefined;
  if (!matiere) throw new Error(`Code de matière inconnu : ${code}`);
  return matiere;
}

const pictogrammes = (conteneur: Locator) => conteneur.getByTestId("pictogramme-de-matiere");

/** Le pictogramme de la matière est là, décoratif, et son disque est peint dans la couleur de la matière. */
export async function verifierLeDessinEtLaCouleur(conteneur: Locator, code: string): Promise<void> {
  const { couleur } = matiereDeCode(code);
  const pictogramme = pictogrammes(conteneur);
  await expect(pictogramme).toHaveCount(1, { timeout: DELAI_DE_L_ECRAN_MS });
  await expect(pictogramme).toHaveAttribute("data-matiere", code);
  await expect(pictogramme).toHaveAttribute("aria-hidden", "true");
  await expect(pictogramme.locator(".disque-de-la-matiere")).toHaveCSS("fill", couleur);
}

/** La couleur de la matière marque aussi l'élément lui-même (bordure), pas seulement son dessin. */
async function verifierLaBordure(element: Locator, code: string): Promise<void> {
  await expect(element).toHaveCSS("border-left-color", matiereDeCode(code).couleur);
}

const accueil = (page: Page) => page.getByRole("region", { name: /^Accueil de / });
const tuilesDeMatiere = (page: Page) => accueil(page).getByTestId("tuile-de-matiere");

// --- Accueil

Then(
  /^les tuiles de matière de l'accueil de Léa montrent, dans l'ordre, le dessin et la couleur de :$/,
  async ({ page }, tableau: DataTable) => {
    await surLAccueilDeLea(page);
    const lignes = tableau.hashes();
    await expect(tuilesDeMatiere(page)).toHaveCount(lignes.length, { timeout: DELAI_DE_L_ECRAN_MS });
    for (const [rang, ligne] of lignes.entries()) {
      const nom = String(ligne["matière"]);
      const { code } = matiereNommee(nom);
      const tuile = tuilesDeMatiere(page).nth(rang);
      await expect(tuile.locator(".nom-de-la-matiere")).toHaveText(nom);
      await verifierLeDessinEtLaCouleur(tuile, code);
      await verifierLaBordure(tuile, code);
    }
  },
);

Then(/^les lecteurs d'écran lisent le nom de chaque matière, sans son dessin$/, async ({ page }) => {
  await surLAccueilDeLea(page);
  const tuiles = await tuilesDeMatiere(page).all();
  expect(tuiles.length).toBeGreaterThan(0);
  for (const tuile of tuiles) {
    const nom = (await tuile.locator(".nom-de-la-matiere").textContent()) ?? "";
    await expect(tuile).toHaveAccessibleName(nom);
    await expect(pictogrammes(tuile)).toHaveAttribute("aria-hidden", "true");
  }
});

Then(
  /^la tuile de matière « ([^«»]+) » de l'accueil de Léa a la couleur des maths de tous les univers$/,
  async ({ page }, nom: string) => {
    await surLAccueilDeLea(page);
    const tuile = tuilesDeMatiere(page).filter({ has: page.locator(".nom-de-la-matiere").getByText(nom, { exact: true }) });
    await expect(tuile).toHaveCount(1, { timeout: DELAI_DE_L_ECRAN_MS });
    await verifierLeDessinEtLaCouleur(tuile, matiereNommee(nom).code);
    await verifierLaBordure(tuile, matiereNommee(nom).code);
  },
);

Then(/^la leçon du jour de l'accueil de Léa montre le dessin et la couleur de « ([^«»]+) »$/, async ({ page }, nom: string) => {
  const zone = await surLAccueilDeLea(page);
  await verifierLeDessinEtLaCouleur(zone.getByTestId("lecon-du-jour"), matiereNommee(nom).code);
});

// --- Page de la leçon

Then(/^la page de la leçon montre le dessin et la couleur de « ([^«»]+) »$/, async ({ page }, nom: string) => {
  await verifierLeDessinEtLaCouleur(page.locator(".page-de-la-lecon"), matiereNommee(nom).code);
});

// --- « Toutes les leçons »

const leconsDeToutesLesLecons = (page: Page) => page.getByTestId("lecon-de-toutes-les-lecons");

Then(/^chaque leçon de « Toutes les leçons » montre le dessin et la couleur de sa matière$/, async ({ page }) => {
  await expect(leconsDeToutesLesLecons(page).first()).toBeVisible({ timeout: DELAI_DE_L_ECRAN_MS });
  for (const lecon of await leconsDeToutesLesLecons(page).all()) {
    const code = await lecon.getAttribute("data-matiere");
    await verifierLeDessinEtLaCouleur(lecon, matiereDeCode(code).code);
    await verifierLaBordure(lecon, matiereDeCode(code).code);
  }
});

Then(/^« Toutes les leçons » montre au moins les dessins de « ([^«»]+) » et de « ([^«»]+) »$/, async ({ page }, premiere: string, seconde: string) => {
  for (const nom of [premiere, seconde]) {
    const dessins = leconsDeToutesLesLecons(page).locator(`[data-testid="pictogramme-de-matiere"][data-matiere="${matiereNommee(nom).code}"]`);
    await expect(dessins.first()).toBeVisible({ timeout: DELAI_DE_L_ECRAN_MS });
  }
});

// --- « Mon parcours »

Then(/^chaque onglet de matière du parcours montre le dessin et la couleur de sa matière, à côté de son nom$/, async ({ page }) => {
  const onglets = page.getByRole("tablist", { name: "Matières" }).getByRole("tab");
  await expect(onglets.first()).toBeVisible({ timeout: DELAI_DE_L_ECRAN_MS });
  for (const onglet of await onglets.all()) {
    const nom = ((await onglet.textContent()) ?? "").trim();
    await expect(onglet).toHaveAccessibleName(nom);
    await verifierLeDessinEtLaCouleur(onglet, matiereNommee(nom).code);
  }
});

Then(/^le titre du parcours montre le dessin et la couleur de « ([^«»]+) »$/, async ({ page }, nom: string) => {
  await verifierLeDessinEtLaCouleur(page.getByTestId("titre-du-parcours"), matiereNommee(nom).code);
});
