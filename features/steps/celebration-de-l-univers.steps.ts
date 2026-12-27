import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { fixerLeTirageDeLaCelebration, installerLeHasardDeLaCelebration, type VarianteTiree } from "../support/hasard-fixe.ts";
import { commencerLeDefi, finDuDefi, jouerLeDefi, leconsDeTestDeLaMatiere, TOUT_JUSTE } from "./defi-de-fin-de-partie.steps.ts";
import { bulle } from "./etapes-puis-exercices.steps.ts";
import { Before, Given, test, Then, When } from "./fixtures.ts";
import { attendreLaFinDeLaSeance } from "./etoiles-et-fin-de-seance.steps.ts";
import { preparerLesEtoiles } from "./parcours.steps.ts";
import { cleDeLaTenue } from "./tenues.steps.ts";
import { estSurUnProfilReel, rechargerAvecLeProfilReel } from "./profil-reel.ts";
import {
  attendre,
  configurer,
  DELAI_DE_L_ATTENTE_MS,
  depuisLaMarque,
  EFFETS_DE_FIN,
  effetPuisParole,
  fichierDe,
  installerLesFauxDeLaStory97,
  laisserSeDerouler,
  libererLesEffets,
  noms,
  observer,
  verifierQueLEffetEstCoupe,
} from "./retours-animes-et-sonores.steps.ts";
import { laisserPasserLeDelaiDeLecture, normaliser, reappliquerLAppareil, scenario } from "./voix.steps.ts";
import { montrerLaCarteDeLaFin } from "../support/temps-de-la-fin.ts";

// Story #106 : la célébration de l'univers à la fin du premier défi relevé (livraison 106a, univers « Sports »).
//
// La scène de Coach Léo expose sa racine (`celebration-de-l-univers`) avec `data-univers`, `data-variante`, `data-mouvements` et
// `data-etat` ; le cri de victoire et les confettis de la scène ont leur identifiant. La musique de la célébration est l'effet
// sonore propre au personnage guide (`MUSIQUE_DU_PERSONNAGE`, #166 puis #173) ; les effets sont suivis par le faux de #97. Le tirage de la
// variante reçoit une valeur par `features/support/hasard-fixe.ts`, comme celui du contrôle parental.

type Univers = "sports" | "danse" | "animaux" | "princesse" | "police" | "pompier";

// Musique de la célébration de l'univers, par personnage guide (#166) : le fichier de l'effet sonore (`fichierDe` : « air de steel drum bref »
// donne `air-de-steel-drum-bref`). Coach Léo et Agent Max ont leur musique brève depuis #173.
const MUSIQUE_DU_PERSONNAGE: Readonly<Record<string, string>> = {
  "Coach Léo": "air de steel drum bref",
  "Agent Max": "air de cordes pincées bref",
  Lili: "air de saxophone",
  Noisette: "air de cordes pincées",
  Lumi: "air de steel drum court",
  "Capitaine Sam": "air de steel drum long",
};
const MUSIQUE = MUSIQUE_DU_PERSONNAGE["Coach Léo"] as string;
const PERSONNAGE_DE_L_UNIVERS: Readonly<Record<string, string>> = {
  sports: "Coach Léo",
  danse: "Lili",
  animaux: "Noisette",
  princesse: "Lumi",
  police: "Agent Max",
  pompier: "Capitaine Sam",
};
const PERSONNAGES = "Coach Léo|Lili|Noisette|Lumi|Agent Max|Capitaine Sam";

function musiqueDe(personnage: string): string {
  const musique = MUSIQUE_DU_PERSONNAGE[personnage];
  if (!musique) throw new Error(`Personnage guide inconnu : ${personnage}`);
  return musique;
}
// Le tirage de la variante est `floor(r * 3)` pour chacun des six univers : `hasard-fixe.ts` nomme les rangs 0, 1 et 2 « glissade »,
// « avion » et « danse ». Chaque libellé de variante est rangé ici sous son rang ; seule exception, « l'arc-en-ciel », rang 0 chez
// Lumi et rang 1 chez Capitaine Sam (`RANG_DE_L_ARC_EN_CIEL_DES_POMPIERS`).
const RANG_DU_TIRAGE: Record<string, VarianteTiree> = {
  "la glissade à genoux": "glissade",
  "l'avion": "avion",
  "la danse avec clin d'œil": "danse",
  "le grand jeté": "glissade",
  "le ruban": "avion",
  "les petits sauts": "danse",
  "le jonglage": "glissade",
  "la noisette croquée": "avion",
  "les joues pleines": "danse",
  "l'arc-en-ciel": "glissade",
  "l'envol": "avion",
  "les chiffres et les lettres": "danse",
  "le chef d'orchestre": "glissade",
  "le tour en trottinette": "avion",
  "la danse de la victoire": "danse",
  "la cloche de la caserne": "glissade",
  "la pluie joyeuse": "danse",
};
// « l'arc-en-ciel » est aussi un libellé de Lumi (rang 0, `arc` en tête) : chez Capitaine Sam, `arc` est au rang 1 (cloche, arc, pluie).
const RANG_DE_L_ARC_EN_CIEL_DES_POMPIERS: VarianteTiree = "avion";
const TEXTE_DU_TIRAGE = `(${Object.keys(RANG_DU_TIRAGE).join("|")})`;

