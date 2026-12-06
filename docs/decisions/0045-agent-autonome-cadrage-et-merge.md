# 0045 : L'agent cadre sans arrêt par défaut et merge lui-même ses PR vertes ; le cap produit est l'aide aux devoirs

**Statut** : Acceptée · 2026-12-03. Demande du PO : « que tu puisses être plus indépendant et faire les merges tout seul, et que le cadrage me sollicite moins pour qu'on avance plus vite ».

Remplace, sur ces deux points, les deux ⛔ de `/feature`, `/graphe` et `/equipe`, ainsi que le point 3 et le ⛔ de la petite amélioration de 0043. Le reste de ces workflows ne change pas.

## Contexte

Le PO doit aujourd'hui intervenir deux fois par story :
- **validation n°1** : modèle, scénarios et questions ouvertes ;
- **validation n°2** : le merge.

En pratique, le PO accepte presque toujours les recommandations de l'agent (« Ok », « (Recommandé) »). Le travail attend donc souvent une réponse déjà connue :
- une PR prête le soir attend le lendemain ;
- une story cadrée attend son « OK » avant sa première ligne de code.

L'agent dispose maintenant de tout ce qu'il faut pour juger lui-même qu'une PR est prête :
- les tests unitaires ;
- les E2E du périmètre (décision 0020) ;
- la review automatique ;
- la non-régression groupée et le gel des merges (décision 0022).

Merger dans `main` ne publie rien : la mise en ligne reste une procédure à part (`docs/publication.md`).

## Décision

### 1. Cadrage : pas d'arrêt par défaut

- L'agent répond lui-même aux questions ouvertes de `domain-modeler` et de `po-acceptance`. Il choisit l'option recommandée : la plus simple, la plus proche de l'existant et du glossaire, la plus prudente pour l'enfant.
- Il note chaque réponse dans `docs/stories/<n>/acceptance.md`, section **« Décisions de l'agent (révisables par le PO) »** : la question, la réponse choisie, la raison. Il les reprend dans la PR.
- Il **informe** le PO en un message court (règles, titres de scénarios, décisions prises), puis **continue sans attendre**. Une réponse du PO qui arrive plus tard corrige la story en cours, ou entre dans une story de suivi si la PR est déjà mergée.
- **L'agent s'arrête et attend le PO seulement si** la question porte sur :
  1. un doute sur la **règle absolue** des contenus pour les enfants (`CLAUDE.md`) ;
  2. les **données d'enfants** ou le **RGPD** : nouvelle donnée stockée, durée de conservation, export ou suppression, contenu de l'enfant envoyé à l'IA ;
  3. la **sécurité** : une policy RLS qui s'élargit, un secret, un nouveau service tiers ;
  4. un **changement de promesse produit** : retirer une fonctionnalité livrée, un coût nouveau (service payant, quota), une suppression de données irréversible ;
  5. une question **sans option raisonnable par défaut** dont la réponse change la valeur de la story.

  Les questions qui demandent un arrêt sont regroupées en un seul message. Le reste de la story avance pendant l'attente, si c'est possible.

### 2. Merge : l'agent merge lui-même

L'agent merge sa PR (merge commit, jamais de squash ni de rebase d'une branche poussée) quand **toutes** ces conditions sont réunies :

1. la review de `mr-reviewer` est **APPROUVÉ**, sans bloquant ouvert ;
2. `main` est intégré dans la branche, et **après cette intégration** tout est vert :
   - `npx tsc --noEmit` et `npm run build` ;
   - `deno test --permit-no-files supabase/functions/ src/` ;
   - `python3 -m pytest scripts/tests` si `scripts/` a changé ;
   - les E2E du périmètre (décision 0020) sur `telephone`. Un échec instable est relancé une fois et signalé dans la PR ;
3. aucun commentaire de review **humain** n'est resté sans réponse, et la CI est verte si le dépôt en a une ;
4. la PR ne contient aucun contenu pour l'enfant **en doute** : un contenu en doute est sorti de la PR, et attend le PO dans une PR à part ;
5. `main` n'est pas gelé (décision 0022). Une PR `fix(#<n>)` qui lève le gel peut être mergée par l'agent aux mêmes conditions.

Après le merge :
- l'agent ferme l'issue si GitHub ne l'a pas fait ;
- il vérifie que la branche est supprimée ;
- il met à jour la feuille de route ;
- il annonce le merge au PO en une ligne : lien de la PR, ce que l'enfant ou le parent y gagne.

Tous les 3 merges, et avant chaque mise en ligne, l'agent lance la **non-régression complète** sur `main`. Un KO gèle les merges ; la correction devient la priorité (décision 0022).

**Restent au PO** :
- la **mise en ligne** (`docs/publication.md`) ;
- les actions sur la **production** (migrations, Edge Functions, secrets) ;
- les arrêts du point 1 ;
- les PR ouvertes par quelqu'un d'autre ;
- le retrait d'une autorisation : le PO peut à tout moment dire « je merge moi-même » pour une PR ou une story.

### 3. `/signaler`

- Un bug et une petite amélioration suivent le même chemin, **sans arrêt**. Pour l'amélioration, les critères choisis par l'agent sont écrits dans l'issue (section « Décisions de l'agent »).
- La PR est mergée par l'agent, aux conditions du point 2.
- Une nouvelle fonctionnalité passe par `/feature`, maintenant sans arrêt par défaut.

### 4. Cap produit : l'aide aux devoirs

L'application sert d'abord à **aider l'enfant à préparer ses devoirs**. Le parent saisit le devoir du jour, et l'application en construit un **exercice ludique** pour que l'enfant apprenne sa leçon.

Ce chemin passe avant les autres chantiers, dans cet ordre :
1. **#186** : une leçon personnelle de maths ne doit plus devenir une dictée de lettres ;
2. **#188** : l'application propose 2 ou 3 exercices au parent, qui choisit ;
3. **#103** : vérifier le texte du parent avant qu'il arrive à l'enfant (règle absolue) ;
4. **#40** : préparer la leçon avec l'IA ;
5. **#41** : photographier le cahier ;
6. **#36** : « leçon à faire » ;
7. **#37** : « mots de la semaine ».

Le contenu de la bibliothèque (#195 et suivantes) et la recherche de leçons (#187) servent aussi les devoirs : quand le devoir correspond à une leçon qui existe déjà, l'application la propose au parent.

## Options écartées

- **Garder les deux arrêts** : le PO l'a refusé, et ses réponses suivent presque toujours la recommandation.
- **Merger sans review ni E2E** : on perdrait la protection qui a permis de repérer les 13 régressions de #183.
- **Supprimer tous les arrêts** : la règle absolue, les données d'enfants et la sécurité ne se décident pas à la place du PO.
- **Squash merge** : il effacerait la preuve du TDD dans l'historique (commits `test`, puis `feat` ou `fix`).

## Conséquences

- Une story va du cadrage au merge sans attendre le PO, sauf pour une question du point 1.
- Le PO relit les « Décisions de l'agent » quand il le veut, et corrige par une réponse ou par `/signaler`.
- `CLAUDE.md`, `.claude/commands/feature.md`, `graphe.md`, `equipe.md` et `.claude/skills/signaler/SKILL.md` suivent cette décision.
