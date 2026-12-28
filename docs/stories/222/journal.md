# Journal de la story #222

Branche `feature/222-questions-sans-reponse`, partie de `main` (`1197c7a7`). Base : `main`. Taille **S** (une règle
du pipeline, aucun terme nouveau). Story de contenu : une seule session tient tous les rôles (pas de sous-agents).

- 2026-12-27 : analyse de la bibliothèque. Contrôle naïf (réponse écrite dans la question) : 54 cas, presque tous
  des questions qui écrivent tous les choix. Règle retenue (fiche, décision 2) : 11 cas, dont 7 réécrits et 4
  exceptions justifiées.
- RED : `scripts/tests/test_reponse_donnee.py` (17 tests, tous rouges). GREEN : `reponses_donnees` et
  `reponses_donnees_sans_exception` dans `scripts/build_bibliotheque.py`, appelés par `main()`.
- Contenu : 7 énoncés réécrits dans `scripts/lecons/`, bibliothèque regénérée ; consignes de `fr-cp-syllabes`
  mises à jour dans les scénarios #18, #79 et #183.
- Voix : 6 phrases sans MP3 (test de couverture rouge) ; fabriquées avec `tom-1` (Piper 1.8.0 et modèle dans le
  scratchpad), MP3 témoin d'une phrase existante : même empreinte, même format.
- Étape 3 terminée (pytest 3 018 verts, deno 3 380 verts, tsc, lint, fmt, build).
- E2E du périmètre (#18, #79, #183, #216, `telephone`) : la consigne sans guillemets intérieurs fait passer le
  scénario #79 « relire la consigne au milieu d'un exercice ordre » par l'étape stricte de `voix.steps.ts` ; elle
  attend maintenant une lecture postérieure au toucher, et « Léa demande à réécouter la consigne » attend un silence
  de 1,5 s (la réaction du personnage guide vient après l'effet sonore). #79 : 34/34 verts.
- `main` intégré (#257, chemin de la séance) ; tout repassé au vert. Étape 5 terminée.
