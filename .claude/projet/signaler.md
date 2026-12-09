# Savanturier : règles du projet pour le skill `signaler`

À lire en plus du skill du socle et de `CLAUDE.md`. Elles priment. Décisions 0043 et 0045.

- Carte des écrans : `docs/carte-des-ecrans.md` (écran → code de `src/`, contexte, Edge Functions, stories).
  Routes : `src/navigation.ts`.
- Un signalement qui décrit un contenu choquant vu par un enfant se **décrit** (« la phrase de l'exercice 3 n'est
  pas adaptée »), il ne se recopie ni dans l'issue ni dans la PR.
- Le signalement fait par un parent depuis l'application est une autre chose : l'épopée #122 (#116 à #121).

## Comprendre et localiser

- Conditions à relever en plus : application publiée ou de développement, classe et matière du profil.
- Note le **monde** : cible (`src/`, `supabase/`), legacy (`app/`) ou contenu (`scripts/lecons/`).
- Une erreur dans une leçon de la bibliothèque (citation, niveau, mot non décodable) est un **bug de contenu**.

## Décider (mode autonome, 0045)

- Bug et petite amélioration : sans arrêt. Le comportement attendu ou les critères choisis par l'agent sont écrits
  dans l'issue, section « Décisions de l'agent (révisables par le PO) ».
- Bug de contenu : sans arrêt, sauf si la correction change le programme ou la progression.
- ⛔ Arrêt seulement pour une question du point 1 de 0045 (voir `.claude/projet/feature.md`).
- Pendant une vague `/graphe` (issue `[Coordination des équipes]` ouverte) : signale le sujet dans cette issue,
  préfixé `[Signalement]` ; ne touche ni `docs/graphe/` ni `docs/feuille-de-route.md`.
- Labels : ajoute `ludique` si cela touche l'expérience de jeu de l'enfant.

## Traiter selon le monde

- **Cible** : E2E du périmètre sur `telephone`, avec `@issue-<n>` et `@issue-<story d'origine>` ; pas de
  non-régression complète, elle tourne sur `main` (décision 0023).
- **Bug de contenu** : `test-writer` écrit un test pytest dans `scripts/tests/` qui échoue ; la session
  principale corrige `scripts/lecons/*.py` et regénère (`python3 scripts/build_bibliotheque.py`) ;
  `python3 -m pytest scripts/tests` vert. Commits `test(#<n>): …` puis `content: … (#<n>)`.
- **Legacy (`app/`)** : seulement un bug. Si l'écran a son équivalent dans la cible, propose de corriger la cible.
  `test-writer` écrit un test de caractérisation dans `tests/legacy/` qui échoue ; `implementer` corrige
  `app/app.js` ou `app/index.html`, rien d'autre ; suite legacy verte. Commits `test(#<n>)`, `fix(#<n>)`.

## PR et merge

- PR prête (pas en brouillon) quand tout est vert. Suis-la : `subscribe_pr_activity` en conteneur cloud.
- Merge par l'agent aux conditions de `.claude/projet/feature.md` (0045, point 2).

## Adaptations des modèles (`modeles.md` du socle)

- Issue : « En tant que **parent** » ou « **enfant** » ; conditions : appareil, classe et matière du profil ;
  aucune donnée d'enfant réelle, aucun contenu interdit.
- Test qui reproduit : test unitaire Deno, scénario `@issue-<n>`, pytest ou caractérisation legacy.
- PR d'une leçon : titre `content: … (#<n>)`. Section Tests : E2E du périmètre (`telephone`, tags lancés), pytest ou
  legacy si concerné.