// Coach Léo (Sports) : libellé → valeur de `data-variante`.
const VARIANTES_DE_COACH_LEO: Record<string, string> = {
  "la glissade à genoux": "glissade",
  "l'avion": "avion",
  "la danse avec clin d'œil": "danse",
};
const VARIANTES_POSSIBLES = /^(glissade|avion|danse)$/;
const TEXTE_DES_VARIANTES_DE_COACH_LEO = "(la glissade à genoux|l'avion|la danse avec clin d'œil)";

// Lili (Danse) : libellé → valeur de `data-variante`.
const VARIANTES_DE_LILI: Record<string, string> = { "le grand jeté": "jete", "le ruban": "ruban", "les petits sauts": "sauts" };
const VARIANTES_POSSIBLES_DE_LILI = /^(jete|ruban|sauts)$/;
const TEXTE_DES_VARIANTES_DE_LILI = "(le grand jeté|le ruban|les petits sauts)";

// Noisette (Animaux de la forêt) : libellé → valeur de `data-variante`.
const VARIANTES_DE_NOISETTE: Record<string, string> = { "le jonglage": "jongle", "la noisette croquée": "mange", "les joues pleines": "joues" };
const VARIANTES_POSSIBLES_DE_NOISETTE = /^(jongle|mange|joues)$/;
const TEXTE_DES_VARIANTES_DE_NOISETTE = "(le jonglage|la noisette croquée|les joues pleines)";

// Lumi (Princesses et fées) : libellé → valeur de `data-variante`.
const VARIANTES_DE_LUMI: Record<string, string> = { "l'arc-en-ciel": "arc", "l'envol": "envol", "les chiffres et les lettres": "signes" };
const VARIANTES_POSSIBLES_DE_LUMI = /^(arc|envol|signes)$/;
const TEXTE_DES_VARIANTES_DE_LUMI = "(l'arc-en-ciel|l'envol|les chiffres et les lettres)";

// Agent Max (Police) : libellé → valeur de `data-variante`.
const VARIANTES_D_AGENT_MAX: Record<string, string> = {
  "le chef d'orchestre": "orchestre",
  "le tour en trottinette": "trottinette",
  "la danse de la victoire": "danse",
};
const VARIANTES_POSSIBLES_D_AGENT_MAX = /^(orchestre|trottinette|danse)$/;
const TEXTE_DES_VARIANTES_D_AGENT_MAX = "(le chef d'orchestre|le tour en trottinette|la danse de la victoire)";

// Capitaine Sam (Pompiers) : libellé → valeur de `data-variante`.
const VARIANTES_DE_CAPITAINE_SAM: Record<string, string> = {
  "la cloche de la caserne": "cloche",
  "l'arc-en-ciel": "arc",
  "la pluie joyeuse": "pluie",
};
const VARIANTES_POSSIBLES_DE_CAPITAINE_SAM = /^(cloche|arc|pluie)$/;
const TEXTE_DES_VARIANTES_DE_CAPITAINE_SAM = "(la cloche de la caserne|l'arc-en-ciel|la pluie joyeuse)";

Before({ tags: "@issue-106 or @issue-166" }, async ({ page }) => {
  await page.addInitScript(installerLesFauxDeLaStory97, { echec: false, retenir: [] });
  await installerLeHasardDeLaCelebration(page);
});

const variantesVues = new WeakMap<Page, string>();

const scene = (page: Page): Locator => page.getByTestId("celebration-de-l-univers");

async function attendreLaScene(page: Page, univers: Univers = "sports"): Promise<Locator> {
  await expect(scene(page)).toHaveCount(1, { timeout: DELAI_DE_L_ATTENTE_MS });
  await expect(scene(page)).toHaveAttribute("data-univers", univers);
  return scene(page);
}

/** Le cri est affiché quand le groupe qui le porte est opaque : le but est marqué. */
async function attendreLeCri(page: Page, cri: string): Promise<void> {
  const texte = scene(page).getByTestId("cri-de-victoire");
  await expect(texte).toHaveText(cri, { timeout: DELAI_DE_L_ATTENTE_MS });
  await expect.poll(
    async () => await texte.evaluate((element) => Number(getComputedStyle(element.parentElement ?? element).opacity)),
    { timeout: DELAI_DE_L_ATTENTE_MS, message: `« ${cri} » est affiché` },
  ).toBeGreaterThanOrEqual(0.99);
}

async function attendreLaFinDeLaScene(page: Page): Promise<void> {
  await expect(scene(page)).toHaveAttribute("data-etat", "terminee", { timeout: DELAI_DE_L_ATTENTE_MS });
}

/** La fin du défi (106a à 106e) ou la fin de la séance (106g) : celle des deux qui est à l'écran. */
async function attendreLaFinDuDefiOuDeLaSeance(page: Page): Promise<void> {
  await expect.poll(async () => (await finDuDefi(page).count()) + (await page.getByTestId("fin-de-seance").count()), {
    timeout: DELAI_DE_L_ATTENTE_MS,
  }).toBeGreaterThan(0);
  if (await finDuDefi(page).count() === 0) {
    await attendreLaFinDeLaSeanceEtSaCelebration(page);
    return;
  }
  await expect(finDuDefi(page).getByRole("button", { name: "Accueil", exact: true })).toBeVisible({ timeout: DELAI_DE_L_ATTENTE_MS });
}

async function attendreLaFinDeLaSeanceEtSaCelebration(page: Page): Promise<void> {
  await attendreLaFinDeLaSeance(page);
  await laisserSeDerouler(page);
}

// --- Étant donné

