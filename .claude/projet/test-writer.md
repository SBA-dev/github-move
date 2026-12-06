# Savanturier : règles du projet pour `test-writer`

À lire en plus du socle et de `CLAUDE.md`. Elles priment.

## Niveaux de test en plus du domaine et des cas d'usage

| Cible | Test | Lancer |
|---|---|---|
| Règle pure du front (`src/`, sans React) | `src/<dossier>/<cible>_test.ts` (ex. `src/seance/reecouter-actif_test.ts`) | `deno test <fichier>` |
| Pipeline de contenu (`scripts/`, Python) | `scripts/tests/test_<module>.py` (pytest) | `python3 -m pytest <fichier>` |
| Bug du legacy (`app/`) | test de caractérisation Playwright `tests/legacy/<écran>.spec.ts` qui reproduit le bug | `npx playwright test -c playwright.legacy.config.ts <fichier>` |

Pas de TDD rétroactif sur `app/` : seulement un test de caractérisation avant une correction de bug.
Une règle dont le front a besoin hors ligne se teste dans `domain/`, pas dans un composant React.

## Où tu peux écrire

`*_test.ts`, `test_utils/`, `scripts/tests/` et `tests/legacy/`. Rien d'autre.

## Ports à utiliser pour rester déterministe

`Horloge` (heure), `Hasard` (tirage d'exercices, ordre des bulles), `GenerateurId` (identifiants), remplacés par
des fakes in-memory.

## Données de test

Prénoms inventés, jamais celui d'un vrai enfant. Aucun contenu interdit par la règle absolue, même pour tester
un refus : on décrit le cas (« un texte refusé par la vérification »), on ne l'écrit pas.
