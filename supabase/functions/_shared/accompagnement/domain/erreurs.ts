export class TexteTropCourt extends Error {
  constructor() {
    super("Colle d'abord un texte.");
    this.name = "TexteTropCourt";
  }
}

export class TexteTropLong extends Error {
  constructor() {
    super("Ton texte est trop long : 3000 caractères au plus.");
    this.name = "TexteTropLong";
  }
}

export class LeconImpossibleAPreparer extends Error {
  constructor() {
    super("Ce texte ne permet pas de préparer une leçon.");
    this.name = "LeconImpossibleAPreparer";
  }
}

export class LeconDeMathsImpossibleAPreparer extends Error {
  constructor() {
    super(
      "Pour l'instant, une leçon de maths se prépare seulement à partir d'un texte sur le tableau de numération. Pour une autre notion, ton enfant trouve les leçons de maths dans « Toutes les leçons ».",
    );
    this.name = "LeconDeMathsImpossibleAPreparer";
  }
}

export class AucuneSectionDuProgramme extends Error {
  constructor() {
    super("Aucune section du programme pour cette classe et cette matière.");
    this.name = "AucuneSectionDuProgramme";
  }
}

export class AucuneCitationDansLaSection extends Error {
  constructor() {
    super("Aucune phrase lisible dans cette section du programme.");
    this.name = "AucuneCitationDansLaSection";
  }
}

export class LeconPersonnelleInvalide extends Error {
  constructor(readonly raison: string) {
    super(`La leçon personnelle est invalide : ${raison}.`);
    this.name = "LeconPersonnelleInvalide";
  }
}

export class ParentNonRattache extends Error {
  constructor() {
    super("Ce parent n'est pas rattaché à ce profil.");
    this.name = "ParentNonRattache";
  }
}

export class LeconPersonnelleIntrouvable extends Error {
  constructor() {
    super("Cette leçon personnelle est introuvable.");
    this.name = "LeconPersonnelleIntrouvable";
  }
}

export class NombreDuTableauInvalide extends Error {
  constructor(readonly valeur: number) {
    super(`${valeur} n'est pas un nombre du tableau de numération de ce niveau.`);
    this.name = "NombreDuTableauInvalide";
  }
}

export class AucunExerciceChoisi extends Error {
  constructor() {
    super("Garde au moins un exercice.");
    this.name = "AucunExerciceChoisi";
  }
}

export class ExercicesPossiblesChanges extends Error {
  constructor() {
    super("Les exercices proposés ont changé : prépare de nouveau la leçon.");
    this.name = "ExercicesPossiblesChanges";
  }
}
