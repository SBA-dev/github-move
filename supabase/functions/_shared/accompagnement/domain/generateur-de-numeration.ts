import type { EtapeDeLecon, ExerciceBulles, ExerciceClasser, Niveau } from "../../catalogue/domain/index.ts";
import { type ContenuDeLecon, titreAvecLesPremiers } from "./contenu-de-lecon.ts";
import {
  chiffreDuRang,
  ecrireUnNombre,
  type NombreDuTableau,
  nombresDeLaLecon,
  nomDuRang,
  type Rang,
  rangsDuNiveau,
  rangsDuNombre,
} from "./tableau-de-numeration.ts";
import type { TexteDuParent } from "./texte-du-parent.ts";

const NOMBRE_MAXIMAL_DE_QUESTIONS = 6;
const NOMBRE_D_AUTRES_CHOIX = 2;

export function leconDeNumeration(
  texte: TexteDuParent,
  niveau: Niveau,
): { contenu: ContenuDeLecon; ecartes: string[] } {
  const nombres = nombresDeLaLecon(texte, niveau);
  return {
    contenu: {
      titre: titreAvecLesPremiers("Numération", texte.elements()),
      etapes: [etapeDuTableau(nombres.slice(0, 1), niveau)],
      exercices: [classement(nombres, niveau), bulles(nombres)],
    },
    ecartes: [],
  };
}

function etapeDuTableau(premierNombre: NombreDuTableau[], niveau: Niveau): EtapeDeLecon {
  const maisons = rangsDuNiveau(niveau).map((rang) => `les ${nomDuRang(rang)}`).join(", ");
  return {
    texte: `Dans un nombre, chaque chiffre a sa maison. En partant de la droite : ${maisons}.`,
    exemples: premierNombre.map((nombre) => `${nombre.ecrit()} = ${decomposition(nombre)}`),
  };
}

function decomposition(nombre: NombreDuTableau): string {
  return rangsDuNombre(nombre)
    .map((rang, position) => ({ position, chiffre: chiffreDuRang(nombre, rang) }))
    .reverse()
    .filter(({ chiffre }) => chiffre !== 0)
    .map(({ position, chiffre }) => ecrireUnNombre(chiffre * 10 ** position))
    .join(" + ");
}

function classement(nombres: NombreDuTableau[], niveau: Niveau): ExerciceClasser {
  return {
    type: "classer",
    titre: "Chaque chiffre dans sa maison",
    consigne: "Range chaque chiffre dans sa maison du tableau de numération.",
    groupes: rangsDuNiveau(niveau).reverse().map((rang) => ({ id: rang, nom: nomDuRang(rang) })),
    items: nombres.flatMap((nombre) =>
      rangsDuNombre(nombre).reverse().map((rang) => ({
        texte: `le ${chiffreDuRang(nombre, rang)} de ${nombre.ecrit()}`,
        groupe: rang,
      }))
    ),
  };
}

function bulles(nombres: NombreDuTableau[]): ExerciceBulles {
  return {
    type: "bulles",
    titre: "Le chiffre des…",
    questions: nombres
      .flatMap((nombre) => rangsDuNombre(nombre).reverse().map((rang) => question(nombre, rang)))
      .slice(0, NOMBRE_MAXIMAL_DE_QUESTIONS),
  };
}

function question(nombre: NombreDuTableau, rang: Rang): ExerciceBulles["questions"][number] {
  const reponse = String(chiffreDuRang(nombre, rang));
  const autres = String(nombre.valeur).split("").filter((chiffre) => chiffre !== reponse);
  return {
    question: `Dans ${nombre.ecrit()}, quel est le chiffre des ${nomDuRang(rang)} ?`,
    choix: [reponse, ...autres.slice(0, NOMBRE_D_AUTRES_CHOIX)],
    reponse,
  };
}
