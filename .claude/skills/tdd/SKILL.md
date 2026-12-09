---
name: tdd
description: Règles du Test-Driven Development (red/green/refactor) (stack de référence : Deno.test, domaine TypeScript pur, fakes in-memory). À utiliser pour écrire un test unitaire, écrire du code de production ou vérifier la discipline TDD en review.
---

# TDD

> Skill du socle SimpleBuilderApp, commun à tous les projets. Les exemples viennent du projet HYROCKS : transpose-les
> au glossaire du projet. Les commandes exactes sont dans le tableau « Commandes » de `CLAUDE.md`.

## Le cycle

1. **RED** : écrire **un** test qui échoue, pour la bonne raison : une assertion, ou un module ou symbole pas encore créé.
2. **GREEN** : écrire le code **le plus simple** qui le fait passer (*Fake it* et *Obvious implementation* permis).
3. **REFACTOR** : tous les tests au vert, améliorer le code **et** les tests, sans ajouter de comportement.

La triangulation se fait par un deuxième exemple qui force la généralisation.

## Les 3 lois

1. Pas de code de production sans un test qui échoue.
2. Pas plus de test qu'il n'en faut pour échouer.
3. Pas plus de code de production qu'il n'en faut pour passer le test.

## Ordre des tests (ZOMBIES)

**Z**ero → **O**ne → **M**any → **B**oundaries → **I**nterface → **E**xceptions → **S**imple scenarios.

Exemple (projet HYROCKS) pour une séance générée :
1. une durée de 0 minute ne produit aucune séance
2. une durée de 20 minutes produit une séance Run d'un bloc
3. plusieurs blocs remplissent une durée de 60 minutes
4. la durée estimée ne dépasse jamais la durée demandée (borne)
5. un exercice dont le matériel manque est refusé

## Niveaux de test

| Niveau | Quoi | Dépendances | Proportion |
|---|---|---|---|
| Domaine | value objects, agrégats, invariants, calculs (allures, temps cibles) | aucune | la majorité |
| Cas d'usage | orchestration, appels aux ports, événements émis | fakes in-memory des ports | moyen |
| Acceptance / E2E | scénarios Gherkin (BDD), câblage, écran, RLS | vrai navigateur | un par scénario |

- **Front React** : pas de règle métier, donc pas de test unitaire de composant. Ce qu'il affiche est couvert par les
  scénarios E2E.
- **Adaptateurs** (`src/infrastructure/`, repositories Supabase) : couverts par les scénarios E2E.

## Conventions Deno

- Le test s'appelle `xxx_test.ts`, à côté de `xxx.ts`. Toute la suite : `deno test --permit-no-files supabase/functions/`.
- Le nom du test est une **phrase métier** au présent, en français.
- Le test importe `@std/assert`. Le code testé n'importe que des chemins relatifs avec l'extension `.ts`.

```ts
import { assertEquals, assertThrows } from '@std/assert'
import { TempsViseTropRapide } from './erreurs.ts'
import { TempsVise } from './temps-vise.ts'

Deno.test('un temps visé plus rapide que 0:50:00 est refusé', () => {
  assertThrows(() => TempsVise.depuisTexte('0:49:59'), TempsViseTropRapide)
})
```

### Cas d'usage avec fake in-memory

```ts
// _shared/athlete/test_utils/in-memory-profil-athlete-repository.ts
export class InMemoryProfilAthleteRepository implements ProfilAthleteRepository {
  profil: ProfilAthlete | null = null
  charger() { return Promise.resolve(this.profil) }
  enregistrer(profil: ProfilAthlete) { this.profil = profil; return Promise.resolve() }
}
```

```ts
Deno.test('définir son premier objectif crée le profil d’athlète', async () => {
  const profils = new InMemoryProfilAthleteRepository()
  const evenements = await new DefinirObjectif(profils).executer(uneSaisieObjectif({ tempsVise: '1:30:00' }))
  assertEquals(evenements.map((e) => e.type), ['ObjectifDefini'])
})
```

Les **builders** (`uneSaisieObjectif()`, `unObjectif()`) vont dans `test_utils/builders.ts`.

## Traçabilité dans Git

```
test(#7): un run à frais ne fait pas progresser l'allure Hyrox (red)
feat(#7): un run à frais ne fait pas progresser l'allure Hyrox
refactor(#7): extraction du value object Allure              ← si utile
```

Un `feat` sans `test … (red)` avant lui est **bloquant** en review.

## Anti-patterns (refusés en review)

- Tester l'implémentation (méthodes privées, ordre d'appels internes) au lieu du comportement.
- Un test qui passe dès sa première exécution.
- Modifier l'assertion d'un test pour le faire passer.
- Mocker le domaine ou utiliser une librairie de mock : on utilise des fakes, et seulement pour les ports.
- Accéder au réseau, à Supabase, à `Deno.env`, à l'horloge réelle ou au hasard dans un test unitaire. L'horloge passe
  par un port `Horloge` (compte à rebours, semaine du plan), le hasard par un port `Hasard` (« Régénérer » une séance).
- Un test fourre-tout avec 10 assertions sur des sujets différents.
- `Deno.test.ignore` / `only` dans un commit.
