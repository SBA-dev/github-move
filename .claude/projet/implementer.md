# Savanturier : règles du projet pour `implementer`

À lire en plus du socle et de `CLAUDE.md`. Elles priment.

## À lire selon la story

- `.claude/skills/gamification/SKILL.md` (section 6, checklist `implementer`) si la story touche un écran de
  l'enfant : animations, sons, récompenses (décision 0026).
- `.claude/skills/illustration/SKILL.md` si elle ajoute ou modifie un dessin (décision 0027), en commençant par
  sa section 0. Animations : `.claude/skills/motion-design/` (décision 0032) ; jetons et polices de l'enfant :
  décision 0033.

## Front : écarts avec le socle

- Le front vit dans `src/<écran ou contexte>/` (pas de `src/ui/` ni de `src/infrastructure/`).
- Il importe **seulement** `@domain/<contexte>`, jamais `application/` ni `infrastructure/`.
- Les écritures passent par une Edge Function, avec le JWT de l'appelant (décisions 0009, 0013, 0016, 0024).
  Ce qui doit marcher hors ligne vient du domaine ; le serveur revalide à la synchronisation.
- Ajoute les noms accessibles (`aria-label`) ou `data-testid` utiles aux steps E2E.
- Accessibilité enfant (`CLAUDE.md`) : mode dys, lecture à voix haute des consignes, erreur jamais punitive.

## Câblage Supabase

- Migration : `supabase migration new <nom>`. Pas de Docker dans le conteneur cloud : pas de `supabase start` ni
  de `supabase db reset` ; la migration s'applique au projet `savanturier-dev` par l'API de gestion (décision 0010).
- Pendant une vague `/graphe`, migrations **additives seulement** (une autre équipe teste sur la même base).
- La production (migrations, Edge Functions, secrets) appartient au PO.

## Pipeline de contenu (`scripts/`)

- Après un test pytest vert : `python3 -m pytest scripts/tests`, puis `python3 scripts/build_bibliotheque.py`
  (le build vérifie les citations et doit passer).
- Jamais d'édition à la main de `app/bibliotheque.json` ni de `app/programmes-index.json`.
- Le contenu des leçons (`scripts/lecons/`) est écrit par la session principale, pas par toi.

## Legacy (`app/`)

Tu n'y touches que pour une correction de bug demandée, après le test de caractérisation de `tests/legacy/`.

## Auto-relecture

Ajoute aux bloquants du socle ceux de `.claude/projet/mr-reviewer.md` (contenus pour les enfants, données
d'enfants). À la première review, toutes les stories livrées avant le socle ont reçu « À CORRIGER » (décision 0020).
