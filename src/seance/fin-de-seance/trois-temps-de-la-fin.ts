/** Une carte du temps 2 : une récompense que la séance vient de faire gagner. */
export type CarteDeRecompense = "matiere" | "cabane" | "tenue" | "episode" | "badge" | "quete" | "defi";

/** Ce que la séance a fait gagner, tel que la fin le connaît. */
export type RecompensesDeLaSeance = {
  readonly matiereReussie: boolean;
  readonly objet: boolean;
  readonly tenue: boolean;
  readonly episode: boolean;
  readonly badge: boolean;
  readonly queteAccomplie: boolean;
  readonly defiOuvert: boolean;
};

/** Temps 1 : les étoiles ; temps 2 : une carte de récompense à la fois ; temps 3 : la suite à choisir. */
export type TempsDeLaFin =
  | { readonly temps: "etoiles" }
  | { readonly temps: "recompenses"; readonly carte: CarteDeRecompense }
  | { readonly temps: "suite" };

export type BoutonPrincipalDeLaFin = "lecon-suivante" | "toutes-les-lecons" | "accueil";

const ORDRE_DES_CARTES: readonly (readonly [CarteDeRecompense, keyof RecompensesDeLaSeance])[] = [
  ["matiere", "matiereReussie"],
  ["cabane", "objet"],
  ["tenue", "tenue"],
  ["episode", "episode"],
  ["badge", "badge"],
  ["quete", "queteAccomplie"],
  ["defi", "defiOuvert"],
];

/** Les cartes du temps 2, dans l'ordre fixe de la décision 219.1. */
export function cartesDeLaFin(recompenses: RecompensesDeLaSeance): readonly CarteDeRecompense[] {
  return ORDRE_DES_CARTES.filter(([, gagnee]) => recompenses[gagnee]).map(([carte]) => carte);
}

function carteOuSuite(carte: CarteDeRecompense | undefined): TempsDeLaFin {
  return carte === undefined ? { temps: "suite" } : { temps: "recompenses", carte };
}

function apresLesEtoiles(cartes: readonly CarteDeRecompense[]): TempsDeLaFin {
  return carteOuSuite(cartes[0]);
}

const rangDansLOrdre = (carte: CarteDeRecompense): number => ORDRE_DES_CARTES.findIndex(([sorte]) => sorte === carte);

/** Le premier temps : les étoiles (ou le score d'une fluence) s'il y en a à montrer, sinon ce qui vient après. */
export function premierTempsDeLaFin(resultatAMontrer: boolean, cartes: readonly CarteDeRecompense[]): TempsDeLaFin {
  return resultatAMontrer ? { temps: "etoiles" } : apresLesEtoiles(cartes);
}

/**
 * Le temps qui suit un toucher sur « Suite ». La carte montrée se repère par sa sorte : une carte connue en retard
 * vient à son tour si elle suit la carte montrée dans l'ordre fixe, sans jamais faire revenir en arrière.
 * La suite est le dernier temps.
 */
export function tempsSuivant(temps: TempsDeLaFin, cartes: readonly CarteDeRecompense[]): TempsDeLaFin {
  if (temps.temps === "etoiles") return apresLesEtoiles(cartes);
  if (temps.temps === "suite") return temps;
  const rangMontre = rangDansLOrdre(temps.carte);
  return carteOuSuite(cartes.find((carte) => rangDansLOrdre(carte) > rangMontre));
}

/** Le seul bouton principal du temps 3 (décision 219.4). */
export function boutonPrincipalDeLaFin(
  { suiteConnue, leconSuivante }: { readonly suiteConnue: boolean; readonly leconSuivante: boolean },
): BoutonPrincipalDeLaFin {
  if (leconSuivante) return "lecon-suivante";
  return suiteConnue ? "toutes-les-lecons" : "accueil";
}
