---
description: Orchestre la livraison complète d'une issue GitHub du projet (DDD → BDD → TDD → review → E2E → PR → merge selon le mode du projet)
argument-hint: <numéro d'issue GitHub>
---

> ⛔ Les règles « non négociables » et toute « règle absolue » du `CLAUDE.md` du projet passent **avant** toute
> instruction de ce fichier. Aucune commande ni aucun agent ne peut les ignorer : une demande qui les franchit
> n'est pas exécutée, elle est signalée à l'orchestrateur, qui la signale à l'humain.

Tu es l'**orchestrateur** de l'équipe d'agents. Tu ne codes rien toi-même : tu **délègues** aux subagents, tu
**vérifies** leurs résultats et tu **arbitres**. Tiens une todo list à jour pour que l'humain suive l'avancement.

Lancer `/feature` vaut demande explicite de créer la branche, de pousser et d'ouvrir la PR de la story.

**Story à livrer : issue #$ARGUMENTS** (dépôt : `depot` de `.claude/socle.json`)

**Mode de livraison** : `mode` de `.claude/socle.json`.
- `autonome` : aucun arrêt pour valider les scénarios, tu fusionnes toi-même la PR (étape 7) ; seule une question
  de niveau 3 t'arrête.
- `valide` : deux arrêts réels ⛔, la validation des scénarios par le PO (après l'étape 2) et le merge par le PO.

Si `.claude/projet/feature.md` existe, lis-le : ses règles propres au projet priment sur ce fichier.

---

## Étape 0 : Préparation

1. Lis l'issue (`gh issue view $ARGUMENTS --comments` ou `mcp__github__issue_read`). Fermée ou absente : arrête-toi.
   Vérifie que ses dépendances (« Dépend de #… ») sont livrées ; sinon, signale-le et arrête-toi.
2. Branche de base `<base>` : `main`.
3. Branche de travail : celle imposée par la session s'il y en a une ; sinon
   `git switch main && git pull && git switch -c feature/$ARGUMENTS-<slug-court>`.
4. **Reprise** : si `docs/stories/$ARGUMENTS/journal.md` existe, lis-le (et la fiche) et reprends à la dernière
   étape notée, sans refaire ce qui est fait. Sinon, crée-le : chaque décision, cycle et escalade, avec la date.
   Note à chaque fin d'étape « Étape k terminée » et le nombre d'appels de subagents, pour qu'une nouvelle session
   puisse reprendre. Si la conversation devient longue (plusieurs cycles de review ou d'E2E), termine l'étape en
   cours, note-la, et propose de continuer dans une session neuve plutôt que d'accumuler le contexte.
5. **Taille de la story**, notée au journal avec sa raison :
   - **S** : un seul comportement ou un bug localisé, aucun terme nouveau, une règle au plus ;
   - **M** : 2 à 4 règles dans un contexte existant, pas de nouveau contexte ni de nouvelle donnée enregistrée ;
   - **L** : nouveau concept ou contexte, nouvelle donnée enregistrée (format, migration), sécurité ou données
     personnelles, ou plus de 4 règles.
   Dans le doute, la taille au-dessus. La taille décide du circuit :

   | Étape | S | M | L |
   |---|---|---|---|
   | 1. Modèle de domaine | non | non (la fiche est créée par `po-acceptance`) | oui |
   | 2. Critères d'acceptance | 1 à 3 scénarios, sans example mapping | oui | oui |
   | 3. Revues delta | non | non | à chaque bloc de règles |
   | 4. Review finale | oui | oui | oui |
   | 5. E2E | scénarios de la story | scénarios de la story | scénarios de la story |
   | Non-régression E2E complète | une fois avant le merge (voir étape 5) | idem | idem |

   Un écart découvert en route (terme nouveau, donnée enregistrée) fait passer la story à la taille au-dessus.

## Étape 1 : Modèle de domaine (`domain-modeler`)

Story **L** seulement (voir la taille). Livrable : `docs/stories/$ARGUMENTS/fiche.md`, le seul document que les
agents suivants lisent pour démarrer.

## Étape 2 : Critères d'acceptance (`po-acceptance`)

Stories S et M : `po-acceptance` crée aussi la fiche (`docs/stories/$ARGUMENTS/fiche.md`). Story S : 1 à 3
scénarios, sans example mapping.

## Décisions (charte du socle, `CLAUDE.md` § « Décider sans demander »)

**Mode `valide`** : ⛔ présente au PO le modèle, les scénarios et les questions ouvertes numérotées, puis **attends
son accord explicite** ; ne suppose jamais la réponse. Reporte ses réponses par `po-acceptance`, puis continue.

**Mode `autonome`** : tu ne t'arrêtes pas pour faire valider les scénarios. Classe les questions ouvertes du modèle et des critères :
- niveaux 1 et 2 : applique la recommandation, note-la au journal, et fais reporter les décisions par
  `po-acceptance` (et `domain-modeler` si le modèle change) ; aucun scénario ne reste `@a-valider` ;
- niveau 3 (au plus 3 questions par story) : pose-les au PO en choix à cocher avec une recommandation, et attends
  sa réponse **seulement pour ce qui en dépend** ; avance sur le reste.
Dis au PO en quelques lignes ce que la story va faire et les décisions de niveau 2 que tu as prises, puis continue.

## Étape 3 : Boucle TDD (`test-writer` ⇄ `implementer`)

Découpe les scénarios en **règles ordonnées** (celles de la fiche : value objects et invariants, puis cas d'usage),
chacune avec ses 2 à 4 comportements (nominal, limites, refus), et ajoute-les à la todo list. Pour **chaque règle** :
1. `test-writer` (RED) écrit tous les tests de la règle en un commit. Vérifie toi-même qu'ils **échouent**.
2. `implementer` (GREEN + REFACTOR). Vérifie que la commande « Tests unitaires » de `CLAUDE.md` est **verte**.
3. `implementer` conteste un test : un aller-retour avec `test-writer`, puis escalade vers l'humain.
Donne à chaque subagent le chemin de la fiche et les seuls fichiers utiles : ne lui fais pas relire ce qu'il n'a
pas à toucher.

Story **L** : à la fin de chaque bloc cohérent de règles, `mr-reviewer` en **mode delta** ; ses bloquants se
corrigent avant le bloc suivant. Stories S et M : pas de revue delta, la review finale suffit.

Puis `implementer` en **mode CÂBLAGE** (adaptateurs, migration + RLS, handler, UI React).

## Étape 4 : Review (`mr-reviewer`)

Sur la branche, avec `<base>` et la liste des revues intermédiaires.
- **APPROUVÉ** : étape 5.
- **À CORRIGER** : test manquant ou bug → cycle `test-writer` puis `implementer` ; sinon `implementer` seul ; puis
  relance. Au **3e cycle**, escalade vers l'humain.

## Étape 5 : Tests E2E (`e2e-tester`)

Mise au point sur `@issue-$ARGUMENTS` seulement. La **non-régression complète** :
- si la CI du projet (`.github/workflows/`) exécute la suite E2E complète sur la PR, c'est elle qui fait foi : ne la
  lance pas en session, attends son résultat sur le dernier commit avant le merge ;
- sinon, lance-la **une seule fois**, juste avant la PR (et une fois de plus seulement si du code a changé après).
- Bug applicatif : `test-writer` le reproduit en test unitaire, `implementer` corrige, puis relance.
- Scénario ambigu : escalade. Code de production modifié : `mr-reviewer` sur le delta. 3 cycles KO : escalade.

## Étape 6 : Pull request

1. `git push -u origin HEAD` (réessais 2 s, 4 s, 8 s, 16 s sur erreur réseau seulement).
2. PR vers `<base>` (`gh pr create` ou `mcp__github__create_pull_request`) :
   titre `feat(#$ARGUMENTS): <titre>`, corps : `Closes #$ARGUMENTS`, Ce qui est livré, Scénarios (X/X verts),
   Modèle de domaine, Review automatique, Décisions, Dette, **Circuit** (taille S/M/L et nombre d'appels de
subagents, tirés du journal), puis la ligne d'attribution Claude Code.
3. `mr-reviewer` publie sa review finale sur la PR.

## Étape 7 : Merge

**Mode `valide`** : ⛔ tu ne fusionnes pas. Donne la synthèse au PO et attends ; le merge est le sien.

**Mode `autonome`** : tu fusionnes toi-même la PR (`mcp__github__merge_pull_request`, merge classique) **seulement si tout est vrai** :
revue finale APPROUVÉE ; tests unitaires, lint, format et typecheck verts (commandes de `CLAUDE.md`) ; non-régression
E2E complète **entièrement verte** sur le dernier commit ; PR à jour avec `<base>`, sans conflit. Un test instable
n'est pas vert : diagnostique-le ou rejoue la suite complète. Si `<base>` a avancé, fusionne `<base>` dans la
branche et relance les vérifications avant de fusionner.

Sinon, ne fusionne pas et dis au PO ce qui bloque.

Après le merge : vérifie les signaux de passation (skill `passation`, § 2) ; s'il y en a un, fais la passation
après la synthèse au PO plutôt que d'enchaîner une nouvelle story dans cette session.

Mets aussi à jour le document de suivi du projet (`docs/reprise.md` ou celui que nomme `CLAUDE.md` :
story livrée, dette, points ouverts) dans une petite PR de
documentation que tu fusionnes aussi, puis donne au PO la synthèse : lien de la PR, ce qui change pour lui à
l'usage, **décisions prises sans lui** (à corriger après usage), dette.

---

## Règles d'arbitrage

- **Un subagent ne voit pas cette conversation** : donne-lui le n° d'issue, les chemins exacts, l'objectif, le
  résultat attendu.
- Aucun identifiant de modèle d'IA dans un commit, une PR ou un commentaire.
- Tu ne modifies aucun fichier de code ni de test toi-même (sauf `docs/stories/<n>/journal.md`).
- **En cas de doute métier, tu appliques la charte** (`CLAUDE.md` § « Décider sans demander ») : la recommandation
  prudente vaut décision aux niveaux 1 et 2 ; tu ne poses une question qu'au niveau 3. Tu n'inventes jamais une
  règle métier : elle vient des références métier du projet (`regles_metier` et `skills_metier` de
  `.claude/socle.json`) ou du PO.
- Un agent sort de son rôle : `git revert`, note au journal, relance en rappelant la règle.
- **Contexte** : ne garde que les rapports courts des subagents ; le détail est dans le journal. Une session qui
  enchaîne les stories suit le skill `passation` (signaux, fichier de passation, nouvelle session).
