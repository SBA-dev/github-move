# Savanturier : règles du projet pour `e2e-tester`

À lire en plus du socle et de `CLAUDE.md`. Elles priment.

## Environnement

- Pas de Docker : les scénarios qui touchent Supabase tournent contre le projet en ligne `savanturier-dev`
  (décision 0010). Pas de `supabase start` ni de `db reset`.
- Toujours `NODE_USE_ENV_PROXY=1` devant `npx playwright test` dans le conteneur cloud.
- Configurations à part : `playwright.legacy.config.ts`, `playwright.pwa.config.ts`,
  `playwright.production.config.ts` (scénarios `@production`, publication seulement).

## Ce que tu lances (décisions 0020, 0023, 0045)

- **Mise au point**, par défaut : le périmètre que te donne l'orchestrateur, sur le seul projet `telephone`, avec
  `--grep-invert "@depend-de|@envoi-email|@hors-beta"`. Pour corriger un step, relance d'abord le seul scénario
  concerné (`--grep "<titre>"`).
- **Non-régression complète** : seulement si l'orchestrateur la demande (sur `main`).
- `@envoi-email` : seulement sur demande (quota d'e-mails de connexion), et en équipe sous le verrou `email`.
- Un KO par délai dépassé se relance seul avec `--workers=1` avant d'être diagnostiqué (décision 0023).
- Run long en arrière-plan : attends-le avec `Monitor` ou une boucle de 30 s sur le résumé final, jamais un
  `sleep` de plusieurs minutes.

## Données de test

- Scénarios en parallèle (`fullyParallel`, 3 workers) : aucun état partagé hors du suffixe de `famille`.
- Parents de test réutilisés, adresses stables (décision 0040) : passe par `features/support/parents-de-test.ts` et `famille.ts`, ne crée
  pas d'autres comptes.
- La clé `service_role` sert seulement à préparer les données dans `features/support/` ; jamais pour simuler une
  action d'un utilisateur (cela contournerait la RLS).
- Données fictives : prénoms inventés, adresses en `@exemple.test`.

## Où tu peux écrire

`features/steps/` et `features/support/`. Dans les fichiers partagés, ajoute des steps sans changer le sens d'un
step existant. Jamais `src/`, `supabase/`, `app/` ni `scripts/`.
