---
name: ddd
description: Domain-Driven Design stratégique et tactique (stack de référence : TypeScript, Edge Functions Supabase, architecture hexagonale), avec exemples de value objects, agrégats, ports, repositories et handlers. À utiliser pour modéliser le domaine, écrire du code métier ou le relire.
---

# DDD

> Skill du socle SimpleBuilderApp, commun à tous les projets. Les exemples viennent du projet HYROCKS : transpose-les
> au glossaire du projet. Les contextes du projet sont dans `docs/domain/context-map.md`.

## 1. DDD stratégique

- **Bounded context** : frontière dans laquelle un modèle et un vocabulaire sont cohérents. Dans le code :
  `supabase/functions/_shared/<contexte>/`.
- **Langage ubiquitaire** : les mêmes mots dans les conversations, les scénarios, le code et la base.
  Référence : `docs/domain/glossaire.md`.
- **Context map** (`docs/domain/context-map.md`) : *Partnership*, *Customer/Supplier*, *Conformist*,
  *Anti-Corruption Layer* (obligatoire face à un système externe), *Shared Kernel* (à éviter).
- **Event Storming** : 🟧 événements → événements de domaine ; 🟦 commandes → cas d'usage ; 🟨 agrégats ;
  🟪 policies → réactions à des événements ; 🟩 read models → requêtes.

### Exemple : la context map de HYROCKS

Contextes : **Athlète**, **Référentiel Hyrox**, **Entraînement**, **Suivi**. Relations clés :
- **Règlement Hyrox → Référentiel Hyrox** : *Conformist*. Stations, distances, charges par catégorie : on reprend
  le règlement officiel de la saison sans le réinterpréter.
- **Athlète → Entraînement** : par l'événement `ObjectifDefini`. Entraînement lit l'objectif, ne le modifie jamais.
- **Suivi → Entraînement** : Suivi calcule allure à frais, allure Hyrox, écart de fatigue, dérive ; Entraînement
  décide de la séance suivante selon `docs/regles-entrainement.md`.
- **Garmin / Strava / API Claude → Suivi** : *Anti-Corruption Layer*. Un fichier .FIT ou une réponse de l'IA est
  validé puis traduit avant d'entrer dans le domaine.

## 2. Où mettre quoi

| Élément | Dossier | Peut importer |
|---|---|---|
| Value object, entité, agrégat, événement, erreur métier | `domain/` | `domain/` uniquement |
| Cas d'usage, port (repository, horloge, hasard) | `application/` | `domain/` |
| Repository Supabase, client externe | `_shared/<contexte>/infrastructure/` | `application/`, `domain/`, Supabase |
| Adaptateur navigateur (stockage local) | `src/infrastructure/` | `@application/<contexte>`, `@domain/<contexte>` |
| Handler HTTP | `<fonction>/index.ts` | tout `_shared/<contexte>/` |
| Fakes et builders | `test_utils/` | `application/`, `domain/` |
| Front React | `src/ui/` | `@domain/<contexte>`, `@application/<contexte>` |

## 3. DDD tactique en TypeScript

Dans `domain/` et `application/` : imports relatifs avec l'extension `.ts`, sans `jsr:`/`npm:`.

### Value object : immuable, auto-validé

```ts
export class TempsVise {
  private constructor(readonly secondes: number) {}

  static depuisTexte(texte: string): TempsVise {
    const morceaux = FORMAT_H_MM_SS.exec(texte.trim())
    if (!morceaux) throw new TempsViseMalForme(texte)
    return TempsVise.depuisSecondes(/* … */)
  }

  enTexte(): string { /* h:mm:ss */ }
}
```

### Erreurs métier nommées, avec un code

```ts
export abstract class ErreurMetier extends Error {
  abstract readonly code: CodeErreurAthlete
}
export class TempsViseTropRapide extends ErreurMetier {
  readonly code = 'temps-vise-trop-rapide'
}
```

Le front traduit le `code` en message ; il ne reproduit jamais la règle.

### Agrégat : protège ses invariants et émet des événements

```ts
export class ProfilAthlete {
  private readonly evenements: EvenementAthlete[] = []
  private constructor(private objectifCourant: ObjectifDeCourse, readonly materiel: readonly Materiel[]) {}

  static nouveau(objectif: ObjectifDeCourse) { /* matériel par défaut + ObjectifDefini */ }
  static reconstituer(objectif: ObjectifDeCourse, materiel: readonly Materiel[]) { /* sans événement */ }

  definirObjectif(objectif: ObjectifDeCourse): void {
    this.objectifCourant = objectif
    this.evenements.push({ type: 'ObjectifDefini', tempsVise: objectif.tempsVise.secondes })
  }

  retirerEvenements(): EvenementAthlete[] { return this.evenements.splice(0) }
}
```

Règles des agrégats :
- L'état change **uniquement** via des méthodes métier nommées, jamais via des setters publics.
- Un agrégat = une transaction. Deux agrégats ne changent pas dans le même cas d'usage : on passe par un événement.
- Un agrégat en référence un autre **par identifiant**.
- Agrégats petits : un élément y entre seulement si un invariant l'exige.
- L'heure, le hasard et les identifiants sont **passés en paramètre** (ports `Horloge`, `Hasard`, `GenerateurId`).

### Port et cas d'usage

```ts
// application/ports.ts
export interface ProfilAthleteRepository {
  charger(): Promise<ProfilAthlete | null>
  enregistrer(profil: ProfilAthlete): Promise<void>
}
```

```ts
// application/definir-objectif.ts
export class DefinirObjectif {
  constructor(private readonly profils: ProfilAthleteRepository) {}

  async executer(saisie: SaisieObjectif): Promise<EvenementAthlete[]> {
    const objectif = ObjectifDeCourse.depuisSaisie(saisie)
    const profil = await this.profils.charger()
    const profilAJour = profil ?? ProfilAthlete.nouveau(objectif)
    if (profil) profil.definirObjectif(objectif)
    await this.profils.enregistrer(profilAJour)
    return profilAJour.retirerEvenements()
  }
}
```

### Adaptateurs

- Navigateur (`src/infrastructure/`) : stocke une forme sérialisée et reconstitue l'agrégat via les fabriques du
  domaine ; un contenu illisible donne `null` (anti-corruption).
- Supabase (`_shared/<contexte>/infrastructure/`) : mapper explicite ligne ↔ agrégat ; les types générés par
  Supabase ne sortent jamais de `infrastructure/`. Client créé avec le JWT de l'appelant.

## 4. Anti-patterns (refusés en review)

- **Modèle anémique** : des données sans comportement, la logique dans les cas d'usage, les handlers ou React.
- Types Supabase dans `domain/` ou `application/`.
- Import de `supabase-js`, `Deno.env`, `fetch`, du DOM ou de `jsr:`/`npm:` dans `domain/`.
- Une règle métier recopiée dans le front au lieu d'être importée.
- `new Date()`, `Math.random()` ou `crypto.randomUUID()` dans `domain/`.
- *Primitive obsession* : `number` pour une allure, `string` pour un temps visé.
- Synonymes : « allure » seule, « utilisateur » pour l'athlète, « exercice » pour une station. Le glossaire tranche.
