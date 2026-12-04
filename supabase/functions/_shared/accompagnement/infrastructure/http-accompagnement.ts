import { type Matiere, matiereDeCode, Niveau, NiveauInconnu, toutesLesMatieres } from "../../catalogue/domain/index.ts";
import { ProfilEnfantIntrouvable } from "../../famille/domain/erreurs.ts";
import {
  EntreeInvalide,
  lireLeCorpsJson,
  NonAuthentifie,
  ouvrirLaSessionDuParent,
  repondre,
  type SessionDuParent,
  texteObligatoire,
  uuidObligatoire,
} from "../../famille/infrastructure/http-famille.ts";
import {
  AucuneCitationDansLaSection,
  AucuneSectionDuProgramme,
  AucunExerciceChoisi,
  ExercicesPossiblesChanges,
  LeconDeMathsImpossibleAPreparer,
  LeconImpossibleAPreparer,
  LeconPersonnelleIntrouvable,
  LeconPersonnelleInvalide,
  ParentNonRattache,
  TexteTropCourt,
  TexteTropLong,
} from "../domain/erreurs.ts";

export { EntreeInvalide };

const PREFIXE_D_UNE_LECON_PERSONNELLE = "perso-";
const LONGUEUR_MAXIMALE_D_UN_IDENTIFIANT = 100;
const NOMBRE_MAXIMAL_D_EXERCICES_CHOISIS = 3;
// Le domaine borne le texte à 3000 caractères après un `trim()` : cette limite évite seulement de lire un corps démesuré.
const LONGUEUR_MAXIMALE_DU_CORPS_DU_TEXTE = 10000;
const CHOIX_INVALIDE = "Chaque exercice choisi doit avoir un rang de 0 à 2 et un type.";

export type CorpsDeCreation = {
  profil: string;
  texte: string;
  niveau: Niveau;
  matiere?: Matiere;
  exercicesChoisis?: ExerciceChoisiDemande[];
};

type ExerciceChoisiDemande = { rang: number; type: string };

export function lireLaCreation(corps: Record<string, unknown>): CorpsDeCreation {
  const texte = corps.texte;
  if (typeof texte !== "string" || texte.length > LONGUEUR_MAXIMALE_DU_CORPS_DU_TEXTE) {
    throw new EntreeInvalide("Le champ « texte » doit être un texte.");
  }
  const matiere = lireLaMatiere(corps.matiere);
  const exercicesChoisis = lireLesExercicesChoisis(corps.exercicesChoisis);
  return {
    profil: uuidObligatoire(corps, "profil"),
    texte,
    niveau: Niveau.de(texteObligatoire(corps, "niveau")),
    ...(matiere ? { matiere } : {}),
    ...(exercicesChoisis ? { exercicesChoisis } : {}),
  };
}

function lireLesExercicesChoisis(bruts: unknown): ExerciceChoisiDemande[] | undefined {
  if (bruts === undefined) return undefined;
  if (!Array.isArray(bruts) || bruts.length < 1 || bruts.length > NOMBRE_MAXIMAL_D_EXERCICES_CHOISIS) {
    throw new EntreeInvalide("Le champ « exercicesChoisis » doit contenir de 1 à 3 exercices.");
  }
  return bruts.map((brut) => {
    if (typeof brut !== "object" || brut === null) throw new EntreeInvalide(CHOIX_INVALIDE);
    const { rang, type } = brut as Record<string, unknown>;
    if (
      typeof rang !== "number" || !Number.isInteger(rang) || rang < 0 || rang >= NOMBRE_MAXIMAL_D_EXERCICES_CHOISIS ||
      typeof type !== "string"
    ) throw new EntreeInvalide(CHOIX_INVALIDE);
    return { rang, type };
  });
}

function lireLaMatiere(brute: unknown): Matiere | undefined {
  if (brute === undefined) return undefined;
  const code = toutesLesMatieres().find((matiere) => matiere.code === brute)?.code;
  if (code === undefined) throw new EntreeInvalide("Le champ « matiere » n'est pas une matière connue.");
  return matiereDeCode(code);
}

export function lireLaSuppression(corps: Record<string, unknown>): { lecon: string } {
  const lecon = texteObligatoire(corps, "lecon");
  if (
    !lecon.startsWith(PREFIXE_D_UNE_LECON_PERSONNELLE) || lecon.length > LONGUEUR_MAXIMALE_D_UN_IDENTIFIANT
  ) throw new EntreeInvalide("Le champ « lecon » doit être l'identifiant d'une leçon personnelle.");
  return { lecon };
}

export function statutEtMessage(cause: unknown): { statut: number; message: string } {
  if (cause instanceof NonAuthentifie) return { statut: 401, message: "Connecte-toi pour continuer." };
  if (cause instanceof ParentNonRattache || cause instanceof ProfilEnfantIntrouvable) {
    return { statut: 404, message: new ProfilEnfantIntrouvable().message };
  }
  if (cause instanceof LeconPersonnelleIntrouvable) return { statut: 404, message: cause.message };
  if (
    cause instanceof EntreeInvalide || cause instanceof NiveauInconnu || cause instanceof TexteTropCourt ||
    cause instanceof TexteTropLong || cause instanceof AucuneSectionDuProgramme ||
    cause instanceof AucuneCitationDansLaSection || cause instanceof LeconImpossibleAPreparer ||
    cause instanceof LeconDeMathsImpossibleAPreparer || cause instanceof AucunExerciceChoisi ||
    cause instanceof ExercicesPossiblesChanges
  ) return { statut: 400, message: cause.message };
  if (cause instanceof LeconPersonnelleInvalide) {
    return { statut: 422, message: "Cette leçon n'a pas pu être vérifiée." };
  }
  return { statut: 500, message: "La leçon personnelle n'a pas pu être enregistrée." };
}

/** Gabarit des fonctions d'écriture d'Accompagnement : méthode, session du parent, corps, erreurs métier en codes HTTP. */
export async function traiterUneEcritureDAccompagnement(
  requete: Request,
  ecrire: (session: SessionDuParent, corps: Record<string, unknown>) => Promise<unknown>,
  origines: readonly string[],
): Promise<Response> {
  if (requete.method === "OPTIONS") return repondre(requete, origines, 204, null);
  if (requete.method !== "POST") {
    return repondre(requete, origines, 405, { error: { message: "Méthode non autorisée." } });
  }
  try {
    const session = await ouvrirLaSessionDuParent(requete);
    const corps = lireLeCorpsJson(await requete.text());
    return repondre(requete, origines, 200, await ecrire(session, corps));
  } catch (cause) {
    const { statut, message } = statutEtMessage(cause);
    if (statut === 422 || statut === 500) {
      console.error("Écriture d'Accompagnement refusée ou en échec :", cause instanceof Error ? cause.name : "erreur");
    }
    return repondre(requete, origines, statut, { error: { message } });
  }
}
