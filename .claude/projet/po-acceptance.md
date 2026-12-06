# Savanturier : règles du projet pour `po-acceptance`

À lire en plus du socle et de `CLAUDE.md`. Elles priment.

## À lire

- `.claude/skills/gamification/SKILL.md`, section 6 (checklist `po-acceptance`), si la story touche ce que l'enfant
  voit, entend ou gagne.
- Si la story reprend une fonctionnalité du legacy (`app/`), son comportement actuel donne les premiers exemples.
  Tout écart voulu est une question ouverte.

## Écriture

- Acteurs : **le parent** et **l'enfant**, incarnés par des prénoms inventés.
- L'enfant agit sur des exercices : on décrit **sa réponse**, pas son geste.
  ❌ `Quand Léa touche la bulle "7"` · ✅ `Quand Léa répond 7 à « 3 + 4 »`
- Données fictives seulement : prénoms inventés, adresses en `@exemple.test`, jamais celles d'un vrai enfant ou
  d'un vrai parent.

## Droits d'accès (`@acces`, toujours : le backend est Supabase)

Cas type : un parent ne voit ni ne modifie jamais les profils, la progression ou les enregistrements des enfants
d'une autre famille. Un profil a un ou deux parents ; le second se rattache par un lien d'invitation.

## Tags propres au projet

- `@depend-de-<m>` : scénario qui attend la story #m ; exclu des exécutions tant que #m n'est pas livrée.
- `@envoi-email` : scénario qui envoie un vrai e-mail de connexion (quota du projet de développement).
- `@hors-beta` : comportement retiré pendant la beta (connexion par e-mail, décision 0019) ; #45 le retire.
- `@production` et `@pwa` : configurations Playwright à part (`docs/publication.md`, #8).

## Décisions (décision 0045)

En mode autonome, les réponses choisies par l'orchestrateur vont dans la fiche, section
**« Décisions de l'agent (révisables par le PO) »** : question, réponse choisie, raison. Aucun scénario ne reste
`@a-valider`, sauf pour une question d'arrêt du point 1 de 0045, en attente du PO.