Given(
  new RegExp(`^le hasard de la célébration de l'univers tire « ${TEXTE_DU_TIRAGE} »$`),
  async ({ page }, variante: string) => {
    const arcEnCielDesPompiers = variante === "l'arc-en-ciel" &&
      await page.locator(".application").getAttribute("data-univers") === "pompier";
    const rang = arcEnCielDesPompiers ? RANG_DE_L_ARC_EN_CIEL_DES_POMPIERS : RANG_DU_TIRAGE[variante] as VarianteTiree;
    await fixerLeTirageDeLaCelebration(page, rang);
  },
);

// Le Muet de l'appareil : le profil de Léa est déjà ouvert (Contexte), on recharge l'application pour que le réglage s'applique.
const { Given: GivenDe106 } = createBdd(test, { tags: "@issue-106" });

GivenDe106(/^la tablette est en Muet$/, async ({ page }) => {
  scenario(page).muet = true;
  await reappliquerLAppareil(page);
  if (!estSurUnProfilReel(page)) return;
  await page.evaluate(() => localStorage.setItem("savanturier:son", "muet"));
  await rechargerAvecLeProfilReel(page);
});

Given(/^Léa voit la célébration de l'univers « Sports » à la fin du défi 1 de maths$/, async ({ famille, page }) => {
  await configurer(page, { retenir: EFFETS_DE_FIN });
  await preparerLesEtoiles(famille, page, "Léa", leconsDeTestDeLaMatiere("maths", 5));
  await commencerLeDefi(page);
  await jouerLeDefi(page, TOUT_JUSTE);
  const celebration = await attendreLaScene(page);
  variantesVues.set(page, (await celebration.getAttribute("data-variante")) ?? "");
  await attendre(page, (observation) =>
    depuisLaMarque(observation).some((effet) => effet.nom === fichierDe(MUSIQUE) && effet.fin === null && !effet.arrete)
  );
});

// --- Quand

When(/^Léa choisit « Mon parcours »$/, async ({ page }) => {
  await finDuDefi(page).getByRole("button", { name: "Mon parcours", exact: true }).click();
});

// --- Alors : la scène de Coach Léo

Then(
  /^Coach Léo joue la célébration de l'univers « Sports » : il marque un but, puis fait la glissade à genoux, l'avion ou la danse avec clin d'œil$/,
  async ({ page }) => {
    const celebration = await attendreLaScene(page);
    await expect(celebration).toHaveAttribute("data-variante", VARIANTES_POSSIBLES);
    await attendreLeCri(page, "BUT !");
    await attendreLaFinDeLaScene(page);
  },
);

Then(new RegExp(`^Coach Léo marque un but, puis fait ${TEXTE_DES_VARIANTES_DE_COACH_LEO}$`), async ({ page }, variante: string) => {
  const celebration = await attendreLaScene(page);
  await expect(celebration).toHaveAttribute("data-variante", VARIANTES_DE_COACH_LEO[variante] as string);
  await attendreLeCri(page, "BUT !");
  await attendreLaFinDeLaScene(page);
});

Then(/^Léa lit « BUT ! »$/, async ({ page }) => {
  await attendreLaScene(page);
  await attendreLeCri(page, "BUT !");
});

Then(
  /^Lili joue la célébration de l'univers « Danse » : elle entre en scène et fait une pirouette, puis le grand jeté, le ruban ou les petits sauts$/,
  async ({ page }) => {
    const celebration = await attendreLaScene(page, "danse");
    await expect(celebration).toHaveAttribute("data-variante", VARIANTES_POSSIBLES_DE_LILI);
    await attendreLeCri(page, "Bravo !");
    await attendreLaFinDeLaScene(page);
  },
);

Then(new RegExp(`^Lili entre en scène et fait une pirouette, puis ${TEXTE_DES_VARIANTES_DE_LILI}$`), async ({ page }, variante: string) => {
  const celebration = await attendreLaScene(page, "danse");
  await expect(celebration).toHaveAttribute("data-variante", VARIANTES_DE_LILI[variante] as string);
  await attendreLeCri(page, "Bravo !");
  await attendreLaFinDeLaScene(page);
});

Then(/^Léa lit « Bravo ! »$/, async ({ page }) => {
  await attendreLaScene(page, "danse");
  await attendreLeCri(page, "Bravo !");
});

Then(
  /^Noisette joue la célébration de l'univers « Animaux de la forêt » : elle attrape une noisette dorée, puis le jonglage, la noisette croquée ou les joues pleines$/,
  async ({ page }) => {
    const celebration = await attendreLaScene(page, "animaux");
    await expect(celebration).toHaveAttribute("data-variante", VARIANTES_POSSIBLES_DE_NOISETTE);
    await attendreLeCri(page, "Hourra !");
    await attendreLaFinDeLaScene(page);
  },
);

Then(new RegExp(`^Noisette attrape une noisette dorée, puis ${TEXTE_DES_VARIANTES_DE_NOISETTE}$`), async ({ page }, variante: string) => {
  const celebration = await attendreLaScene(page, "animaux");
  await expect(celebration).toHaveAttribute("data-variante", VARIANTES_DE_NOISETTE[variante] as string);
  await attendreLeCri(page, "Hourra !");
  await attendreLaFinDeLaScene(page);
});

Then(/^Léa lit « Hourra ! »$/, async ({ page }) => {
  await attendreLaScene(page, "animaux");
  await attendreLeCri(page, "Hourra !");
});

