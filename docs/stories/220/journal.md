# Journal de la story #220

## 2026-12-27

- Étape 0 : worktree depuis `origin/main` (3e84397a, #216 inclus). Taille **S** : une règle de forme, aucune donnée
  enregistrée ; un terme nouveau (*badge de voix absente*, à valider). Session seule, sans sous-agents : l'agent tient
  tous les rôles (modèle, critères, tests, code, review, E2E).
- Constat vérifié : le bandeau `.voix-bloquee` (message de voix bloquée ou indisponible) était en tête de `<main>`, au-dessus
  de la barre du haut de séance, et poussait tout l'écran.
- Étape 2 terminée : 7 scénarios `@issue-220` ; décisions 220.1 à 220.6 dans la fiche (question 1 du cadrage : oui,
  hors séance aussi).
- Étape 3 : RED (7/7 rouges : badge introuvable) commité, puis GREEN : `BadgeDeVoixAbsente` + emplacement par portail
  dans la zone de parole du personnage guide ; 7/7 verts sur `telephone` et `tablette`. La règle du message est déjà
  couverte dans `_shared/voix` ; l'emplacement du badge a ses tests Deno (voir plus bas).
- Étape 4 (review par l'agent) : z-index du badge ramené sous la barre du haut de séance (collante) ; état replié
  réutilise la classe `visuellement-cache`.
- Étape 5 : E2E du périmètre sur `telephone` (#7, #15, #16, #27, #29, #65, #73, #79, #129, #182, #183, #216, #220).
- E2E du périmètre (1er passage, 504 scénarios, charge machine ~45) : 482 verts, 22 rouges. Rejoués : 15 verts au
  rejeu (délais dépassés). Restent rouges **aussi sur `main`** (vérifiés dans un worktree de `main`, port à part) :
  #129 « Danse, Lili lit le texte… », #16 « Une séance quittée recommence du début », #183 « Réécouter relit la
  consigne », #24/#29 « Après la dernière leçon d'une matière… », #29 « la salutation n'est dite qu'une seule fois »,
  #79 « Au début de l'exercice suivant, sa consigne remplace celle de l'exercice fini » (2 sur 2 sur `main`).
- Régression trouvée : #27 « Juste après la création de son profil… » : le badge, posé près de la bulle dans la
  proposition du test de départ, était compté parmi ses choix. L'étape ne compte plus que les choix (le badge n'en est
  pas un) : 2 sur 2 verts.
- Review : accrocher le badge faisait rendre de nouveau toute l'application ; un petit magasin
  (`EmplacementsDuBadge`, testé en Deno, 5 tests) ne fait plus rendre que le badge.
- `main` intégré (#184, en-tête compact et dock) : tsc, build, 3385 tests Deno, lint et fmt verts ; E2E du périmètre
  relancé avec #184.
- Rejeu du 2e passage (523 scénarios après #184) : 507 verts, 16 rouges ; au rejeu, 13 verts ; restent #183
  « Réécouter » et #29 « salutation » (rouges sur `main`) et #15 « La voix imposée sur la tablette ne change pas les
  autres appareils », qui ouvre un second appareil sur le port 5173 en dur (inaccessible depuis le port 5373 de cette
  voie ; sans lien avec la story).
- `main` intégré (#218, chemin de la séance) : tsc, build, 3390 tests Deno, lint et fmt verts ; scénarios touchés
  (#7, #79, #182, #183, #216, #218, #220) sur `telephone` : 166 verts, 4 rouges dont 2 verts au rejeu, et #183
  « Réécouter » et #79 « Au début de l'exercice suivant… » rouges sur `main` ; `@issue-220` sur `tablette` : 7/7.
- Étape 6 : PR #256. Étape 7 : merge par l'agent (0045).
