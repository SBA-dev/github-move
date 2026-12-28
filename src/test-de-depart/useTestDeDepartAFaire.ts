import { useEffect, useState } from "react";
import { planDuTestDeDepart } from "@domain/apprentissage";
import type { ProfilEnCours } from "@domain/famille";
import { niveauDuProfil } from "../parcours/niveau-du-profil.ts";
import { chargerToutesLesLecons } from "../seance/bibliotheque.ts";
import { hasardDuNavigateur } from "../seance/hasard-navigateur.ts";
import { lireLEtatDuTestDeDepart } from "./etat-du-test-de-depart.ts";

/**
 * Vrai quand l'accueil de l'enfant doit proposer « Mon test de départ » : il n'est pas fait, et la bibliothèque donne au moins une question.
 * Faux sans bibliothèque ou si la lecture échoue (rien à proposer, sans message d'erreur) ; `undefined` tant que la lecture n'est pas
 * finie et hors de l'accueil (`actif`), pour que le bouton « Jouer » n'annonce pas autre chose le temps de la lecture.
 */
export function useTestDeDepartAFaire(profil: ProfilEnCours | undefined, actif: boolean): boolean | undefined {
  const [aFaire, setAFaire] = useState<boolean | undefined>();
  const id = profil?.id;
  const classe = profil?.niveau;
  useEffect(() => {
    setAFaire(undefined);
    const niveau = classe === undefined ? undefined : niveauDuProfil(classe);
    if (!actif || id === undefined) return;
    if (niveau === undefined) {
      setAFaire(false);
      return;
    }
    let annule = false;
    void Promise.all([chargerToutesLesLecons(), lireLEtatDuTestDeDepart(id)]).then(([lecons, etat]) => {
      if (!annule) setAFaire(!etat.fait && planDuTestDeDepart(lecons, niveau, hasardDuNavigateur).length > 0);
    }).catch(() => {
      if (!annule) setAFaire(false);
    });
    return () => {
      annule = true;
    };
  }, [id, classe, actif]);
  return aFaire;
}
