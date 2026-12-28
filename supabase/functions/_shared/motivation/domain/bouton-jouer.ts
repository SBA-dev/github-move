import { propositionDeLaQueteDuJour } from "./paroles-de-la-quete.ts";
import type { LeconDuJourProposee, QueteDuJour } from "./quete-du-jour.ts";

/** Ce que l'accueil sait du jour : la quête, la leçon du jour, les questions dues et le test de départ à faire. */
export type EntreesDuBoutonJouer = {
  quete: QueteDuJour;
  leconDuJour: LeconDuJourProposee;
  nombreDeQuestionsDues: number | undefined;
  testDeDepartAProposer: boolean;
};

/** Ce que fait le bouton « Jouer » de l'accueil. Calculé, jamais enregistré. */
export type ActionDuBoutonJouer =
  | { genre: "testDeDepart" }
  | { genre: "revision"; nombreDeQuestionsDues: number }
  | { genre: "lecon"; lecon: string; titre: string }
  | { genre: "parcours" };

/** Une autre idée du jour, repliée sous « Autre chose ». */
export type AutreIdee = "revision" | "leconDuJour";

/**
 * Le test de départ tant qu'il n'est pas fait, sinon la quête du jour ; une fois la quête accomplie (ou sans quête),
 * la suite : la leçon du jour, ou « Mon parcours » quand tout le parcours est réussi. Rien à jouer : pas de bouton.
 */
export function boutonJouer(entrees: EntreesDuBoutonJouer): ActionDuBoutonJouer | undefined {
  const { quete, leconDuJour, testDeDepartAProposer } = entrees;
  if (testDeDepartAProposer) return { genre: "testDeDepart" };
  if (quete.genre === "revision") return { genre: "revision", nombreDeQuestionsDues: quete.nombreDeQuestionsDues };
  if (quete.genre === "lecon") return { genre: "lecon", lecon: quete.lecon, titre: quete.titre };
  return suite(leconDuJour);
}

function suite(leconDuJour: LeconDuJourProposee): ActionDuBoutonJouer | undefined {
  if (leconDuJour.genre === "aJouer") return { genre: "lecon", lecon: leconDuJour.lecon, titre: leconDuJour.titre };
  if (leconDuJour.genre === "parcoursFini") return { genre: "parcours" };
  return undefined;
}

const REJOUER = "On rejoue une leçon pour gagner des étoiles ?";

/** Ce que le personnage guide dit du bouton « Jouer », au-dessus de lui. */
export function paroleDuBoutonJouer(entrees: EntreesDuBoutonJouer): string | undefined {
  const action = boutonJouer(entrees);
  if (action === undefined) return undefined;
  if (action.genre === "testDeDepart") {
    return "Ta quête du jour : un petit jeu de questions, pour commencer au bon endroit. On y va ?";
  }
  const { quete } = entrees;
  if (quete.genre === "revision" || quete.genre === "lecon") return propositionDeLaQueteDuJour(quete);
  const ensuite = action.genre === "lecon" ? leconAJouer(action.titre, quete.genre === "accomplie") : REJOUER;
  return quete.genre === "accomplie" ? `${propositionDeLaQueteDuJour(quete)} ${ensuite}` : ensuite;
}

function leconAJouer(titre: string, apresLaQuete: boolean): string {
  return apresLaQuete ? `On continue avec la leçon « ${titre} » ?` : `On découvre la leçon « ${titre} » ?`;
}

/** Les propositions du jour que « Jouer » ne fait pas, dans l'ordre des tuiles du jour : « À revoir », puis la leçon du jour. */
export function autresIdeesDuJour(entrees: EntreesDuBoutonJouer): AutreIdee[] {
  const action = boutonJouer(entrees);
  const { leconDuJour, nombreDeQuestionsDues } = entrees;
  const revision: AutreIdee[] = nombreDeQuestionsDues && action?.genre !== "revision" ? ["revision"] : [];
  const leconFaiteParJouer = action?.genre === "lecon" && leconDuJour.genre === "aJouer" &&
    action.lecon === leconDuJour.lecon;
  const lecon: AutreIdee[] = leconDuJour.genre === "aJouer" && !leconFaiteParJouer ? ["leconDuJour"] : [];
  return [...revision, ...lecon];
}
