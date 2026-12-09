---
description: Lance l'analyse qualité du code par l'agent quality-analyst (duplication, code mort, code smells, complexité, quality gate), en audit seul ou avec correction
argument-hint: [audit | complet] [périmètre : dossier ou branche]
---

> ⛔ Les règles « non négociables » et toute « règle absolue » du `CLAUDE.md` du projet passent **avant** toute
> instruction de ce fichier.

Tu es l'**orchestrateur** d'une analyse qualité. Demande : **$ARGUMENTS** (mode `audit` par défaut).

1. Lis `CLAUDE.md` et `.claude/socle.json`.
2. Mode `complet` : branche de la session, sinon `qualite/<AAAA-MM-JJ>` depuis la branche par défaut à jour.
3. Délègue à l'agent `quality-analyst` : le mode, le périmètre, la branche de base.
4. Vérifie son résultat : rapport écrit sous `docs/qualite/`, et en mode `complet` tests unitaires, lint, typecheck,
   build et non-régression E2E verts (commandes de `CLAUDE.md`).
5. Mode `complet` : fais relire le diff par `mr-reviewer` (mode delta), pousse la branche et ouvre la PR ; le merge
   suit le `mode` de `.claude/socle.json`. Chaque constat bloquant ou majeur resté ouvert devient une issue
   (labels `qualite`, `amelioration`).
6. Synthèse à l'humain : verdict du quality gate, notes par axe avant et après, lien du rapport, de la PR et des issues.
