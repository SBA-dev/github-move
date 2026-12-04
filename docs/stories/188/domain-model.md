# Modèle du domaine : issue #188, proposer 2 ou 3 exercices au parent, qui choisit

> Suite de #39 (leçon personnelle, `docs/stories/39/domain-model.md`, décisions 39.1 à 39.21) et de #186 (texte sur la numération, `docs/stories/186/domain-model.md`, décisions 186.1 à 186.23), rappelées sans être re-questionnées.
> Cap « aide aux devoirs » : #186 (livrée) → **#188** → #103 → #40.
> Les questions de l'issue sont tranchées par des **recommandations** (188.1 à 188.16), à valider en bloc au ⛔ de cadrage (demande du PO du 2026-12-03, décision 0045).

## Contexte

**Accompagnement**, dossier existant `supabase/functions/_shared/accompagnement/domain/`. La préparation d'une leçon personnelle (forme du texte, générateurs locaux, section retenue, validation) y vit déjà ; la story change ce que la préparation rend (plusieurs exercices possibles au lieu d'une liste imposée) et ce que l'enregistrement reçoit (les exercices choisis).

| Relation | Type | Effet de #188 |
|---|---|---|
| Catalogue → Accompagnement | Published Language (`@domain/catalogue`) | **Aucun changement du format** des leçons : on réutilise les types `dictee`, `classer`, `conjugaison`, `memoriser`, `trous`, `ordre`, `bulles`, déjà produits par les générateurs locaux, et `libelleDuType` pour le nom du type. Validation par `lireLecon` inchangée. |
| Accompagnement → Apprentissage | Customer/Supplier | Aucun changement : la leçon personnelle enregistrée a 1 à 3 exercices, jouée par la même `Seance`. |
| API Claude (#40) | hors périmètre | Rien n'est envoyé à l'IA. Le modèle prévoit seulement où l'IA se branchera (décision 188.1). |

**Aujourd'hui** (lu dans le code) : `reconnaitreLaForme` donne **une** forme ; `leconDuTexte` appelle **le** générateur local de cette forme, qui donne 1 ou 2 exercices (dictée seule ; classement et conjugaison ; `memoriser` seul ; trous et ordre ; classement et bulles), avec un repli « Mon texte » (`memoriser`) quand il n'y en a aucun, sauf en maths (186.9). L'aperçu (`CreerUneLecon.tsx`) liste ces exercices ; « Enregistrer » envoie le texte, le niveau et la matière ; le serveur refait la préparation (déterministe, invariant 6 de #39) et enregistre **tous** les exercices.

**Hors périmètre** : exercices de l'IA (#40) ; vérification du texte du parent (#103) ; modification d'un exercice par le parent (décision 188.3) ; nouvelles formes du texte ou nouvelles notions de maths ; création hors ligne (#44).

## Termes

| Terme | Statut | Remarque |
|---|---|---|
| Leçon personnelle, Texte du parent, Forme du texte, Générateur local, Leçon préparée, Section retenue, Texte sur la numération | au glossaire (#39, #186) | Repris. **Générateur local** et **Leçon préparée** gagnent une ligne « précision de #188 ». |
| Exercice, Consigne, Type d'exercice (libellé), Matière, Niveau | au glossaire (Catalogue) | Repris. Le nom montré au parent est `libelleDuType` (« Ranger dans les maisons », « Dictée »…). |
| **Exercice possible** | **nouveau** `(à valider)` | Exercice que la préparation montre au parent dans l'aperçu, qu'il peut garder ou non. Code : `ExercicePossible`, `exercicesPossibles`. Mot de l'issue (« 2 ou 3 exercices possibles »). |
| « exercice proposé » | **conflit** | Déjà pris dans le code du Catalogue : `ExercicePropose` de `pageDeLaLecon` (un exercice listé sur la page de la leçon, que l'enfant peut lancer). On ne l'emploie **jamais** pour la leçon personnelle. L'interface peut dire « exercices proposés » au parent (mot d'interface), le domaine dit **exercice possible**. |
| « proposition » | **conflit** | Synonyme interdit de **Choix** (format des leçons). Jamais employé pour un exercice possible. |
| **Exercices choisis** | **nouveau** `(à valider)` | Les exercices possibles que le parent garde, au moins un ; seuls ceux-là sont enregistrés. Code : `ExercicesChoisis`. |
| « choix » | **conflit** | **Choix** est un terme du format (réponses proposées à l'enfant). On dit **exercices choisis**, jamais « choix des exercices » ni « choix du parent » dans le code. |
| **Exercice principal** | **nouveau** `(à valider)` | Exercice possible que le générateur local de la forme donnait déjà avant #188 (ou le repli « Mon texte » quand il n'y en a aucun). Coché d'avance dans l'aperçu (décision 188.6). |
| **Exercice complémentaire** | **nouveau** `(à valider)` | Exercice possible ajouté par #188 aux exercices principaux, à partir du même texte du parent ; non coché d'avance. |
| **Exemple de question** | **nouveau** `(à valider)` | Courte phrase, tirée de l'exercice possible, qui montre au parent ce que l'enfant fera (premier mot dicté, première question…). Code : `ExempleDeQuestion`. Jamais montrée à l'enfant. |
| « Mon texte » | mot d'interface (#39) | Titre de l'exercice `memoriser` du repli ; devient aussi un exercice complémentaire (décision 188.5). |
| « coché », « cocher » | mots d'interface | Le domaine dit « exercice principal » / « exercices choisis ». |
| `AucunExerciceChoisi`, `ExercicesPossiblesChanges` | **nouvelles erreurs métier** | Noms d'erreurs, pas des termes du glossaire. |

## Modèle

Aucun nouvel agrégat. **`LeconPersonnelle`** (agrégat de #39) garde sa structure ; sa validation gagne une borne (au plus 3 exercices, invariant 9). Les exercices possibles sont des value objects de la **leçon préparée**, calculés par des fonctions pures partagées avec le front.

```mermaid
classDiagram
  class PreparationDUneLecon {
    <<service de domaine pur, navigateur et serveur>>
    preparerUneLeconPersonnelle(DemandeDeLeconPersonnelle, SectionDuProgramme[]) LeconPreparee
  }
  class LeconPreparee {
    <<value object, enrichi>>
    lecon : leçon au format, exercices = exercices principaux
    forme, section, ecartes
    exercicesPossibles : ExercicePossible[1..3]
  }
  class ExercicePossible {
    <<value object>>
    rang : 0, 1 ou 2
    exercice : Exercice (format)
    principal : oui / non
    exempleDeQuestion : ExempleDeQuestion
  }
  class ExempleDeQuestion {
    <<value object>>
    texte court, calculé depuis l'exercice
  }
  class ExercicesChoisis {
    <<value object>>
    liste de (rang, type) : 1 à 3, rangs tous différents
  }
  class RetenueDesExercicesChoisis {
    <<service de domaine pur>>
    retenirLesExercicesChoisis(LeconPreparee, ExercicesChoisis) LeconPreparee
  }
  class GenerateursLocaux {
    <<services de domaine purs, un par forme>>
    exercices principaux de la forme
    + exercices complémentaires de la forme
  }
  class ValidationDeLaLecon {
    <<service de domaine pur>>
    + 1 à 3 exercices
  }
  class LeconPersonnelle {
    <<agrégat racine, inchangé>>
  }
  PreparationDUneLecon ..> GenerateursLocaux
  PreparationDUneLecon ..> LeconPreparee
  LeconPreparee *-- ExercicePossible
  ExercicePossible *-- ExempleDeQuestion
  RetenueDesExercicesChoisis ..> LeconPreparee
  RetenueDesExercicesChoisis ..> ExercicesChoisis
  LeconPersonnelle ..> ValidationDeLaLecon
```

### D'où viennent les exercices possibles (décisions 188.4 et 188.5)

On garde **une** forme du texte (celle que reconnaît `reconnaitreLaForme`, avec la matière depuis #186). Son générateur local donne ses **exercices principaux** (exactement ceux d'aujourd'hui), puis des **exercices complémentaires** tirés du même texte, avec les fabriques d'exercices qui existent déjà. On garde les 3 premiers ; leurs types sont tous différents.

| Forme du texte | Exercices principaux (inchangés) | Exercices complémentaires (#188) |
|---|---|---|
| Liste de mots | `dictee` « J'écris les mots » (si au moins un mot dictable) | `memoriser` « Mon texte » sur les éléments |
| Liste de verbes | `classer` « Chaque verbe dans sa maison », `conjugaison` (si un verbe régulier du 1er groupe) | `memoriser` « Mon texte » sur les verbes |
| Poésie | `memoriser` (les vers) | `trous` « Les mots envolés » et `ordre` « Dans l'ordre », sur les vers, avec les règles du texte documentaire |
| Texte documentaire, texte sur un métier | `trous` « Les mots envolés », `ordre` « Dans l'ordre » (s'ils sont possibles) | `memoriser` « Mon texte » sur les phrases (12 au plus) |
| Texte sur la numération | `classer` « Chaque chiffre dans sa maison », `bulles` « Le chiffre des… » | aucun (pas de « Mon texte » en maths, 186.9) |

- Un exercice complémentaire n'est ajouté que s'il est possible (mêmes conditions qu'aujourd'hui : 2 lignes au moins pour « Mon texte », 2 trous au moins, 3 phrases au moins pour l'ordre) et d'un type absent des exercices principaux.
- Quand aucun exercice principal n'est possible, le premier exercice complémentaire possible devient l'exercice principal (c'est le repli « Mon texte » d'aujourd'hui) ; aucun exercice possible → `LeconImpossibleAPreparer`, comme aujourd'hui.
- Titre, étapes de leçon, section retenue, citation et écartés restent ceux de la forme : ils ne dépendent pas des exercices choisis (décision 188.8).
- Le nombre d'exercices possibles est donc de 1 à 3 ; **2 ou 3 dans presque tous les cas** (1 seulement pour une liste de mots ou de verbes de moins de 2 éléments utilisables, ou un texte très court).

### Ce que le parent voit de chaque exercice possible (décision 188.7)

Pour chaque exercice possible : son **libellé du type** (`libelleDuType`), son titre, et un **exemple de question**, calculé par une fonction pure du domaine (`exempleDeQuestion(exercice)`), jamais par React :

| Type | Exemple de question (forme indicative, texte définitif au TDD) |
|---|---|
| `dictee` | le premier mot dicté : « chaton » |
| `classer` | la première étiquette et son groupe : « chanter → 1er groupe » |
| `conjugaison` | la première personne : « je chante » |
| `memoriser` | le premier vers ou la première ligne |
| `trous` | la première phrase avec un trou : « Les … butinent les fleurs. » |
| `ordre` | « 5 phrases à remettre dans l'ordre » |
| `bulles` | la première question : « Dans 346 582, quel est le chiffre des dizaines de mille ? » |

Les cases des exercices principaux sont cochées d'avance. L'aperçu empêche de tout décocher (le bouton « Enregistrer » reste inactif sans exercice choisi), sans règle propre : il appelle le domaine.

### Retenue des exercices choisis

`retenirLesExercicesChoisis(preparee, exercicesChoisis)` : rend une leçon préparée dont les exercices sont **les exercices choisis, dans l'ordre des exercices possibles** (l'ordre de la case cochée ne compte pas).
- `ExercicesChoisis` vide → `AucunExerciceChoisi` (« Garde au moins un exercice. »).
- Un rang qui n'existe pas, un rang en double, ou un rang dont le type n'est pas celui de l'exercice possible de ce rang → `ExercicesPossiblesChanges` (« Les exercices proposés ont changé : prépare de nouveau la leçon. »). Le type sert de garde-fou si le front (application installée, ancienne version) et le serveur n'ont pas le même domaine (décision 188.10).

### Revalidation par le serveur (décision 188.9)

Le front n'envoie **jamais le contenu** des exercices. L'enregistrement envoie, en plus de ce qu'il envoie déjà (profil, texte, niveau, matière), les **exercices choisis** sous forme de `(rang, type)`. `CreerUneLeconPersonnelle` :
1. vérifie le rattachement (inchangé) ;
2. refait la préparation avec le même domaine (inchangé, déterministe) ;
3. **retient les exercices choisis** (nouveau) ;
4. crée la `LeconPersonnelle`, dont la validation revérifie tout (format, section, citation, mots dictables, aucune dictée ni conjugaison en maths, 1 à 3 exercices).

Exercices choisis **absents** de la demande (ancienne version du front encore installée) → les exercices principaux, c'est-à-dire le comportement d'avant #188 (décision 188.11). Le handler valide la forme de l'entrée (tableau de 1 à 3 paires, rang entier 0 à 2, type connu) avant le domaine (`EntreeInvalide` → 400) ; `AucunExerciceChoisi` et `ExercicesPossiblesChanges` → 400 avec leur message.

### Commandes et erreurs

| Commande | Où | Changement |
|---|---|---|
| `PreparerUneLeconPersonnelle` | navigateur (aperçu) et serveur | Rend aussi les exercices possibles, avec leur exemple de question. |
| `ChoisirLesExercices` | navigateur, état de l'aperçu | Nouvelle : le parent garde ou retire un exercice possible ; le domaine dit si les exercices choisis sont valides (au moins un). Rien n'est enregistré. |
| `CreerUneLeconPersonnelle` | Edge Function `creer-une-lecon-personnelle` | Reçoit les exercices choisis ; refait la préparation ; retient les exercices choisis ; valide. |

Nouvelles erreurs métier : **`AucunExerciceChoisi`**, **`ExercicesPossiblesChanges`** (exportées par `index.ts`, messages montrés au parent comme les autres erreurs de préparation).

## Invariants

Préparation (services purs, tests unitaires) :
1. Une leçon préparée a **1 à 3 exercices possibles**, de **types tous différents**, rangés 0, 1, 2.
2. Au moins un exercice possible est **principal** ; les exercices principaux d'une forme sont exactement ceux que la forme donnait avant #188 (non-régression de #39 et #186).
3. **Chaque exercice possible est valide seul** : une leçon personnelle faite de ce seul exercice passe la validation de l'agrégat. Donc tout ensemble non vide d'exercices choisis donne une leçon valide.
4. Dans une leçon de **maths**, aucun exercice possible n'est une `dictee`, une `conjugaison` ni un `memoriser` (186.9, 186.10).
5. Même demande et même index des programmes : mêmes exercices possibles, dans le même ordre, mêmes exemples de question (invariant 6 de #39, étendu).
6. L'exemple de question vient de l'exercice possible lui-même (de son contenu), jamais d'un autre texte.

Exercices choisis :
7. Les exercices choisis sont 1 à 3 rangs différents d'exercices possibles, chacun avec le type de l'exercice possible de ce rang.
8. La leçon retenue contient exactement les exercices choisis, dans l'ordre des exercices possibles ; titre, étapes, section, citation et écartés ne changent pas.

Agrégat `LeconPersonnelle` (invariant 1 de #39, complété) :
9. À sa création, une leçon personnelle a **1 à 3 exercices** (la borne basse existait déjà : « aucun exercice » est refusé).

## Événements

Aucun nouvel événement. `LeconPersonnelleCreee` et `LeconPersonnelleSupprimee` (#39) sont inchangés ; on n'y ajoute pas les exercices écartés par le parent (rien ne s'en sert, minimisation).

## Partage avec le front

Tout fonctionne **hors ligne** dans l'aperçu, depuis `@domain/accompagnement` : `preparerUneLeconPersonnelle` (avec les exercices possibles), `exempleDeQuestion`, `retenirLesExercicesChoisis` (le front s'en sert pour savoir si « Enregistrer » est possible, et peut montrer la leçon retenue), les types `ExercicePossible` et `ExercicesChoisis`, les erreurs `AucunExerciceChoisi` et `ExercicesPossiblesChanges`. Seul l'enregistrement passe par le réseau, comme aujourd'hui. React n'ajoute aucune règle : il montre les exercices possibles, leurs cases et les messages d'erreur.

## Données d'enfants (RGPD)

**Aucune donnée nouvelle.** On enregistre la même leçon personnelle et le même texte du parent qu'aujourd'hui (#39.13), avec moins d'exercices ou un de plus. Les exercices non choisis ne sont ni envoyés ni gardés. Rien n'est envoyé à un service externe ni à l'IA. Pas de migration.

## Règle absolue des contenus pour les enfants

Les exercices complémentaires sont faits du texte du parent, comme les exercices principaux d'aujourd'hui (mêmes fabriques, aucun texte nouveau sinon des titres et consignes fixes déjà en place). Ce que l'enfant peut voir ne change donc pas de nature : la vérification du texte du parent avant de le montrer à l'enfant reste l'objet de #103, déjà prévue juste après dans le cap. L'exemple de question n'est montré qu'au parent, qui l'a écrit. Aucun nouveau texte fixe à valider au regard de la règle, hors les deux messages d'erreur et les mots d'interface de l'aperçu (neutres).

## Emplacement

Sous `supabase/functions/_shared/accompagnement/` (aucun nouveau dossier) :

| Fichier | Rôle |
|---|---|
| `domain/exercices-possibles.ts` (+ `_test`) | **nouveau** : `ExercicePossible`, exercices principaux et complémentaires par forme (appelle les générateurs locaux), au plus 3, types différents |
| `domain/exemple-de-question.ts` (+ `_test`) | **nouveau** : `exempleDeQuestion(exercice)` pour les 7 types produits par les générateurs locaux |
| `domain/exercices-choisis.ts` (+ `_test`) | **nouveau** : `ExercicesChoisis`, `retenirLesExercicesChoisis` |
| `domain/generateurs-locaux.ts`, `domain/generateur-de-numeration.ts` (+ `_test`) | exposent séparément exercices principaux et complémentaires ; le repli « Mon texte » devient un exercice complémentaire ; trous et ordre applicables aux vers d'une poésie |
| `domain/preparer-une-lecon-personnelle.ts` (+ `_test`) | `LeconPreparee` gagne `exercicesPossibles` ; `lecon.exercices` = exercices principaux |
| `domain/valider-la-lecon-personnelle.ts` (+ `_test` de l'agrégat) | au plus 3 exercices |
| `domain/erreurs.ts`, `domain/index.ts` | `AucunExerciceChoisi`, `ExercicesPossiblesChanges`, nouvelles fonctions et types exportés |
| `application/creer-une-lecon-personnelle.ts` (+ `_test`) | `DemandeDeCreation` gagne `exercicesChoisis?` ; retient les exercices choisis avant `LeconPersonnelle.creer` |

Hors domaine (câblage, sans règle) : `infrastructure/http-accompagnement.ts` (`lireLaCreation` lit et valide `exercicesChoisis` ; 400 pour les deux erreurs), `src/accompagnement/CreerUneLecon.tsx` et `ecriture-des-lecons-personnelles.ts` (cases à cocher, exemple de question, envoi des exercices choisis). `docs/format-lecons.md` : la phrase sur les générateurs locaux dit que le parent choisit parmi 2 ou 3 exercices possibles (le format lui-même ne change pas).

## Décisions recommandées (à valider en bloc)

- **188.1 Commencer sans attendre l'IA, avec les générateurs locaux** (question 1 de l'issue). **Raison** : la clé de l'API Claude (#40) n'est pas là et le besoin du parent existe déjà ; le modèle (exercices possibles, exercices choisis, revalidation) ne dépend pas de l'origine des exercices. #40 viendra **ajouter** des exercices possibles ; comme une préparation par l'IA n'est pas déterministe, #40 devra décider comment le serveur les revalide (contenu complet revalidé par le domaine et par #103, ou exercices possibles gardés côté serveur) : noté pour #40, rien n'est tranché ici.
- **188.2 Les exercices possibles d'une leçon personnelle viennent d'une seule forme du texte**, pas de plusieurs formes candidates. **Raison** : depuis #186, la matière oriente déjà la forme et corrige le cas réel (numération devenue dictée) ; plusieurs formes candidates mêleraient des étapes de leçon, des titres et des sections différents pour une même leçon. L'IA (#40) couvrira mieux les textes ambigus.
- **188.3 Le parent choisit seulement ; il ne modifie pas un exercice** (question 2 de l'issue). **Raison** : petit périmètre ; une leçon personnelle ne se modifie pas (#39.6) ; un exercice retouché par le parent serait un contenu saisi par un parent à vérifier avant d'être montré à l'enfant (règle absolue, #103), avec des règles de validité par type (réponse dans les choix, mots dictables…). Une story à part si le besoin revient.
- **188.4 Au plus 3 exercices dans une leçon personnelle** (question 3 de l'issue), donc au plus 3 exercices possibles. **Raison** : c'est le « 2 ou 3 » de l'issue ; une séance reste courte pour l'enfant ; les leçons déjà enregistrées en ont 1 ou 2, la borne ne casse rien.
- **188.5 Exercices complémentaires par forme** : le tableau « D'où viennent les exercices possibles », fait seulement des fabriques d'exercices existantes (« Mon texte » pour les listes et le texte documentaire, trous et ordre sur les vers d'une poésie, rien de plus en numération). **Raison** : aucun nouvel exercice à inventer ni à valider pédagogiquement ; chaque forme a 2 ou 3 exercices possibles dans presque tous les cas.
- **188.6 Les exercices principaux sont cochés d'avance, les complémentaires non.** **Raison** : un parent qui enregistre sans rien toucher obtient la leçon d'aujourd'hui (scénarios de #39 et #186 inchangés) ; il ajoute un exercice en un geste.
- **188.7 Chaque exercice possible montre son libellé du type, son titre et un exemple de question**, calculé par le domaine (tableau ci-dessus). **Raison** : c'est la piste de l'issue ; calculé dans le domaine, il est testé et identique partout.
- **188.8 Titre, étapes de leçon, section retenue et citation restent ceux de la forme**, quels que soient les exercices choisis. **Raison** : la leçon (sa partie « leçon » et son rattachement au programme) vient du texte du parent ; seuls les exercices d'entraînement changent. Petit pas ; à revoir si un parent trouve l'étape décalée (par exemple une poésie gardée sans `memoriser`).
- **188.9 Le serveur ne reçoit que les exercices choisis sous forme de (rang, type)** et refait toute la préparation. **Raison** : le front n'envoie aucun contenu d'exercice, le serveur n'a rien à croire ; c'est la méthode de #39 (préparation refaite), prolongée.
- **188.10 Un rang inconnu, en double ou d'un autre type → `ExercicesPossiblesChanges`**, jamais un enregistrement partiel ni un exercice remplacé en silence. **Raison** : une application installée peut avoir un domaine plus ancien que le serveur ; le parent doit enregistrer ce qu'il a vu.
- **188.11 Exercices choisis absents de la demande → les exercices principaux.** **Raison** : compatibilité avec une ancienne version du front encore installée (PWA, #8) : elle continue d'enregistrer la leçon d'avant #188.
- **188.12 Leçons personnelles déjà enregistrées : aucun changement**, ni reprise des données. **Raison** : elles ont 1 ou 2 exercices, restent valides (la borne de 3 ne s'applique qu'à la création) et jouables ; `reconstituer` ne change pas.
- **188.13 Aucun exercice possible ne contredit la matière** (invariant 4) : la règle de #186 (pas de dictée ni de conjugaison en maths, pas de « Mon texte » en maths) s'applique aux exercices possibles, et l'agrégat la revérifie à la création. **Raison** : critère de l'issue (« pas de dictée pour une leçon de maths »), déjà protégé par 186.10.
- **188.14 Les exercices non choisis ne sont pas gardés** et ne figurent pas dans l'événement. **Raison** : minimisation, rien ne s'en sert.
- **188.15 Aperçu hors ligne** : préparation, exemples de question et vérification des exercices choisis dans le navigateur ; seul l'enregistrement demande le réseau (inchangé). **Raison** : règle « domaine partagé avec le front » ; la création hors ligne reste #44.
- **188.16 Termes** : « Exercice possible », « Exercices choisis », « Exercice principal », « Exercice complémentaire », « Exemple de question » ajoutés au glossaire `(à valider)` ; « exercice proposé » (pris par la page de la leçon), « proposition » et « choix » (pris par le format) interdits pour ces notions. **Raison** : éviter deux conflits avec des termes existants.

## Questions ouvertes

Aucune question ne touche la règle absolue des contenus pour les enfants (aucun contenu de nature nouvelle, voir la section dédiée), les données d'enfants (aucune donnée nouvelle), ni la sécurité (le serveur refait la préparation et ne reçoit aucun contenu d'exercice). Rien ne doit aller au PO hors la validation en bloc des recommandations 188.1 à 188.16.

Point d'attention pour le PO, sans question à trancher (promesse de l'issue) : « 2 ou 3 exercices » n'est pas toujours tenu. Un texte qui ne permet qu'un exercice (liste trop courte, texte de deux phrases) n'en montre qu'un, déjà coché ; la leçon de numération en montre toujours 2. On ne fabrique pas un exercice sans intérêt pour atteindre le compte.
