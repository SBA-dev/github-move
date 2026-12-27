# Story #184 : journal

## 2026-12-27

- Étape 0 : issue lue (ouverte, dépendance #183 livrée et fermée). Branche `feature/184-en-tete-compact-et-dock` depuis
  `origin/main` (27ced563), worktree séparé. Mode autonome (décision 0045).
- Taille **M** : 3 règles d'interface dans des contextes existants (Famille, Motivation pour l'affichage), aucun
  terme nouveau au glossaire, aucune donnée enregistrée, aucune policy touchée. Pas de modèle de domaine (étape 1),
  pas de revue delta.
- Session sans sous-agents : l'orchestrateur tient lui-même chaque rôle (po-acceptance, illustrateur, test-writer,
  implementer, mr-reviewer, e2e-tester), dans cet ordre, et le note ici. Appels de sous-agents : 0.
- Questions de cadrage tranchées par l'agent (fiche, « Décisions de l'agent ») : 184.1 à 184.6.
- Étape 2 terminée (rôle po-acceptance) : `features/184-en-tete-compact-et-dock.feature`, 3 règles, 8 scénarios
  (13 exécutions). Scénarios existants réécrits : l'étape « Léa revient à l'accueil par le nom de l'application »
  devient « … par son profil dans l'en-tête » (#29, #30, #101, #27, #6, #73) ; #6 (4 scénarios) et #65 (cibles de
  44 px, sans « Retour ») reçoivent `@issue-184`.
- Planche des icônes (rôle illustrateur) : esquisses dans le scratchpad, deux passes (halo clair sous les traits
  ouverts pour les fonds sombres et les pastilles de couleur).
- Étape 3 (rôles test-writer puis implementer) : scénarios en rouge (20 exécutions rouges sur `telephone`, pour
  de bonnes raisons après avoir pointé Playwright sur le Chromium du conteneur), puis le code : `IconeDeLaNavigation`
  (8 icônes SVG), `PortraitDuPersonnageGuide`, `EnTete` (profil, Retour hors dock, « Parent »), `BoutonSon` sans
  emoji, `DockDeLEnfant` icône + libellé, styles. Pas de règle pure nouvelle : aucun test unitaire à ajouter ;
  `deno test` 3376 verts, `tsc` et `build` verts. `@issue-184` : 20/20 verts sur `telephone`.
- Main intégré (graphe de l'épopée #214, documentation seulement).
- Étape 4 (rôle mr-reviewer) : APPROUVÉ, sans bloquant. Rendu des icônes relu sur la planche (règle absolue : rien
  d'interdit à 30, 48 et 96 px, fonds clair, sombre et pastilles des six univers). Non bloquants : l'en-tête n'est
  pas collant (dette, #223) ; libellés « Son » et « Parent » rognés par les coins ronds, corrigé (`refactor(#184)`).
- Étape 5 (rôle e2e-tester) : périmètre lancé sur `telephone` (601 exécutions : #184 et les stories qui partagent
  l'en-tête, le dock ou les étapes modifiées). Premier passage interrompu par l'agent à 154/601 : trois équipes
  lançaient leurs E2E en même temps (délais de `page.goto` dépassés) et l'étape « … par son profil dans l'en-tête »
  échouait quand une étape précédente avait déjà mené à « Qui joue ? » (#101) : corrigée (`test(#184)`). Relance par
  tranches.
- Étape 5, suite : périmètre de 601 exécutions sur `telephone`, en trois tranches (A : 172/226, B1 : 145/156,
  B2 : 213/219 au premier passage), pendant que deux autres équipes lançaient leurs E2E. Les 4 captures de référence
  `@visuel` (#96) changent avec l'en-tête et le dock : nouvelles captures dans un commit dédié, à valider par le PO
  avec la planche (réponse 96.9 ; celles de `main` ne montraient déjà plus la quête du jour ni la consigne de #183).
  Relance des 65 échecs de A et B1 : 49 verts ; relance une à une (1 worker) des 16 restants : 14 verts. Restent 2
  échecs, **aussi rouges sur `main`** dans le même conteneur (worktree de `origin/main`, même serveur, même
  équipe) : #11 « Une modification faite sur la tablette se retrouve sur le téléphone » (délai dépassé à la
  création du profil) et #183 « Pendant une question, « Réécouter » relit la consigne » (la bulle dit encore la
  félicitation). Sans lien avec l'en-tête ni le dock ; signalés dans la PR.
- Après le dernier commit : `@issue-184` + #6 sur `telephone` 48/48, `@issue-184` sur `tablette` 13/13 ; `tsc`,
  `build`, `deno test` (3376), `deno lint` et `deno fmt` verts. `main` à jour dans la branche.
- Étape 6 : PR ouverte, en attente de la validation de la planche d'icônes par le PO (pas de merge avant).