Then(
  /^Lumi joue la célébration de l'univers « Princesses et fées » : elle fait éclore une fleur magique d'un sort, puis l'arc-en-ciel, l'envol ou les chiffres et les lettres$/,
  async ({ page }) => {
    const celebration = await attendreLaScene(page, "princesse");
    await expect(celebration).toHaveAttribute("data-variante", VARIANTES_POSSIBLES_DE_LUMI);
    await attendreLaFleurMagique(page);
    await attendreLeCri(page, "Magique !");
    await attendreLaFinDeLaScene(page);
  },
);

Then(
  /^Agent Max joue la célébration de l'univers « Police » : il retrouve un chiot perdu, puis le chef d'orchestre, le tour en trottinette ou la danse de la victoire$/,
  async ({ page }) => {
    const celebration = await attendreLaScene(page, "police");
    await expect(celebration).toHaveAttribute("data-variante", VARIANTES_POSSIBLES_D_AGENT_MAX);
    await attendreLeCri(page, "Enquête résolue !");
    await attendreLaFinDeLaScene(page);
  },
);

Then(
  /^Capitaine Sam joue la célébration de l'univers « Pompiers » : il arrose le jardin de la caserne et les fleurs s'ouvrent, puis la cloche de la caserne, l'arc-en-ciel ou la pluie joyeuse$/,
  async ({ page }) => {
    const celebration = await attendreLaScene(page, "pompier");
    await expect(celebration).toHaveAttribute("data-variante", VARIANTES_POSSIBLES_DE_CAPITAINE_SAM);
    await attendreLeCri(page, "Mission accomplie !");
    await attendreLaFinDeLaScene(page);
  },
);

Then(
  new RegExp(`^Capitaine Sam arrose le jardin de la caserne et les fleurs s'ouvrent, puis ${TEXTE_DES_VARIANTES_DE_CAPITAINE_SAM}$`),
  async ({ page }, variante: string) => {
    const celebration = await attendreLaScene(page, "pompier");
    await expect(celebration).toHaveAttribute("data-variante", VARIANTES_DE_CAPITAINE_SAM[variante] as string);
    await attendreLeCri(page, "Mission accomplie !");
    await attendreLaFinDeLaScene(page);
  },
);

Then(/^Léa lit « Mission accomplie ! »$/, async ({ page }) => {
  await attendreLaScene(page, "pompier");
  await attendreLeCri(page, "Mission accomplie !");
});

Then(new RegExp(`^Lumi fait éclore une fleur magique d'un sort, puis ${TEXTE_DES_VARIANTES_DE_LUMI}$`), async ({ page }, variante: string) => {
  const celebration = await attendreLaScene(page, "princesse");
  await expect(celebration).toHaveAttribute("data-variante", VARIANTES_DE_LUMI[variante] as string);
  await attendreLaFleurMagique(page);
  await attendreLeCri(page, "Magique !");
  await attendreLaFinDeLaScene(page);
});

Then(/^Léa lit « Magique ! »$/, async ({ page }) => {
  await attendreLaScene(page, "princesse");
  await attendreLeCri(page, "Magique !");
});

/** La fleur éclot au tout début : son groupe (`princesse-fleur`) devient opaque et le reste jusqu'à la fin. */
async function attendreLaFleurMagique(page: Page): Promise<void> {
  const fleur = scene(page).locator("#princesse-fleur");
  await expect(fleur).toHaveCount(1);
  await expect.poll(
    async () => await fleur.evaluate((element) => Number(getComputedStyle(element).opacity)),
    { timeout: DELAI_DE_L_ATTENTE_MS, message: "la fleur magique a éclos" },
  ).toBeGreaterThanOrEqual(0.99);
}

Then(new RegExp(`^Agent Max retrouve un chiot perdu, puis ${TEXTE_DES_VARIANTES_D_AGENT_MAX}$`), async ({ page }, variante: string) => {
  const celebration = await attendreLaScene(page, "police");
  await expect(celebration).toHaveAttribute("data-variante", VARIANTES_D_AGENT_MAX[variante] as string);
  await attendreLeCri(page, "Enquête résolue !");
  await attendreLaFinDeLaScene(page);
});

Then(/^Léa lit « Enquête résolue ! »$/, async ({ page }) => {
  await attendreLaScene(page, "police");
  await attendreLeCri(page, "Enquête résolue !");
});

Then(/^Coach Léo ne joue pas la célébration de l'univers$/, async ({ page }) => {
  await attendreLaFinDuDefiOuDeLaSeance(page);
  await expect(scene(page)).toHaveCount(0);
});

Then(/^aucune célébration de l'univers n'est jouée$/, async ({ page }) => {
  await attendreLaFinDuDefiOuDeLaSeance(page);
  await expect(scene(page)).toHaveCount(0);
});

Then(/^Coach Léo continue la célébration de l'univers$/, async ({ page }) => {
  await expect(scene(page)).toHaveCount(1);
  await expect(scene(page)).toHaveAttribute("data-variante", variantesVues.get(page) ?? VARIANTES_POSSIBLES);
  await expect(finDuDefi(page)).toBeVisible();
});

Then(/^Léa voit l'image fixe de la célébration de l'univers « Sports », avec « BUT ! », sans mouvement$/, async ({ page }) => {
  await verifierLImageFixe(page, "sports", VARIANTES_POSSIBLES, "BUT !");
});

Then(/^Léa voit l'image fixe de la célébration de l'univers « Animaux de la forêt », avec « Hourra ! », sans mouvement$/, async ({ page }) => {
  await verifierLImageFixe(page, "animaux", VARIANTES_POSSIBLES_DE_NOISETTE, "Hourra !");
});

