# Journal de la story #216

- 2026-12-27 : livraison lancée (épopée #214, vague 1), branche `feature/216-choix-lus-a-voix-haute`, voie port 5273, équipe E2E `v2`.
- Taille **M** : 4 règles dans des contextes existants (Famille, Apprentissage, Voix), aucune donnée enregistrée nouvelle, aucune migration.
- Pas de sous-agents disponibles : l'orchestrateur tient lui-même chaque rôle (po-acceptance, test-writer, implementer, mr-reviewer, e2e-tester).
- Étape 2 terminée : fiche (`fiche.md`) et scénarios (`features/216-choix-lus-a-voix-haute.feature`), 8 décisions de l'agent.
- Étape 3 (TDD) : R1 `Reglages.parDefautPour` (3 tests RED puis GREEN), heures dites des choix d'horloge (1 test RED, 1 test existant aligné sur la nouvelle forme de `HorlogeEnCours`). Câblage : formulaire de profil (case qui suit la classe à la création), `HautParleurDuChoix` et contexte `ContexteDeLEcouteDUnChoix` (application, séance, révision, test de départ), bulles, horloge, étiquettes, styles.
- Mise au point E2E : le premier essai du haut-parleur d'étiquette ne lisait rien, car la consigne reprenait sa deuxième phrase et coupait le choix. Correction : en séance (puis en révision et au test de départ), le haut-parleur est un geste de l'enfant (nouvelle séquence, silence, puis lecture du choix). Au niveau de l'application, il coupe la voix puis lit le choix.
- Environnement de la voie (port 5273) : le CORS des Edge Functions de développement n'accepte que `localhost:5173`. Copie locale non commitée de la configuration Playwright : navigateur de test lancé avec `--disable-web-security` (pour joindre les Edge Functions depuis le port 5273), délai de 120 s par scénario (machine partagée par 3 équipes) et chemin du Chromium présent (1243).
- Étape 3 terminée. @issue-216 : 13/13 sur `telephone`.
