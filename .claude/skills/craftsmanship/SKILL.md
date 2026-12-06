---
name: craftsmanship
description: Checklist software craftsmanship commune aux projets (lisibilité, SOLID, code smells, refactorings, sécurité Supabase, données personnelles, accessibilité, migrations). À utiliser pour relire une merge request ou pendant la phase REFACTOR du TDD.
---

# Software craftsmanship : la checklist

> Skill du socle SimpleBuilderApp, commun à tous les projets. Les règles propres au projet (métier, données, design)
> sont dans `CLAUDE.md` et, s'il existe, `.claude/projet/mr-reviewer.md` : elles s'ajoutent à cette checklist.

## 1. Lisibilité
- [ ] Noms tirés du **glossaire**, qui révèlent l'intention : pas de `data`, `info`, `manager`, `helper`, `utils`, `tmp`.
- [ ] Une fonction fait une chose, 20 lignes au plus de préférence, 3 paramètres au plus (sinon un objet).
- [ ] Pas de booléen qui change le comportement (*flag argument*) : deux fonctions.
- [ ] Imbrication ≤ 2 niveaux, *guard clauses* plutôt que des `else` en cascade.
- [ ] Commentaires sur le **pourquoi**, jamais le **quoi**. Pas de code commenté.
- [ ] Pas de nombre magique : constante nommée ou value object (`TEMPS_VISE_MINIMUM`, `PALIER_MAXIMUM_S_PAR_KM`).

## 2. TypeScript
- [ ] Pas de `any`, pas de `as` injustifié, pas de `!` sans garantie, pas de `@ts-ignore`.
- [ ] États en unions discriminées (`type TypeDeSeance = 'run' | 'stations' | 'compromised-run'`).
- [ ] Erreurs métier typées avec un `code`. Pas de `throw "string"`, pas de `catch` vide.
- [ ] Objets du domaine immuables (`readonly`), modifiés seulement via les méthodes de l'agrégat.

## 3. Conception
- [ ] **S** : une seule raison de changer par module.
- [ ] **O** : un nouveau type de séance s'ajoute sans modifier un `switch` géant.
- [ ] **D** : domaine et application dépendent de **ports**, jamais de Supabase ni du navigateur.
- [ ] Règle de dépendance hexagonale respectée (voir `CLAUDE.md`). Loi de Déméter respectée.
- [ ] `domain/` importable par Deno et Vite : imports relatifs `.ts`, aucun `jsr:`/`npm:`, aucune API Deno, DOM ou réseau.
- [ ] Le front n'a **aucune copie** d'une règle : il importe `@domain/<contexte>` / `@application/<contexte>`.

## 4. Code smells → refactoring

| Smell | Refactoring |
|---|---|
| Duplication | Extract Function / Extract Value Object |
| Fonction longue | Extract Function, Decompose Conditional |
| Primitive obsession (allure en `number`) | Replace Primitive with Value Object |
| Feature envy | Move Function |
| Data clumps (division, genre, temps visé qui voyagent ensemble) | Introduce Parameter Object |
| Switch sur un type | Replace Conditional with Polymorphism |
| Modèle anémique | Move Function vers l'agrégat |
| Nom trompeur | Rename (aligné sur le glossaire) |
| Code mort | Remove Dead Code |

Un refactoring se fait **tous les tests au vert**, par petits pas, en relançant les tests après chaque pas.

## 5. Tests
- [ ] Chaque comportement a son test ; l'historique montre `test (red)` avant `feat`.
- [ ] Noms de tests en phrases métier ; pas de logique dans les tests (builders plutôt que `if`).
- [ ] Tests déterministes : horloge et hasard via des ports remplacés par des fakes.
- [ ] Chaque règle des références métier du projet touchée a ses tests, bornes comprises.

## 6. Sécurité Supabase (bloquant)
- [ ] `enable row level security` sur **chaque** table, une policy par opération, `update` avec `using` **et** `with check`.
- [ ] `service_role` jamais dans `src/` ni dans une Edge Function appelée par l'utilisateur.
- [ ] Edge Functions avec le **JWT de l'appelant** ; toute entrée validée (type, format, taille).
- [ ] Aucun secret ni URL de production en dur ; CORS restreint ; aucune donnée personnelle dans les logs.

## 7. Données personnelles et sensibles (bloquant)
- [ ] Aucune donnée nouvelle au-delà de ce que la story justifie.
- [ ] Données sensibles nommées par `CLAUDE.md` (santé, enfants…) privées (Storage privé, policies), supprimables.
- [ ] Rien n'est envoyé à l'IA ni à un tiers sans que la story le prévoie explicitement.
- [ ] Une réponse de l'IA est validée (forme, bornes, règles métier) avant d'entrer dans le domaine.

## 8. Accessibilité et expérience
- [ ] 360 px sans défilement horizontal ; cibles ≥ 44 px (ou le seuil plus strict de `CLAUDE.md`).
- [ ] Nom accessible sur chaque élément interactif ; messages d'erreur annoncés (`role="alert"`).
- [ ] Contrastes AA ; animations respectant `prefers-reduced-motion`.
- [ ] Conforme au design décrit dans `CLAUDE.md`.

## 9. Migrations
- [ ] Une migration = une intention, nom explicite, sans perte de données silencieuse.
- [ ] Index sur les clés étrangères et les colonnes filtrées par les policies.

## 10. Hygiène Git
- [ ] Commits atomiques, Conventional Commits avec `#<issue>`, description en français.
- [ ] Aucun fichier parasite (`.env`, `test-results/`, `.features-gen/`, `dist/`).
- [ ] La branche ne contient que ce qui concerne l'issue.
- [ ] Aucun identifiant de modèle d'IA dans les commits, la PR ou les commentaires de code.