Then(/^Léa voit l'image fixe de la célébration de l'univers « Danse », avec « Bravo ! », sans mouvement$/, async ({ page }) => {
  await verifierLImageFixe(page, "danse", VARIANTES_POSSIBLES_DE_LILI, "Bravo !");
});

Then(/^Léa voit l'image fixe de la célébration de l'univers « Princesses et fées », avec « Magique ! », sans mouvement$/, async ({ page }) => {
  await verifierLImageFixe(page, "princesse", VARIANTES_POSSIBLES_DE_LUMI, "Magique !");
});

Then(/^Léa voit l'image fixe de la célébration de l'univers « Police », avec « Enquête résolue ! », sans mouvement$/, async ({ page }) => {
  await verifierLImageFixe(page, "police", VARIANTES_POSSIBLES_D_AGENT_MAX, "Enquête résolue !");
});

Then(/^Léa voit l'image fixe de la célébration de l'univers « Pompiers », avec « Mission accomplie ! », sans mouvement$/, async ({ page }) => {
  await verifierLImageFixe(page, "pompier", VARIANTES_POSSIBLES_DE_CAPITAINE_SAM, "Mission accomplie !");
});

async function verifierLImageFixe(page: Page, univers: Univers, variantes: RegExp, cri: string): Promise<void> {
  const celebration = await attendreLaScene(page, univers);
  await expect(celebration).toHaveAttribute("data-mouvements", "reduits");
  await expect(celebration).toHaveAttribute("data-etat", "terminee");
  await expect(celebration).toHaveAttribute("data-variante", variantes);
  await attendreLeCri(page, cri);
  await expect(page.getByTestId("confettis-de-la-celebration")).toHaveCount(0);
  const animationsEnCours = await celebration.evaluate(
    (element) => element.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length,
  );
  expect(animationsEnCours, "animations en cours dans la scène").toBe(0);
}

// --- Alors : la célébration commune

Then(/^la célébration commune n'est pas jouée$/, async ({ page }) => {
  await attendreLaFinDuDefiOuDeLaSeance(page);
  await laisserSeDerouler(page);
  await expect(page.getByTestId("confettis")).toHaveCount(0);
  const observation = await observer(page);
  expect(observation.vu.filter((vu) => vu.startsWith("confettis:")), "confettis de la célébration commune").toEqual([]);
  const jouees = noms(depuisLaMarque(observation));
  const personnage = PERSONNAGE_DE_L_UNIVERS[(await page.locator(".application").getAttribute("data-univers")) ?? "sports"] ?? "Coach Léo";
  expect(jouees.filter((nom) => nom === fichierDe(musiqueDe(personnage))), "la musique est entendue une seule fois").toHaveLength(1);
  expect(jouees, "l'effet sonore de la célébration commune ne s'y ajoute pas").not.toContain("seance-terminee");
});

// --- Alors : le petit personnage guide à côté de la bulle

const petitPersonnage = (page: Page): Locator => page.getByTestId("personnage-guide");

async function verifierQueLaBulleGardeSesParoles(page: Page): Promise<void> {
  await expect(bulle(page)).toBeVisible({ timeout: DELAI_DE_L_ATTENTE_MS });
  await expect(bulle(page)).not.toHaveText("");
  const conteneur = (await finDuDefi(page).count()) > 0 ? finDuDefi(page) : page;
  await expect(conteneur.getByRole("button", { name: "Réécouter", exact: true })).toBeVisible();
}

Then(
  /^Coach Léo n'apparaît qu'une fois, dans la célébration de l'univers, la bulle gardant ses paroles$/,
  async ({ page }) => {
    await attendreLaScene(page);
    await verifierQueLaBulleGardeSesParoles(page);
    await expect(petitPersonnage(page), "le petit personnage guide à côté de la bulle").toHaveCount(0);
  },
);

Then(
  /^Lili n'apparaît qu'une fois, dans la célébration de l'univers, la bulle gardant ses paroles$/,
  async ({ page }) => {
    await attendreLaScene(page, "danse");
    await verifierQueLaBulleGardeSesParoles(page);
    await expect(petitPersonnage(page), "le petit personnage guide à côté de la bulle").toHaveCount(0);
  },
);

Then(
  /^Noisette n'apparaît qu'une fois, dans la célébration de l'univers, la bulle gardant ses paroles$/,
  async ({ page }) => {
    await attendreLaScene(page, "animaux");
    await verifierQueLaBulleGardeSesParoles(page);
    await expect(petitPersonnage(page), "le petit personnage guide à côté de la bulle").toHaveCount(0);
  },
);

Then(
  /^Lumi n'apparaît qu'une fois, dans la célébration de l'univers, la bulle gardant ses paroles$/,
  async ({ page }) => {
    await attendreLaScene(page, "princesse");
    await verifierQueLaBulleGardeSesParoles(page);
    await expect(petitPersonnage(page), "le petit personnage guide à côté de la bulle").toHaveCount(0);
  },
);

Then(
  /^Agent Max n'apparaît qu'une fois, dans la célébration de l'univers, la bulle gardant ses paroles$/,
  async ({ page }) => {
    await attendreLaScene(page, "police");
    await verifierQueLaBulleGardeSesParoles(page);
    await expect(petitPersonnage(page), "le petit personnage guide à côté de la bulle").toHaveCount(0);
  },
);

Then(
  /^Capitaine Sam n'apparaît qu'une fois, dans la célébration de l'univers, la bulle gardant ses paroles$/,
  async ({ page }) => {
    await attendreLaScene(page, "pompier");
    await verifierQueLaBulleGardeSesParoles(page);
    await expect(petitPersonnage(page), "le petit personnage guide à côté de la bulle").toHaveCount(0);
  },
);

