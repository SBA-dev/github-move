import { type CodeDeNiveau, Niveau } from "../../catalogue/domain/index.ts";
import { NombreDuTableauInvalide } from "./erreurs.ts";
import { TexteDuParent } from "./texte-du-parent.ts";

const RANGS = [
  "unites",
  "dizaines",
  "centaines",
  "unitesDeMille",
  "dizainesDeMille",
  "centainesDeMille",
] as const;

export type Rang = typeof RANGS[number];

const NOMS_DES_RANGS: Record<Rang, string> = {
  unites: "unités",
  dizaines: "dizaines",
  centaines: "centaines",
  unitesDeMille: "unités de mille",
  dizainesDeMille: "dizaines de mille",
  centainesDeMille: "centaines de mille",
};

const NOMBRE_DE_RANGS_PAR_NIVEAU: Record<CodeDeNiveau, number> = {
  CP: 2,
  CE1: 3,
  CE2: 4,
  CM1: 6,
  CM2: 6,
};

const NOMBRES_FIXES_PAR_NIVEAU: Record<CodeDeNiveau, number[]> = {
  CP: [47, 92],
  CE1: [472, 805],
  CE2: [4582, 7031],
  CM1: [346582, 905174],
  CM2: [346582, 905174],
};

const NOMBRES_PAR_LECON = 2;
const NOMBRE_ECRIT = /\d{1,3}(?:[   ]\d{3})+|\d+/g;

export function rangsDuNiveau(niveau: Niveau): Rang[] {
  return RANGS.slice(0, NOMBRE_DE_RANGS_PAR_NIVEAU[niveau.valeur]);
}

export function nomDuRang(rang: Rang): string {
  return NOMS_DES_RANGS[rang];
}

export function rangsDuNombre(nombre: NombreDuTableau): Rang[] {
  return RANGS.slice(0, String(nombre.valeur).length);
}

export function ecrireUnNombre(valeur: number): string {
  return String(valeur).replace(/\B(?=(\d{3})+$)/g, " ");
}

export function chiffreDuRang(nombre: NombreDuTableau, rang: Rang): number {
  return Math.floor(nombre.valeur / 10 ** RANGS.indexOf(rang)) % 10;
}

export class NombreDuTableau {
  private constructor(readonly valeur: number) {}

  static de(valeur: number, niveau: Niveau): NombreDuTableau {
    if (!estUnNombreDuTableau(valeur, niveau)) throw new NombreDuTableauInvalide(valeur);
    return new NombreDuTableau(valeur);
  }

  ecrit(): string {
    return ecrireUnNombre(this.valeur);
  }
}

export function nombresDeLaLecon(texte: TexteDuParent, niveau: Niveau): NombreDuTableau[] {
  const valeurs = [...nombresDuTexte(texte), ...NOMBRES_FIXES_PAR_NIVEAU[niveau.valeur]];
  return [...new Set(valeurs)]
    .filter((valeur) => estUnNombreDuTableau(valeur, niveau))
    .slice(0, NOMBRES_PAR_LECON)
    .map((valeur) => NombreDuTableau.de(valeur, niveau));
}

function nombresDuTexte(texte: TexteDuParent): number[] {
  const ecrits = texte.valeur.match(NOMBRE_ECRIT) ?? [];
  return ecrits.map((ecrit) => Number(ecrit.replace(/\s/g, "")));
}

function estUnNombreDuTableau(valeur: number, niveau: Niveau): boolean {
  if (!Number.isInteger(valeur) || valeur < 10) return false;
  const chiffres = String(valeur);
  return chiffres.length <= rangsDuNiveau(niveau).length &&
    new Set(chiffres).size === chiffres.length;
}
