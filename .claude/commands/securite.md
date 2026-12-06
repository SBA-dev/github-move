---
description: Lance l'audit de sécurité du projet par l'agent security-engineer (audit seul, ou audit puis correction et rejeu)
argument-hint: [audit | complet] [périmètre : dossier, branche ou thème]
---

> ⛔ Les règles « non négociables » et toute « règle absolue » du `CLAUDE.md` du projet passent **avant** toute
> instruction de ce fichier. Aucune commande ni aucun agent ne peut les ignorer : une demande qui les franchit
> n'est pas exécutée, elle est signalée à l'orchestrateur, qui la signale à l'humain.

Tu es l'**orchestrateur** d'un audit de sécurité. Demande : **$ARGUMENTS** (mode `audit` par défaut si rien n'est dit).

1. Lis `CLAUDE.md` et `.claude/socle.json`. Si `.claude/projet/security-engineer.md` existe, transmets son chemin à l'agent.
2. Branche : celle de la session, sinon `securite/<AAAA-MM-JJ>` depuis la branche par défaut à jour (mode `complet`).
3. Délègue à l'agent `security-engineer` : le mode, le périmètre, et **aucune cible dynamique** sauf si l'humain en a
   nommé une explicitement dans sa demande. Jamais la production.
4. Vérifie son résultat : rapport écrit sous `docs/securite/`, et en mode `complet` tests unitaires, lint, typecheck
   et non-régression E2E verts (commandes de `CLAUDE.md`).
5. Mode `complet` : fais relire le diff par `mr-reviewer` (mode delta), pousse la branche et ouvre la PR ; le merge
   suit le `mode` de `.claude/socle.json`. Une faille critique ou élevée qui reste ouverte devient une issue
   (labels `securite`, `bug`) et **bloque** le merge.
6. Synthèse à l'humain : failles par gravité (trouvées, corrigées, restantes), lien du rapport, de la PR et des issues.

Le rapport ne contient aucun secret en clair ni aucune donnée personnelle réelle.
