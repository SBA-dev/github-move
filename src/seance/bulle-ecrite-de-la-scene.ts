/** Sous cette largeur la bulle écrite de la scène serait illisible, 80 px dans la boîte à jetons (163.21). */
const LARGEUR_MINIMALE_DE_LA_BULLE_ECRITE_PX = 100;

/**
 * La largeur où se jouera la scène de réponse fausse : celle que la zone de parole lui réserve pendant une question
 * (`--taille-de-la-scene-de-reponse-fausse`, #209), sinon celle du dessin du personnage guide qu'elle remplace.
 */
export function largeurDeLaScene(tailleReservee: string, largeurDuDessin: number): number {
  const taille = parseFloat(tailleReservee);
  return Number.isNaN(taille) ? largeurDuDessin : taille;
}

/** La petite bulle écrite (« oh ! ») n'est montrée que sur une scène assez grande pour qu'on la lise (163.21). */
export const laSceneMontreSaBulleEcrite = (largeur: number) => largeur >= LARGEUR_MINIMALE_DE_LA_BULLE_ECRITE_PX;
