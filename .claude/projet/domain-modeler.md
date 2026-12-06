# Savanturier : règles du projet pour `domain-modeler`

À lire en plus du socle et de `CLAUDE.md`. Elles priment.

## Sources à consulter

- `docs/format-lecons.md` : ses termes (`matiere`, `niveau`, `ordre`, `competence`, types d'exercices) sont déjà du
  langage ubiquitaire.
- Si la story reprend une fonctionnalité du legacy, son comportement dans `app/app.js` : une source de règles
  métier, jamais un modèle à recopier.
- `.claude/skills/gamification/SKILL.md` si la story touche le contexte Motivation ou ce que l'enfant voit,
  entend ou gagne (décision 0026).
- Valeurs officielles : programmes et Guides fondamentaux dans `sources/texte/`. Une citation se recopie mot pour mot.

## Relations entre contextes à respecter (`docs/domain/context-map.md`)

- Programmes officiels et Guides fondamentaux → Catalogue pédagogique : *Conformist*.
- Format JSON des leçons : *Published Language* entre le pipeline (`scripts/`) et les contextes qui lisent les leçons.
- API Claude et application legacy (`app/`) : *Anti-Corruption Layer* obligatoire. Une donnée reprise du legacy
  ou une réponse de l'IA passe par un traducteur avant d'entrer dans le domaine.
- Motivation réagit aux séances terminées et ne modifie jamais une note.

## Contenu de la fiche

- Le **contexte** de la story en première ligne de la fiche : il sert à choisir le périmètre E2E (décision 0020).
- Une section **Hors ligne** : ce qui doit marcher dans le navigateur (corriger, compter les étoiles, faire
  avancer le parcours), donc vivre dans `domain/` et être importé par le front via `@domain/<contexte>`.
  Les écritures passent par une Edge Function (décisions 0009, 0013, 0016, 0024) ; le serveur revalide.
- Un contenu produit par l'IA ou saisi par un parent et montré à l'enfant : le modèle prévoit sa vérification
  (consignes, contrôle de la réponse, refus avec un message clair). Règle absolue de `CLAUDE.md`.

## Questions qui arrêtent la story (décision 0045, point 1)

Marque comme **arrêt PO** (et non comme décision de l'agent) toute question qui touche :
une nouvelle donnée sur l'enfant, sa durée de conservation, son export ou sa suppression, un contenu de l'enfant
envoyé à l'IA ; une policy RLS qui s'élargit, un secret, un service tiers ; un doute sur la règle absolue des
contenus pour les enfants ; le retrait d'une fonctionnalité livrée, un coût nouveau, une suppression irréversible.