Then(/^Coach Léo apparaît à côté de la bulle de ses paroles$/, async ({ page }) => {
  await attendreLaFinDuDefiOuDeLaSeance(page);
  await verifierQueLaBulleGardeSesParoles(page);
  await expect(petitPersonnage(page)).toHaveCount(1);
  await expect(petitPersonnage(page)).toHaveAttribute("data-personnage-guide", "Coach Léo");
  await expect(petitPersonnage(page)).toBeVisible();
});

// --- Alors : la musique

Then(new RegExp(`^Léa entend la musique de la célébration d(?:e |')(${PERSONNAGES})$`), async ({ page }, personnage: string) => {
  await expect.poll(async () => noms(depuisLaMarque(await observer(page))), { timeout: DELAI_DE_L_ATTENTE_MS }).toContain(
    fichierDe(musiqueDe(personnage)),
  );
});

Then(
  new RegExp(
    `^Léa entend la musique de la célébration d(?:e |')(${PERSONNAGES}), puis \\1 dit « Bravo Léa ! Tu as relevé le défi (\\d+) ! »$`,
  ),
  async ({ page }, personnage: string, numero: string) => {
    await effetPuisParole(page, [musiqueDe(personnage)], "felicitation", true);
    await expect(bulle(page)).toHaveText(`Bravo Léa ! Tu as relevé le défi ${numero} !`);
  },
);

Then(
  new RegExp(
    `^Léa entend la musique de la célébration d(?:e |')(${PERSONNAGES}), puis \\1 dit « (Bravo Léa ! Tu as relevé le grand défi [^«»]+ !) »$`,
  ),
  async ({ page }, personnage: string, parole: string) => {
    await effetPuisParole(page, [musiqueDe(personnage)], "felicitation", true);
    await expect(bulle(page)).toHaveText(parole);
  },
);

Then(
  /^Léa entend la musique de la célébration de Noisette puis l'effet sonore « ([^«»]+) », puis Noisette dit sa phrase de fin$/,
  async ({ page }, effet: string) => {
    await effetPuisParole(page, [musiqueDe("Noisette"), effet], "felicitation", true);
  },
);

Then(
  /^Léa entend l'effet sonore « ([^«»]+) », puis (Coach Léo|Lumi|Agent Max|Capitaine Sam|Lili) dit « ([^«»]+) »$/,
  async ({ page }, effet: string, _personnage: string, texte: string) => {
    await effetPuisParole(page, [effet], "felicitation", true);
    await expect(bulle(page)).toHaveText(normaliser(texte));
  },
);

Then(new RegExp(`^Léa entend la musique de la célébration d(?:e |')(${PERSONNAGES}) jusqu'au bout$`), async ({ page }, personnage: string) => {
  await libererLesEffets(page);
  const jouees = (await observer(page)).entrees.filter((entree) => entree.nom === fichierDe(musiqueDe(personnage)));
  expect(jouees.length).toBeGreaterThan(0);
  for (const entree of jouees) expect(entree.arrete, "la musique n'est pas coupée").toBe(false);
});

Then(new RegExp(`^Léa n'entend plus la musique de la célébration d(?:e |')(${PERSONNAGES})$`), async ({ page }, personnage: string) => {
  await verifierQueLEffetEstCoupe(page, [fichierDe(musiqueDe(personnage))]);
});

// --- Alors : boutons et lecteurs d'écran

Then(/^« Mon parcours » et « Accueil » mesurent au moins 44 px de haut$/, async ({ page }) => {
  for (const nom of ["Mon parcours", "Accueil"]) {
    const bouton = finDuDefi(page).getByRole("button", { name: nom, exact: true });
    await expect(bouton).toBeVisible({ timeout: DELAI_DE_L_ATTENTE_MS });
    const boite = await bouton.boundingBox();
    expect(boite?.height ?? 0, `hauteur de « ${nom} »`).toBeGreaterThanOrEqual(44);
  }
});

Then(/^les lecteurs d'écran n'annoncent ni « BUT ! » ni le dessin de la célébration$/, async ({ page }) => {
  await verifierQueLaSceneEstMuettePourLesLecteursDEcran(page, "sports", "BUT !");
});

Then(/^les lecteurs d'écran n'annoncent ni « Bravo ! » ni le dessin de la célébration$/, async ({ page }) => {
  await verifierQueLaSceneEstMuettePourLesLecteursDEcran(page, "danse", "Bravo !");
});

Then(/^les lecteurs d'écran n'annoncent ni « Hourra ! » ni le dessin de la célébration$/, async ({ page }) => {
  await verifierQueLaSceneEstMuettePourLesLecteursDEcran(page, "animaux", "Hourra !");
});

Then(/^les lecteurs d'écran n'annoncent ni « Magique ! » ni le dessin de la célébration$/, async ({ page }) => {
  await verifierQueLaSceneEstMuettePourLesLecteursDEcran(page, "princesse", "Magique !");
});

Then(/^les lecteurs d'écran n'annoncent ni « Enquête résolue ! » ni le dessin de la célébration$/, async ({ page }) => {
  await verifierQueLaSceneEstMuettePourLesLecteursDEcran(page, "police", "Enquête résolue !");
});

Then(/^les lecteurs d'écran n'annoncent ni « Mission accomplie ! » ni le dessin de la célébration$/, async ({ page }) => {
  await verifierQueLaSceneEstMuettePourLesLecteursDEcran(page, "pompier", "Mission accomplie !");
});

