# Modèle du domaine : issue #186, une notion de maths devient une dictée de lettres (bug)

> Correction des **générateurs locaux** de la leçon personnelle (#39, `docs/stories/39/domain-model.md`, décisions 39.1 à 39.21 rappelées sans être re-questionnées).
> Premier pas du cap « aide aux devoirs » : #186 → #188 → #103 → #40.
> Les questions de l'issue sont tranchées ici par des **recommandations** (186.1 à 186.12), à valider en bloc au ⛔ de cadrage.

## Contexte

**Accompagnement**, dossier existant `supabase/functions/_shared/accompagnement/domain/`. La préparation d'une leçon personnelle (forme du texte, générateurs locaux, section retenue) y vit déjà ; la correction ne touche aucun autre contexte.

| Relation | Type | Effet de #186 |
|---|---|---|
| Catalogue → Accompagnement | Published Language (`@domain/catalogue`) | **Aucun changement du format** : on réutilise les types `classer` et `bulles` de `docs/format-lecons.md`, validés par `lireLecon`. Lecture de `SectionDuProgramme` inchangée (les sections « Les nombres entiers » de maths existent du CP au CM2). |
| Accompagnement → Apprentissage | Customer/Supplier | Aucun changement : la leçon personnelle de maths est jouée par la même `Seance` ; Apprentissage mélange déjà les choix des bulles. |
| API Claude (#40) | hors périmètre | Rien n'est envoyé à l'IA. |

**Cause du bug** (lue dans le code) :
1. `reconnaitreLaForme(texte)` ne regarde que le texte : « Chiffres et nombres, Classe des mille, Centaines de mille… » a au moins 3 éléments courts, c'est donc une **liste de mots**.
2. La **matière choisie par le parent** sert à la section retenue et à la matière de la leçon, mais pas à la forme du texte : une leçon de maths peut recevoir n'importe quel générateur local, dictée comprise.
3. Aucun générateur local ne produit d'exercice de maths.
4. `validerLaLeconPersonnelle` n'a aucune règle qui lie la matière aux types d'exercices.

**Hors périmètre** : proposer plusieurs exercices au parent (#188, décision 186.3) ; vérification du texte du parent (#103) ; préparation avec l'IA (#40) ; autres notions de maths (doubles et moitiés, tables de multiplication, calculs) (décision 186.1) ; nombres de plus de six chiffres et nombres décimaux.

## Termes

| Terme | Statut | Remarque |
|---|---|---|
| Leçon personnelle, Texte du parent, Forme du texte, Générateur local, Leçon préparée, Section retenue | au glossaire (#39) | Repris tels quels. La définition de **Forme du texte** gagne une sixième forme (ligne « précision de #186 » ajoutée). |
| Liste de mots | au glossaire (#39) | Inchangée, mais elle n'est plus jamais reconnue dans une leçon de maths (invariant 1). |
| Matière, Niveau, Section du programme, Exercice, Consigne, Étape de leçon | au glossaire (Catalogue) | Repris. |
| Groupe | au glossaire (Catalogue) | La maison d'un exercice `classer`. Ici, un groupe par **rang** du tableau de numération. « Maison » reste un mot d'interface (Décision n°24). |
| Rang | au glossaire (Apprentissage, #20) | « Unités, dizaines, centaines : ce que vaut un chiffre selon sa colonne. » **Réutilisé** et étendu aux rangs de la classe des mille (unités de mille, dizaines de mille, centaines de mille) : ligne « Rang, précision de #186 » ajoutée. Pas de nouveau mot (« position » reste interdit). |
| **Texte sur la numération** | **nouveau** `(à valider)` | Forme du texte : texte du parent qui parle du tableau de numération ou du chiffre d'un rang. Code : `texteSurLaNumeration`. Même construction que « Texte sur un métier ». |
| **Tableau de numération** | **nouveau** `(à valider)` | Notion du programme de maths : les rangs d'un nombre entier, de droite à gauche, regroupés en **classe des unités** et **classe des mille**. Déjà employé tel quel dans la bibliothèque (`ma-cm1-tableau-numeration`). |
| **Classe des unités, Classe des mille** | **nouveaux** `(à valider)`, **conflit** | « Classe » seul est le mot d'interface du **Niveau** (« classe (dans le code) » est interdit). On écrit **toujours** « classe des unités » ou « classe des mille », jamais « classe » seul pour le tableau de numération. Ajouté aux conflits du glossaire. |
| **Nombre du tableau** | **nouveau** `(à valider)` | Nombre entier dont un générateur local range les chiffres : de 2 chiffres au plus le nombre de rangs du niveau, **chiffres tous différents** (décisions 186.5 et 186.6). |
| `LeconDeMathsImpossibleAPreparer` | **nouvelle erreur métier** | Nom d'erreur, pas un terme du glossaire. Construit comme `LeconImpossibleAPreparer`. |
| « notion », « notion de maths » | mot de l'issue | Pas de terme au domaine : la notion reconnue **est** une forme du texte. On n'ajoute pas un niveau « notion » au-dessus de la forme (rien ne l'exige aujourd'hui). |
| « Ranger dans les maisons », « Le chiffre des… » | mots d'interface | Titres d'exercices. |

## Modèle

Aucun nouvel agrégat. **`LeconPersonnelle`** (agrégat de #39) est inchangée dans sa structure ; son invariant de validité gagne une règle (invariant 3). Tout le reste est fait de fonctions pures et de value objects du domaine, partagés avec le front.

```mermaid
classDiagram
  class PreparationDUneLecon {
    <<service de domaine pur, navigateur et serveur>>
    preparerUneLeconPersonnelle(DemandeDeLeconPersonnelle, SectionDuProgramme[]) LeconPreparee
  }
  class DemandeDeLeconPersonnelle {
    <<value object, inchangé>>
    TexteDuParent texte
    Niveau niveau
    Matiere? matiere
  }
  class FormeDuTexte {
    <<value object, une forme de plus>>
    listeDeMots | listeDeVerbes | poesie | texteDocumentaire | texteSurUnMetier | texteSurLaNumeration
    reconnaitreLaForme(TexteDuParent, Matiere?) FormeDuTexte
  }
  class TableauDeNumeration {
    <<value object>>
    rangsDuNiveau(Niveau) Rang[]
    rangDuChiffre(NombreDuTableau, Rang) chiffre
  }
  class Rang {
    <<value object>>
    unites | dizaines | centaines | unitesDeMille | dizainesDeMille | centainesDeMille
  }
  class NombreDuTableau {
    <<value object>>
    entier, 2 chiffres au moins, rangs du niveau au plus
    chiffres tous différents
    ecrit avec une espace entre les classes : 346 582
  }
  class GenerateursLocaux {
    <<services de domaine purs, un par forme>>
    leconDeMots / leconDeVerbes / leconDePoesie / leconDeTexte
    leconDeNumeration(TexteDuParent, Niveau) ContenuDeLecon
  }
  class ChoixDeLaSection {
    <<service de domaine pur>>
    sectionRetenue(..., FormeDuTexte, ...)
    indices et intitulé de la forme texteSurLaNumeration
  }
  class ValidationDeLaLecon {
    <<service de domaine pur>>
    validerLaLeconPersonnelle(LeconPreparee, id, sections) Lecon
    + aucune dictee ni conjugaison dans une leçon de maths
  }
  class LeconPersonnelle {
    <<agrégat racine, inchangé>>
  }
  PreparationDUneLecon ..> DemandeDeLeconPersonnelle
  PreparationDUneLecon ..> FormeDuTexte
  PreparationDUneLecon ..> GenerateursLocaux
  PreparationDUneLecon ..> ChoixDeLaSection
  GenerateursLocaux ..> TableauDeNumeration
  TableauDeNumeration *-- Rang
  GenerateursLocaux ..> NombreDuTableau
  LeconPersonnelle ..> ValidationDeLaLecon
```

### Reconnaissance de la forme : la matière entre en jeu

`reconnaitreLaForme(texte, matiere?)` (la matière est facultative, comme dans la demande) :

| Matière de la demande | Règle |
|---|---|
| `maths` | `texteSurLaNumeration` si le texte en parle ; **sinon `LeconDeMathsImpossibleAPreparer`**. Aucune autre forme n'est possible (décision 186.2). |
| absente | `texteSurLaNumeration` si le texte en parle (testé **en premier**, avant le texte sur un métier et les listes) ; sinon les règles de #39, inchangées. |
| une autre matière (`francais`, `emc`…) | Règles de #39, **inchangées** : le choix du parent est respecté (décision 186.8). |

**Le texte parle de numération** (sur le texte normalisé, sans accents ni majuscules) quand il contient au moins un de ces indices : `numeration`, `classe des mille`, `classe des unites`, `unite(s) de mille`, `dizaine(s) de mille`, `centaine(s) de mille` (et `de milliers`), `chiffre des`, ou, seulement si la matière est `maths`, `dizaine(s)`, `centaine(s)` (décision 186.4). La liste exacte des indices est fixée par les tests, à partir de l'exemple de l'issue et de la leçon `ma-cm1-tableau-numeration`.

### Matière par défaut

Quand le parent ne choisit pas de matière et que la forme est `texteSurLaNumeration`, la matière de la leçon est **`maths`** (comme `emc` pour un texte sur un métier, #39.10 ; décision 186.8). Les autres cas de #39 sont inchangés.

### Value objects

- **`Rang`** : `unites`, `dizaines`, `centaines`, `unitesDeMille`, `dizainesDeMille`, `centainesDeMille`. Nom d'interface : « unités », « dizaines », « centaines », « unités de mille », « dizaines de mille », « centaines de mille ».
- **`TableauDeNumeration.rangsDuNiveau(niveau)`** (décision 186.5), de droite à gauche :
  | Niveau | Rangs | Nombres jusqu'à |
  |---|---|---|
  | CP | unités, dizaines | 99 |
  | CE1 | + centaines | 999 |
  | CE2 | + unités de mille | 9 999 |
  | CM1, CM2 | + dizaines de mille, centaines de mille (classe des mille complète) | 999 999 |
- **`NombreDuTableau`** : entier de 2 chiffres au moins et d'au plus autant de chiffres que de rangs du niveau, **chiffres tous différents** (sinon deux étiquettes « le 5 de 455 » seraient identiques et rangées dans deux groupes, ce que l'enfant ne peut pas distinguer). Écrit à la française, avec une espace entre la classe des mille et la classe des unités (« 346 582 », « 4 582 »), comme dans la bibliothèque.
- **Nombres de la leçon** (décision 186.6) : les nombres du texte du parent qui sont des `NombreDuTableau` valides pour le niveau, dans l'ordre du texte, **2 au plus** ; complétés, jusqu'à 2, par des **nombres fixes du niveau** écrits dans le domaine (par exemple 346 582 et 905 174 en CM1 et CM2, ceux de la bibliothèque ; le choix exact des autres niveaux est fait par les tests). Jamais de tirage au hasard : la leçon préparée reste déterministe (invariant 6 de #39).

### Générateur local `leconDeNumeration` (décision 186.7)

| Élément | Contenu |
|---|---|
| Titre | « Numération : » suivi des 3 premiers éléments du texte (« … » s'il y en a plus de 3), comme les autres générateurs (#39.15). |
| Étape de leçon | Texte fixe : « Dans un nombre, chaque chiffre a sa maison. En partant de la droite : les unités, les dizaines, les centaines… » avec, en exemple, le premier nombre de la leçon décomposé (« 346 582 = 300 000 + 40 000 + 6 000 + 500 + 80 + 2 »). Texte définitif écrit au TDD, adapté aux rangs du niveau. |
| Exercice 1 : `classer` « Chaque chiffre dans sa maison » | Consigne : « Range chaque chiffre dans sa maison du tableau de numération. » Un **groupe** par rang du niveau, de gauche à droite (centaines de mille → unités). Une étiquette par chiffre de chaque nombre de la leçon : « le 3 de 346 582 » dans le groupe des centaines de mille. Au plus 12 étiquettes (2 nombres de 6 chiffres), sous les 20 du format. |
| Exercice 2 : `bulles` « Le chiffre des… » | Une question par rang du premier nombre, puis du second, **6 au plus** : « Dans 346 582, quel est le chiffre des dizaines de mille ? ». Choix : la réponse et deux autres chiffres **du même nombre** (tous différents, puisque les chiffres du nombre le sont). L'ordre d'affichage des choix est l'affaire d'Apprentissage (déjà mélangé). |
| Écartés | Aucun (`ecartes` vide). |
| Repli « Mon texte » | **Jamais** dans une leçon de maths (décision 186.9) : le générateur produit toujours ses deux exercices, puisqu'il a ses nombres fixes. |

Aucune aide par étiquette ni par question n'est obligatoire : l'aide par défaut s'applique. Tous les textes sont fixes ou faits de chiffres : aucun risque au regard de la règle absolue des contenus pour les enfants, hors le titre, qui reprend le texte du parent comme les autres formes (sujet de #103).

### Section retenue

`ChoixDeLaSection` gagne, pour `texteSurLaNumeration` : des mots indices (`nombres`, `entiers`, `chiffres`, `valeur`, `position`, `numeration`) et un bonus d'intitulé sur « Les nombres entiers » (section présente pour chaque niveau, du CP au CM2). La citation reste choisie par `citationDeLaSection`, mot pour mot.

### Validation (`validerLaLeconPersonnelle`)

Règle propre ajoutée (décision 186.10) : **une leçon personnelle de maths n'a aucun exercice `dictee` ni `conjugaison`** (« un exercice de français ne peut pas être dans une leçon de maths »), refusée par `LeconPersonnelleInvalide`. Elle protège aussi #40 (une leçon de l'IA) et #188 (exercices choisis par le parent). Liste fermée des deux types de français pur, pas de liste blanche des types de maths : la bibliothèque de maths emploie aussi `trous`, `ordre`, `lecture`…

### Commandes et erreurs

| Commande | Changement |
|---|---|
| `PreparerUneLeconPersonnelle` (navigateur) | Peut rendre une leçon de forme `texteSurLaNumeration`, ou l'erreur `LeconDeMathsImpossibleAPreparer`. |
| `CreerUneLeconPersonnelle` (Edge Function) | Refait la préparation avec le même domaine : même résultat, même erreur (réponse 400 avec le message, comme les autres erreurs de préparation). |

Nouvelle erreur métier : **`LeconDeMathsImpossibleAPreparer`**, message proposé au parent (décision 186.2) : « Pour une leçon de maths, je sais pour l'instant préparer le tableau de numération. Pour une autre notion, choisis une leçon de maths dans la bibliothèque. » Le texte définitif est un mot d'interface, ajusté aux critères d'acceptance. Le front l'ajoute à la liste des erreurs métier dont il montre le message (aujourd'hui `messageDeLErreur` de `CreerUneLecon.tsx`), sans règle.

## Invariants

Préparation (services purs, tests unitaires) :
1. **Une leçon préparée dont la matière est `maths` ne contient jamais de dictée** (ni aucun exercice d'un générateur de français) : sa forme est `texteSurLaNumeration`, ou la préparation échoue avec `LeconDeMathsImpossibleAPreparer`.
2. Un texte qui parle de numération, sans matière choisie, donne une leçon de **maths** de forme `texteSurLaNumeration`.
3. Chaque étiquette de l'exercice `classer` est rangée dans le groupe du rang de son chiffre ; chaque question `bulles` a pour réponse le chiffre de ce rang, parmi au moins deux choix différents.
4. Les nombres de la leçon ont des chiffres tous différents et pas plus de chiffres que de rangs du niveau ; les groupes sont exactement les rangs du niveau.
5. Même demande et même index des programmes : même forme, mêmes nombres, même leçon (invariant 6 de #39, conservé).
6. Une matière choisie autre que `maths` garde exactement le comportement de #39 (non-régression).

Agrégat `LeconPersonnelle` (invariant 1 de #39, complété) :
7. À sa création, une leçon personnelle de maths n'a aucun exercice `dictee` ni `conjugaison`.

## Événements

Aucun nouvel événement. `LeconPersonnelleCreee` et `LeconPersonnelleSupprimee` (#39) sont inchangés ; une leçon de maths en émet comme les autres.

## Partage avec le front

Tout reste dans `@domain/accompagnement` et fonctionne hors ligne dans l'aperçu : `preparerUneLeconPersonnelle`, `reconnaitreLaForme` (nouvelle signature, matière facultative), le type `FormeDuTexte` (une valeur de plus) et la nouvelle erreur `LeconDeMathsImpossibleAPreparer`, exportée par `index.ts`. React n'ajoute aucune règle : il montre l'aperçu ou le message de l'erreur.

## Données d'enfants (RGPD)

**Aucune donnée nouvelle.** Le texte du parent était déjà conservé (#39.13) ; les nombres qu'on y lit ne sont pas des données de l'enfant et ne sortent pas de la leçon. Rien n'est envoyé à un service externe ni à l'IA. Pas de migration.

## Emplacement

Sous `supabase/functions/_shared/accompagnement/domain/` (aucun nouveau dossier, aucun changement d'`application/` sinon le passage de la matière déjà présente) :

| Fichier | Rôle |
|---|---|
| `forme-du-texte.ts` (+ `_test`) | `texteSurLaNumeration`, `reconnaitreLaForme(texte, matiere?)`, indices de numération |
| `tableau-de-numeration.ts` (+ `_test`) | **nouveau** : `Rang`, rangs du niveau, chiffre d'un rang, écriture d'un nombre, `NombreDuTableau`, nombres de la leçon (texte du parent puis nombres fixes) |
| `generateurs-locaux.ts` (+ `_test`) | `leconDeNumeration` ; `leconSelon` et `lignesDuRepli` gagnent la forme ; pas de repli « Mon texte » en maths. Si le fichier devient trop long, `generateur-de-numeration.ts` à part (choix laissé au refactor). |
| `preparer-une-lecon-personnelle.ts` (+ `_test`) | Passe la matière à `reconnaitreLaForme` ; matière par défaut `maths` pour la numération ; passe le niveau au générateur |
| `choix-de-la-section.ts` (+ `_test`) | Indices et intitulé de la nouvelle forme |
| `valider-la-lecon-personnelle.ts` (+ `_test` de l'agrégat) | Aucune `dictee` ni `conjugaison` en maths |
| `erreurs.ts`, `index.ts` | `LeconDeMathsImpossibleAPreparer`, exportée |

Hors domaine (câblage, sans règle) : `infrastructure/http-accompagnement.ts` (réponse 400 pour la nouvelle erreur), `src/accompagnement/CreerUneLecon.tsx` (montrer son message). `docs/format-lecons.md` : la phrase « Sans accès à l'IA, des générateurs locaux couvrent… » gagne le tableau de numération (le format lui-même ne change pas).

## Décisions recommandées (à valider en bloc)

- **186.1 Périmètre des notions reconnues sans IA : le tableau de numération seulement** (ranger les chiffres dans les rangs, « Quel est le chiffre des… ? »), du CP au CM2, entiers jusqu'à 999 999. **Raison** : c'est le cas réel du parent, la bibliothèque a déjà la leçon modèle (`ma-cm1-tableau-numeration`) et les types `classer` et `bulles` suffisent, sans toucher au format. Doubles et moitiés, tables de multiplication : plus tard (#40 les couvrira mieux ; une story dédiée si le besoin revient avant).
- **186.2 Texte de maths non reconnu : message clair au parent, maintenant**, sans attendre #40. **Raison** : le critère de l'issue (« plutôt qu'un exercice qui n'a pas de sens ») ; #40 dépend de la clé de l'API Claude et peut tarder. Quand #40 sera livrée, ce cas passera à l'IA.
- **186.3 Livrer #186 seule, sans #188.** **Raison** : c'est un bug en production, petit et indépendant ; #188 change l'aperçu et l'enregistrement (choix du parent, revalidation des choix) et dépend de décisions encore ouvertes (#188 Q1 à Q3). #186 prépare #188 : la règle « pas de dictée en maths » (186.10) servira telle quelle.
- **186.4 Indices de numération** : liste fermée de mots du tableau de numération (voir « Reconnaissance de la forme ») ; « dizaine » et « centaine » seuls ne comptent que si la matière est `maths`. **Raison** : éviter qu'un texte de français (« une dizaine d'oiseaux ») devienne une leçon de maths quand le parent n'a pas choisi de matière.
- **186.5 Rangs selon le niveau** : CP 2 rangs, CE1 3, CE2 4, CM1 et CM2 6. **Raison** : les nombres étudiés par niveau dans la bibliothèque (jusqu'à 100, 1 000, 10 000, puis la classe des mille) ; rien hors programme. Les millions du CM2 restent hors périmètre (petit pas).
- **186.6 Nombres de la leçon** : ceux du texte du parent qui conviennent (chiffres tous différents, pas trop longs pour le niveau), 2 au plus, complétés par des nombres fixes du niveau. **Raison** : l'exercice est « en rapport avec ma leçon » quand le parent a écrit des nombres, et toujours possible sinon ; sans hasard, l'aperçu et le serveur donnent la même leçon.
- **186.7 Exercices** : un `classer` « Chaque chiffre dans sa maison » et un `bulles` « Le chiffre des… » (6 questions au plus), une étape de leçon fixe. **Raison** : ce sont les deux pistes de l'issue, déjà jouées par Apprentissage.
- **186.8 La matière décide** : matière `maths` → seule la numération ; matière absente → la numération est essayée en premier et donne `maths` ; autre matière choisie → comportement de #39 inchangé. **Raison** : respecter le choix du parent dans les deux sens, et corriger le cas où il n'a pas choisi.
- **186.9 Pas de repli « Mon texte » (`memoriser`) dans une leçon de maths.** **Raison** : apprendre par cœur une liste de notions n'est pas un exercice de maths ; le générateur de numération ne peut de toute façon pas rester sans exercice.
- **186.10 Validation : aucune `dictee` ni `conjugaison` dans une leçon personnelle de maths**, à la création. **Raison** : le serveur protège la règle même si un générateur, l'IA (#40) ou le choix du parent (#188) se trompe.
- **186.11 Leçons personnelles déjà enregistrées** (une leçon de maths faite de dictée) : on n'y touche pas ; le parent peut la supprimer et la refaire. **Raison** : la leçon reste lisible et jouable (`lireLecon` ne change pas) ; une reprise des données ne vaut pas le coût pour quelques leçons de la beta.
- **186.12 Termes** : « Texte sur la numération », « Tableau de numération », « Classe des unités », « Classe des mille », « Nombre du tableau » ajoutés au glossaire `(à valider)` ; **Rang** réutilisé et étendu ; « classe » seul reste réservé au niveau. **Raison** : la bibliothèque emploie déjà ces mots ; aucun synonyme d'un terme existant.

## Questions ouvertes

Aucune question ne touche la règle absolue des contenus pour les enfants (textes fixes et chiffres), les données d'enfants (aucune donnée nouvelle), ni la sécurité. Rien ne doit aller au PO hors la validation en bloc des recommandations 186.1 à 186.12.

Point d'attention pour le PO, sans question à trancher : le message de 186.2 dit au parent que la notion n'est pas encore reconnue. Ce n'est pas une promesse de date ; si le PO préfère ne pas citer le tableau de numération dans le message, la règle ne change pas, seul le texte change.
