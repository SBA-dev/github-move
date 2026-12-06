---
name: bdd-gherkin
description: Écrire des scénarios Gherkin de qualité en français (example mapping, style déclaratif) et les exécuter avec playwright-bdd. À utiliser pour rédiger des critères d'acceptance ou écrire des step definitions E2E.
---

# BDD et Gherkin

> Skill du socle SimpleBuilderApp, commun à tous les projets. Les exemples viennent du projet HYROCKS : transpose-les
> au glossaire du projet. Les commandes exactes sont dans le tableau « Commandes » de `CLAUDE.md`.

## 1. Example mapping (avant d'écrire)

- 🟨 **Story** : l'objectif
- 🟦 **Règles** métier : une carte par règle
- 🟩 **Exemples** : 2 à 4 par règle, concrets, avec de vraies valeurs du métier
- 🟥 **Questions** : tout ce qui n'est pas sûr

Plus de 6 règles : la story est probablement trop grosse.

## 2. Écrire de bons scénarios

### Déclaratif, pas impératif

❌ `Quand je clique sur "Compromised" puis sur "Générer"`
✅ `Quand je demande une séance Compromised run de 60 minutes`

❌ `Quand je tape "4:45" dans le champ allure`
✅ `Quand je termine une séance Run de 10 km à l'allure à frais de 4:45/km`

### Règles

- **Étant donné que** : un état, pas une suite d'actions.
- **Quand** : **une seule** action métier.
- **Alors** : un résultat **observable par l'athlète**, jamais un état interne.
- 3 à 7 étapes, **une** règle par scénario, titre qui énonce la règle ou l'exemple.
- `Plan du Scénario` + `Exemples` quand seules les données changent.
- Seulement les termes de `docs/domain/glossaire.md`.

### Couverture minimale par règle

1. le cas nominal
2. les cas limites (bornes, vide, maximum)
3. les cas d'erreur, avec le message visible par l'athlète
4. les **droits d'accès** (`@acces`) dès que Supabase arrive (#6) : un visiteur non connecté ne voit ni ne modifie
   aucune donnée de l'athlète.

## 3. Modèle de fichier

`features/<n>-<slug>.feature`.

```gherkin
# language: fr
@issue-7 @wip
Fonctionnalité: Adapter les séances selon les résultats
  En tant qu'athlète
  Je veux que mes séances s'ajustent à mes résultats
  Afin de progresser sans me blesser ni stagner

  Règle: Un run à frais ne fait jamais progresser l'allure Hyrox

    Scénario: Un excellent run à frais laisse l'allure Hyrox inchangée
      Étant donné que mon allure Hyrox cible est de 5:15/km
      Quand je termine une séance Run de 10 km à l'allure à frais de 4:45/km
      Alors mon allure Hyrox cible reste de 5:15/km
```

Mots-clés : `Fonctionnalité`, `Règle`, `Contexte`, `Scénario`, `Plan du Scénario`, `Exemples`,
`Étant donné que`, `Quand`, `Alors`, `Et`, `Mais`.
Tags : `@issue-<n>` sur la fonctionnalité, `@wip` tant que les steps ne sont pas verts, `@a-valider` sur un scénario
qui dépend d'une question ouverte, `@acces` sur les droits.

## 4. Exécution avec playwright-bdd

- Configuration : `playwright.config.ts` (projet `telephone`, 360 × 740). Steps : `features/steps/*.steps.ts`,
  fixtures : `features/steps/fixtures.ts`.
- `npx bddgen` génère les tests et **liste les étapes non implémentées**.
- `npx playwright test --grep @issue-<n>` lance une story ; `npx playwright show-trace <trace.zip>` diagnostique.
- Ne jamais lancer `playwright install` dans un conteneur cloud.

### Bonnes pratiques pour les steps

- Locators `getByRole` / `getByLabel` / `getByText` (avec `exact: true` si un nom en contient un autre, par exemple
  « Men » dans « Women »), puis `getByTestId`.
- Assertions web-first (`expect(locator).toBeVisible()`), jamais `waitForTimeout`.
- **Réutiliser** une étape existante plutôt que d'en créer une variante. Une formulation = une étape.
- Chaque scénario part d'un état propre (nouveau contexte de navigateur) et ne dépend d'aucun autre.