/** Le cri est cherché tel quel : la bulle « Bravo Léa ! … » reste lisible. */
async function verifierQueLaSceneEstMuettePourLesLecteursDEcran(page: Page, univers: Univers, cri: string): Promise<void> {
  const celebration = await attendreLaScene(page, univers);
  await attendreLeCri(page, cri);
  await attendreLaFinDeLaScene(page);
  await expect(celebration).toHaveAttribute("aria-hidden", "true");
  await expect(celebration.locator("[aria-live], [role=status], [role=alert], [role=img], [aria-label]")).toHaveCount(0);
  const exposes = await page.evaluate((texte) =>
    [...document.querySelectorAll("body *")].filter((element) =>
      element.children.length === 0 && (element.textContent ?? "").trim() === texte && element.closest("[aria-hidden=true]") === null
    ).length, cri);
  expect(exposes, `éléments qui portent « ${cri} » sans être cachés aux lecteurs d'écran`).toBe(0);
  await expect(page.locator("[aria-live], [role=status], [role=alert]").filter({ hasText: new RegExp(`^${cri}$`) })).toHaveCount(0);
}

Then(
  /^(?:aucun confetti ni (?:pétale|feuille|étincelle du jardin|pétale de la caserne) ne tombe|ni les confettis de la célébration commune ni les confettis du commissariat ne tombent)$/,
  async ({ page }) => {
    await attendreLaFinDuDefiOuDeLaSeance(page);
    await laisserSeDerouler(page);
    await expect(page.getByTestId("confettis-de-la-celebration")).toHaveCount(0);
    await expect(page.getByTestId("confettis")).toHaveCount(0);
    const observation = await observer(page);
    expect(observation.vu.filter((vu) => vu.startsWith("confettis:")), "confettis").toEqual([]);
  },
);

// --- Alors : le moment « matière réussie » de la fin de la séance (livraison 106g)
//
// Ces étapes ont le texte de celles de #24, #97 et #137 : elles sont réservées à #106 et limitées aux annonces de ces scénarios,
// pour que les autres annonces de la fin du défi gardent leurs étapes.

const { Then: ThenDe106 } = createBdd(test, { tags: "@issue-106" });

const annonceDeLaMatiereReussie = (page: Page): Locator => page.getByTestId("annonce-de-la-matiere-reussie");

ThenDe106(/^la fin de la séance annonce « (Matière réussie !) »$/, async ({ page }, texte: string) => {
  await attendreLaFinDeLaSeance(page);
  const annonce = annonceDeLaMatiereReussie(page);
  await expect(annonce).toHaveText(texte, { timeout: DELAI_DE_L_ATTENTE_MS });
  await expect(annonce).toHaveAttribute("role", "status");
});

ThenDe106(/^la fin de la séance annonce « (Matière réussie !) », sans mouvement$/, async ({ page }, texte: string) => {
  await attendreLaFinDeLaSeance(page);
  const annonce = annonceDeLaMatiereReussie(page);
  await expect(annonce).toHaveText(texte, { timeout: DELAI_DE_L_ATTENTE_MS });
  await laisserSeDerouler(page);
  const animationsEnCours = await annonce.evaluate(
    (element) => element.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length,
  );
  expect(animationsEnCours, "animations en cours dans l'annonce").toBe(0);
});

ThenDe106(/^la fin de la séance n'annonce pas « (Matière réussie !) »$/, async ({ page }, texte: string) => {
  await attendreLaFinDeLaSeance(page);
  await laisserSeDerouler(page);
  await expect(annonceDeLaMatiereReussie(page)).toHaveText("");
  await expect(page.getByTestId("fin-de-seance")).not.toContainText(texte);
});

ThenDe106(/^les lecteurs d'écran annoncent une seule fois « (Matière réussie !) »$/, async ({ page }, texte: string) => {
  await attendreLaFinDeLaSeance(page);
  await expect(annonceDeLaMatiereReussie(page)).toHaveText(texte, { timeout: DELAI_DE_L_ATTENTE_MS });
  await laisserSeDerouler(page);
  await laisserPasserLeDelaiDeLecture(page);
  expect((await observer(page)).annonces.filter((annonce) => annonce.includes(texte)), `« ${texte} » reprise dans l'annonce des étoiles`).toEqual([]);
  await expect(annonceDeLaMatiereReussie(page)).toHaveCount(1);
  await expect(page.locator("[aria-live], [role=status], [role=alert]").filter({ hasText: texte })).toHaveCount(1);
});

// --- Alors : la danse de victoire et la tenue portée dans la scène (livraison 106h)
//
// La racine de la scène porte `data-tenue="<clé>"` (absent sans tenue) ; chaque tracé d'une tenue garde `data-tenue-dessin`.

const UNIVERS_DE_LA_SCENE: Record<string, { univers: Univers; cri: string }> = {
  "Sports": { univers: "sports", cri: "BUT !" },
  "Animaux de la forêt": { univers: "animaux", cri: "Hourra !" },
  "Princesses et fées": { univers: "princesse", cri: "Magique !" },
};

async function verifierQueLaScenePorte(page: Page, univers: Univers, libelleDeLaTenue: string): Promise<Locator> {
  const celebration = await attendreLaScene(page, univers);
  const cle = cleDeLaTenue(libelleDeLaTenue);
  await expect(celebration).toHaveAttribute("data-tenue", cle);
  await expect(celebration.locator(`[data-tenue-dessin^="${cle}"]`).first(), `tracé de « ${libelleDeLaTenue} » dans la scène`).toBeAttached();
  return celebration;
}

