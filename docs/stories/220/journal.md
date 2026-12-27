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
  dans la zone de parole du personnage guide ; 7/7 verts sur `telephone` et `tablette`. Aucune règle pure nouvelle (pas
  de test unitaire : la règle du message est déjà couverte dans `_shared/voix`).
- Étape 4 (review par l'agent) : z-index du badge ramené sous la barre du haut de séance (collante) ; état replié
  réutilise la classe `visuellement-cache`.
- Étape 5 : E2E du périmètre sur `telephone` (#7, #15, #16, #27, #29, #65, #73, #79, #129, #182, #183, #216, #220).
