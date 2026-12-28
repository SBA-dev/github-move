/** L'état d'un pas du chemin de la séance : le pas d'une question réussie, celui de la question à réussir, ou un pas plus loin. */
export type EtatDuPas = "fait" | "prochain" | "a-faire";

type AvancementDuChemin = {
  readonly questionsReussies: number;
  readonly total: number;
};

/** Un pas par question de la séance : les questions réussies remplissent les premiers pas, le suivant est le prochain pas (#218). */
export function pasDuChemin({ questionsReussies, total }: AvancementDuChemin): readonly EtatDuPas[] {
  const faits = Math.min(Math.max(questionsReussies, 0), total);
  return Array.from({ length: total }, (_, rang): EtatDuPas => {
    if (rang < faits) return "fait";
    return rang === faits ? "prochain" : "a-faire";
  });
}
