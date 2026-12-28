/**
 * L'endroit où se pose le badge de voix absente : le dernier emplacement accroché, près de la bulle du personnage
 * guide. Le changer ne fait rendre de nouveau que le badge, jamais l'écran qui l'accroche.
 */
export class EmplacementsDuBadge<Emplacement> {
  private emplacement: Emplacement | null = null;
  private readonly abonnes = new Set<() => void>();

  readonly abonner = (abonne: () => void): (() => void) => {
    this.abonnes.add(abonne);
    return () => this.abonnes.delete(abonne);
  };

  readonly lire = (): Emplacement | null => this.emplacement;

  /** Rend la fonction qui retire cet emplacement, s'il est encore celui du badge. */
  readonly accrocher = (emplacement: Emplacement): (() => void) => {
    this.changer(emplacement);
    return () => {
      if (this.emplacement === emplacement) this.changer(null);
    };
  };

  private changer(emplacement: Emplacement | null) {
    this.emplacement = emplacement;
    for (const abonne of this.abonnes) abonne();
  }
}