Then(
  new RegExp(
    `^Coach Léo joue la célébration de l'univers « Sports » en portant « ([^«»]+) » : il marque un but, puis fait la glissade à genoux, l'avion ou la danse avec clin d'œil$`,
  ),
  async ({ page }, tenue: string) => {
    const celebration = await verifierQueLaScenePorte(page, "sports", tenue);
    await expect(celebration).toHaveAttribute("data-variante", VARIANTES_POSSIBLES);
    await attendreLeCri(page, "BUT !");
    await attendreLaFinDeLaScene(page);
  },
);

Then(
  /^(Coach Léo|Noisette|Lumi) joue la célébration de l'univers « (Sports|Animaux de la forêt|Princesses et fées) » en portant « ([^«»]+) »$/,
  async ({ page }, _personnage: string, univers: string, tenue: string) => {
    const scene = UNIVERS_DE_LA_SCENE[univers];
    if (!scene) throw new Error(`Univers de la scène inconnu : « ${univers} »`);
    const { univers: cleDeLUnivers, cri } = scene;
    await verifierQueLaScenePorte(page, cleDeLUnivers, tenue);
    await attendreLeCri(page, cri);
    await attendreLaFinDeLaScene(page);
  },
);

Then(
  /^Coach Léo joue une seule fois la célébration de l'univers « Sports », en portant « ([^«»]+) »$/,
  async ({ page }, tenue: string) => {
    const celebration = await verifierQueLaScenePorte(page, "sports", tenue);
    const variante = await celebration.getAttribute("data-variante");
    await attendreLeCri(page, "BUT !");
    await attendreLaFinDeLaScene(page);
    await laisserSeDerouler(page);
    await expect(scene(page), "une seule scène de célébration de l'univers").toHaveCount(1);
    await expect(scene(page)).toHaveAttribute("data-variante", variante ?? VARIANTES_POSSIBLES);
  },
);

Then(
  /^dans l'image fixe, Coach Léo porte « ([^«»]+) »$/,
  async ({ page }, tenue: string) => {
    const celebration = await verifierQueLaScenePorte(page, "sports", tenue);
    await expect(celebration).toHaveAttribute("data-mouvements", "reduits");
    await expect(celebration).toHaveAttribute("data-etat", "terminee");
  },
);

const annonceDeLaTenueRecue = (page: Page): Locator => page.getByTestId("annonce-de-la-tenue");

ThenDe106(
  /^la fin de la séance annonce « (Matière réussie !) », puis, pour Coach Léo, « ([^«»]+) »$/,
  async ({ page }, matiere: string, tenue: string) => {
    await attendreLaFinDeLaSeance(page);
    await expect(annonceDeLaMatiereReussie(page)).toHaveText(matiere, { timeout: DELAI_DE_L_ATTENTE_MS });
    const annonce = annonceDeLaTenueRecue(page);
    await montrerLaCarteDeLaFin(page, "tenue");
    await expect(annonce).toBeVisible({ timeout: DELAI_DE_L_ATTENTE_MS });
    await expect(annonce.getByText("Pour Coach Léo", { exact: true })).toBeVisible();
    await expect(annonce.getByText(tenue, { exact: true })).toBeVisible();
    const tenueApresLaMatiere = await annonceDeLaMatiereReussie(page).evaluate(
      (premier, deuxieme) => Boolean(premier.compareDocumentPosition(deuxieme as Node) & Node.DOCUMENT_POSITION_FOLLOWING),
      await annonce.elementHandle(),
    );
    expect(tenueApresLaMatiere, "l'annonce de la tenue vient après « Matière réussie ! »").toBe(true);
  },
);

// Réponse 106.50 : le titre et la phrase de l'encart restent, seul le petit dessin du personnage guide est retiré.
ThenDe106(/^pendant la célébration, l'encart « Pour Coach Léo » ne montre pas le petit dessin de Coach Léo$/, async ({ page }) => {
  // #219 : la scène se joue au temps 1, la carte de la tenue (cachée pendant ce temps) vient au temps 2.
  await attendreLaScene(page, "sports");
  const annonce = annonceDeLaTenueRecue(page);
  await expect(annonce.getByText("Pour Coach Léo", { exact: true })).toBeAttached({ timeout: DELAI_DE_L_ATTENTE_MS });
  await expect(scene(page)).toHaveCount(1);
  await expect(annonce.getByTestId("personnage-guide-de-l-annonce")).toHaveCount(0);
});

// Réponse 106.48 : seule l'annonce de #102, une seule fois ; le cri de victoire et le dessin restent muets (étape suivante du scénario).
ThenDe106(
  /^les lecteurs d'écran annoncent une seule fois « ((?:Coach Léo|Noisette|Lumi) a reçu [^«»]+) »$/,
  async ({ page }, texte: string) => {
    await attendreLaFinDeLaSeance(page);
    const annonce = annonceDeLaTenueRecue(page);
    await expect(annonce).toHaveAttribute("role", "status");
    await montrerLaCarteDeLaFin(page, "tenue");
    await expect(annonce.getByText(texte, { exact: true })).toBeVisible({ timeout: DELAI_DE_L_ATTENTE_MS });
    await laisserSeDerouler(page);
    await laisserPasserLeDelaiDeLecture(page);
    await expect(page.locator("[aria-live], [role=status], [role=alert]").filter({ hasText: texte })).toHaveCount(1);
  },
);
