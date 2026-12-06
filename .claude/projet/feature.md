# Savanturier : règles du projet pour `/feature`

Mode `autonome`, selon la décision 0045. Ces règles priment sur `.claude/commands/feature.md`.
La charte « Décider sans demander » que cite le socle est, pour Savanturier, la décision 0045 ci-dessous.
En équipe lancée par `/graphe`, `.claude/commands/equipe.md` prime à son tour (verrous, PR en brouillon, merge).
Dépendances d'une story : `docs/graphe/stories.md` et les tags `@depend-de-<m>` ; son code attend leur merge.

## Cadrage : pas d'arrêt par défaut (0045, point 1)

- Pour chaque question ouverte, choisis l'option recommandée : la plus simple, la plus proche de l'existant et du
  glossaire, **la plus prudente pour l'enfant**. Fais-la écrire dans la fiche, section **« Décisions de l'agent
  (révisables par le PO) »** (question, réponse, raison), puis reprends-la dans la PR.
- Informe le PO en un message court (règles, titres de scénarios, décisions prises) et continue sans attendre.
  Une réponse tardive corrige la story en cours, ou part dans une story de suivi si la PR est mergée.
- **⛔ Arrêt réel seulement** si la question porte sur :
  1. un doute sur la règle absolue des contenus pour les enfants ;
  2. les données d'enfants ou le RGPD (donnée stockée, conservation, export, suppression, contenu envoyé à l'IA) ;
  3. la sécurité (policy RLS élargie, secret, nouveau service tiers) ;
  4. un changement de promesse produit (retrait d'une fonctionnalité livrée, coût nouveau, suppression irréversible) ;
  5. une question sans option raisonnable par défaut dont la réponse change la valeur de la story.
  Regroupe ces questions en un seul message ; avance sur le reste pendant l'attente.
- Un terme absent du glossaire est signalé, jamais inventé.

## TDD et review

- Revue delta de `mr-reviewer` à la fin de chaque bloc de règles (décision 0020), pour les stories M et L.
- Si `scripts/` change : `python3 -m pytest scripts/tests` vert, comme les tests unitaires.

## E2E (décisions 0020, 0023, 0045 : remplace l'étape 5 du socle)

- Toujours le **périmètre** de la story, sur `telephone` (commande « mise au point » de `CLAUDE.md`) :
  `@issue-<n>`, les `@depend-de-<n>` levés, les stories livrées du **même contexte** que les fichiers de
  production modifiés (contexte en tête de leur fiche, ou de `docs/stories/<m>/domain-model.md` pour les stories
  livrées avant le socle), et celles qui utilisent un fichier partagé modifié (`features/steps/`,
  `features/support/`, composant commun de `src/`).
- **Pas de non-régression complète par story** : elle tourne sur `main`, tous les 3 merges et avant chaque mise en
  ligne. Un KO **gèle les merges** ; la correction `fix(#<n>)` passe en priorité (décision 0022).
- Un run E2E lancé n'est jamais interrompu pour intégrer `main`. Attente par `Monitor`, jamais un `sleep` long.
- `@envoi-email` : seulement avant un merge qui touche la connexion (et exclus pendant la beta, `@hors-beta`).

## Merge par l'agent (0045, point 2 : remplace les conditions de l'étape 7 du socle)

Merge commit (jamais squash ni rebase d'une branche poussée), **seulement si tout est vrai** :
1. review `mr-reviewer` **APPROUVÉ**, sans bloquant ouvert ;
2. `main` intégré dans la branche et, **après l'intégration**, verts : `npx tsc --noEmit`, `npm run build`,
   `deno test --permit-no-files supabase/functions/ src/`, `python3 -m pytest scripts/tests` si `scripts/` a
   changé, E2E du périmètre sur `telephone` (un échec instable : une relance, signalée dans la PR) ;
3. aucun commentaire de review humain sans réponse ; CI verte si le dépôt en a une ;
4. aucun contenu pour l'enfant **en doute** dans la PR : il en sort, dans une PR à part qui attend le PO ;
5. `main` n'est pas gelé (0022), sauf pour la PR `fix(#<n>)` qui lève le gel.

Après le merge : ferme l'issue si GitHub ne l'a pas fait ; vérifie que la branche est supprimée (GitHub la
supprime ; le proxy git refuse toute suppression) ; mets à jour `docs/feuille-de-route.md` (hors vague `/graphe`,
où seul le responsable y touche) ; annonce le merge au PO en une ligne : lien de la PR, ce que l'enfant ou le
parent y gagne, décisions de l'agent à relire.

**Restent au PO** : la mise en ligne (`docs/publication.md`), toute action sur la production (migrations, Edge
Functions, secrets), les arrêts ci-dessus, les PR ouvertes par quelqu'un d'autre, et toute PR ou story pour
laquelle il a dit « je merge moi-même ».
