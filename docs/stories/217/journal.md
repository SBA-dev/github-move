# Journal : story #217

- 2026-12-27 : reprise par une session d'équipe (voie v3, port 5373). Pas de sous-agents disponibles : l'orchestrateur
  tient lui-même chaque rôle (po-acceptance, test-writer, implementer, mr-reviewer, e2e-tester). Taille **M**
  (affichage seul dans des contextes existants, aucune donnée enregistrée). Étape 0 terminée.
- Étape 2 : fiche et scénarios (@issue-217 dans 29, 25 et 31). Question 217.1 résolue par l'agent (couleurs fixes).
  L'issue exige la validation de la planche par le PO avant le merge : PR prête, pas de merge. Étape 2 terminée.
- Étape 3 : RED (`couleurs-des-matieres_test.ts`, étapes E2E) puis GREEN (pictogramme, câblage des 6 écrans, styles
  localisés), refactor (classe du titre du parcours). Étape 3 terminée.
- Étape 4 : review (rôle mr-reviewer) : un sélecteur CSS par identifiant de test remplacé par une classe ; rien d'autre
  de bloquant. APPROUVÉ. Étape 4 terminée.
- Étape 5 : @issue-217 : 10/10 sur telephone, 14/14 sur tablette (hors 360 px et univers). Périmètre telephone
  (#16, #25, #26, #29, #31, #65, #99, #217 : 314 cas) : 205 verts au premier passage, 24 de plus à la relance ;
  8 échecs du changement de niveau de #25/#26 reproduits à l'identique avec le `src/` de `main` (préexistants) ;
  le reste : `page.goto` en dépassement de délai, machine saturée (charge 30 à 38). Captures `@visuel` de #96 :
  4/4 déjà en échec sans #217. Étape 5 terminée sous réserve d'un rejeu à charge normale.
- Après la note CORS (Edge Functions de dev limitées à localhost:5173) : config locale non commitée avec
  `--disable-web-security` et délai de 120 s ; `main` intégré (#216). Unitaires 3394 verts, lint, fmt, tsc, build
  verts. Rejeu des 49 scénarios encore rouges et de @issue-217 : 83/84 verts. Le seul rouge (#29 « la salutation n'est
  dite qu'une seule fois à l'arrivée ») échoue à l'identique avec le `src/` de `main` : préexistant.
