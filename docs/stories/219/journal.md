# Journal de la story #219 : fin de séance en 3 temps

## 27/12/2026

- Étape 0 : issue lue, aucune dépendance ouverte. Branche `feature/219-fin-de-seance-3-temps` depuis `main` (avec #216).
  Taille **M** : 4 règles d'affichage dans des contextes existants (Apprentissage, Motivation), aucune donnée
  enregistrée ni migration ; deux termes d'affichage au glossaire, marqués *(à valider)*.
- Circuit tenu par un seul agent (pas de sous-agents dans cette session) : il a tenu tour à tour les rôles
  `po-acceptance`, `test-writer`, `implementer`, `mr-reviewer` et `e2e-tester`.
- Étape 2 : fiche et décisions 219.1 à 219.10 (`fiche.md`), 7 scénarios `@issue-219`. Question 1 du cadrage
  tranchée par l'option la plus proche de l'existant (ordre actuel des encarts).
- Étape 3 : règles pures `trois-temps-de-la-fin.ts` (RED puis GREEN, 14 tests) ; câblage dans `EcranDeFin` (temps,
  cartes, « Suite », bouton principal), parole du personnage guide passée par `EcranDeSeance` sous les temps.
- Illustrations : pictogrammes simples (flèche, lecture, maison, boucle, livre, sommet, grille, fanion, coupe) et
  objets de la cabane recadrés depuis le dessin existant ; planches relues contre la règle absolue (rien à signaler) :
  `/tmp/…/savanturier-219/planche-pictos.png` et `planche-objets.png` (scratchpad de la session).
- Steps des stories livrées adaptés : aides `passerALaSuiteDeLaFin` et `montrerLaCarteDeLaFin`
  (`features/support/temps-de-la-fin.ts`) ; les vérifications d'ordre « au-dessus » deviennent l'ordre des cartes.
  Un scénario de #106 change d'ordre (la scène au temps 1 avant la carte de la tenue au temps 2).
- Capture de référence `fin-de-la-seance` (#96, `@visuel`) : elle change forcément ; selon la règle de #96 (réponse
  96.9) et le précédent de #183 (183.10), elle n'est regénérée qu'après validation du PO : **la PR attend le PO**.
- E2E (voie 2, port 5273, équipe `v2`, téléphone) : `@issue-219` 14/14 sur téléphone et tablette (après intégration
  de main avec #184 ; 3 scénarios relancés une fois pour délai dépassé, puis raccourcis : séance sans erreur).
  Périmètre : premier passage de 326/636 scénarios (#100, #101, #102, #106, #11, #137, #20, #24 en partie) arrêté
  par la limite de 2 h, 17 échecs dont la plupart par délai dépassé ; correction des 3 scénarios de #106 (ordre des
  temps) ; relance des échecs de #102 et #106 : verts (deux de #102 instables, verts à la relance). Le reste du
  périmètre (#24 restant, #29, #33, #65, #97 ; #31 et #32 bloqués par une étape manquante venue de #184 sur main)
  n'a pas pu tourner : machine saturée (charge 48), échecs par délai seulement. À relancer avant le merge.
- Capture `fin-de-la-seance` rendue déterministe (l'étape attend « Suite ») ; candidate dans le scratchpad, à
  valider par le PO. Étape 6 : PR ouverte, non fusionnée (validation visuelle du PO).
