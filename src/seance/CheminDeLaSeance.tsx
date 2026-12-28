import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { Avancement } from "@domain/apprentissage";
import { pasDuChemin } from "./chemin-de-la-seance.ts";

type Props = {
  readonly avancement: Avancement;
};

/** Durée de l'éclat sur le pas qui vient d'être gagné, en millisecondes. */
const DUREE_DE_L_ECLAT_EN_MS = 600;

/**
 * Avancement de la séance de leçon, sans chiffres à lire (#218) : un chemin d'un pas par question, les pas des questions
 * réussies pleins, dans la couleur de l'univers. Les lecteurs d'écran lisent une barre de progression « 2 sur 15 ».
 * Une question réussie remplit le pas suivant, qui brille un instant (`data-eclat`) ; avec les mouvements réduits, il se
 * remplit d'un coup, sans éclat. Le chemin ne recule jamais : il ne compte que les questions réussies.
 */
export function CheminDeLaSeance({ avancement }: Props) {
  const { questionsReussies, total } = avancement;
  const eclat = useEclatDuPasGagne(questionsReussies);
  return (
    <div
      className="chemin-de-la-seance"
      role="progressbar"
      aria-label="Avancement de la séance"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={questionsReussies}
      aria-valuetext={`${questionsReussies} sur ${total}`}
      data-testid="recipient"
      data-questions-reussies={questionsReussies}
      data-total={total}
      data-complet={avancement.estComplet() ? "true" : "false"}
    >
      {pasDuChemin(avancement).map((etat, rang) => (
        <span
          key={rang}
          className="pas-du-chemin"
          data-testid="pas-du-chemin"
          data-etat={etat}
          data-eclat={eclat && rang === questionsReussies - 1 ? "true" : undefined}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

/** Le pas gagné brille un instant quand une question vient d'être réussie : jamais au premier affichage, jamais avec les mouvements réduits. */
function useEclatDuPasGagne(questionsReussies: number): boolean {
  const mouvementsReduits = useReducedMotion();
  const [eclat, setEclat] = useState(false);
  const dejaVues = useRef(questionsReussies);
  useEffect(() => {
    const gagnee = questionsReussies > dejaVues.current;
    dejaVues.current = questionsReussies;
    if (!gagnee || mouvementsReduits) {
      setEclat(false);
      return;
    }
    setEclat(true);
    const minuteur = setTimeout(() => setEclat(false), DUREE_DE_L_ECLAT_EN_MS);
    return () => clearTimeout(minuteur);
  }, [questionsReussies, mouvementsReduits]);
  return eclat;
}
