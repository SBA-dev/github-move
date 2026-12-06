# Critères d'acceptance : issue #186, une leçon personnelle de maths ne devient jamais une dictée

Scénarios : `features/186-lecon-de-maths-jamais-une-dictee.feature` (tags `@issue-186 @wip`).
Modèle du domaine : `docs/stories/186/domain-model.md` (contexte **Accompagnement**, générateurs locaux de #39 ; aucun changement du format des leçons, ni de la base, ni des droits).
Story d'origine : #39 (`features/39-lecons-personnelles.feature`, `docs/stories/39/acceptance.md`), dont les décisions 39.1 à 39.21 ne sont pas re-questionnées et dont les scénarios restent la non-régression.

> Cadrage moins sollicitant (demande du PO du 2026-12-03, décision 0045 en PR #204) : les recommandations du modèle et les choix de l'agent sont retenus et notés dans « Décisions de l'agent (révisables par le PO) ». Aucun scénario `@a-valider`.

## Objectif

En tant que **parent**, quand je crée une **leçon personnelle** de **mathématiques**, je veux des exercices de maths en rapport avec ma leçon, et jamais une dictée de lettres, afin que mon enfant révise vraiment la notion vue en classe.

Retour d'un parent sur l'application publiée (2026-11-09) : un texte de CM1, Mathématiques, « Chiffres et nombres, Classe des mille, Centaines de mille… » devenait une **liste de mots**, donc une dictée. Désormais, la **matière** choisie entre en jeu dans la **forme du texte** : en maths, seul le **texte sur la numération** est reconnu ; il donne un exercice « Ranger dans les maisons » (chaque chiffre dans la maison de son **rang**) et un exercice « Bulles-réponses » (« Quel est le chiffre des… ? »).

## Example mapping

| Règle | Exemples |
|---|---|
| 1. Une leçon personnelle de maths ne contient jamais de dictée | CM1, Mathématiques, « Chiffres et nombres, Classe des mille, Centaines de mille, Dizaines de mille, Unités de mille » → « Numération : Chiffres et nombres, Classe des mille, Centaines de mille… », « CM1 · Mathématiques · préparée sans IA », section de maths du CM1, « Chaque chiffre dans sa maison » et « Le chiffre des… » · Mathématiques, « chaton, maison, poisson, garçon » → message de refus, pas de dictée |
| 2. Un texte sur la numération fait ranger chaque chiffre dans la maison de son rang et demander « le chiffre des… », avec les rangs de la classe choisie | sans nombre dans le texte : CP 2 maisons et 4 étiquettes, CE1 3 et 6, CE2 4 et 8, CM1 6 et 12 · « …, 472, 358 » en CE1 : « le 4 de 472 » reste dans « centaines » · « Dans 472, quel est le chiffre des dizaines ? » propose « 4 », « 7 » et « 2 » |
| 3. Un texte de maths que les générateurs locaux ne savent pas traiter est refusé avec un message clair au parent | « les doubles et les moitiés » → message · trois phrases sur les tables de 2 et de 5 → message · rien à enregistrer |
| 4. Hors maths, le choix du parent est respecté et la forme du texte décide comme dans #39 ; sans matière choisie, un texte sur la numération donne une leçon de maths | sans matière, texte de la classe des mille en CM1 → « CM1 · Mathématiques » · « Une dizaine d'oiseaux… » sans matière → « CE1 · Français », texte à trous et « Dans l'ordre » · Français choisi + texte de la classe des mille → « Dictée : Chiffres et nombres, Classe des mille, Centaines de mille… » (comportement de #39) |
| 5. Le serveur refait la même leçon que l'aperçu et ne crée jamais une leçon de maths avec une dictée | enregistrée → « Mes leçons » : même titre, « CE1 · Mathématiques · Ranger dans les maisons, Bulles-réponses » · appel direct du serveur, Mathématiques, liste de mots → refus avec le même message, « Mes leçons » vide · réseau coupé → l'aperçu de numération se prépare quand même |

## Règles

| # | Règle | Scénarios | Décisions |
|---|---|---|---|
| 1 | Une leçon personnelle de maths ne contient jamais de dictée | Le texte de maths sur la classe des mille donne un tableau de numération, pas une dictée · En maths, une liste de mots ne devient pas une dictée | 186.1, 186.2, 186.7, 186.9, 186.13, 186.15 |
| 2 | Un texte sur la numération fait ranger chaque chiffre dans la maison de son rang et demander « le chiffre des… », avec les rangs de la classe choisie | En <classe>, l'exercice « Chaque chiffre dans sa maison » a une maison par rang de la classe (4 cas : CP, CE1, CE2, CM1) · Chaque chiffre d'un nombre écrit par le parent se range dans la maison de son rang · « Le chiffre des… » propose le chiffre du rang demandé et deux autres chiffres du même nombre | 186.5, 186.6, 186.7, 186.14, 186.18 |
| 3 | Un texte de maths que les générateurs locaux ne savent pas traiter est refusé avec un message clair au parent | Un texte de maths sur une autre notion que le tableau de numération est refusé (2 cas) | 186.1, 186.2, 186.13 |
| 4 | Hors maths, le choix du parent est respecté et la forme du texte décide comme dans #39 ; sans matière choisie, un texte sur la numération donne une leçon de maths | Sans matière choisie, un texte sur la numération donne une leçon de maths · Un texte de français qui parle d'une dizaine d'oiseaux reste une leçon de français · Avec la matière Français choisie, le texte sur la classe des mille garde le comportement de #39 | 186.4, 186.8 |
| 5 | Le serveur refait la même leçon que l'aperçu et ne crée jamais une leçon de maths avec une dictée | La leçon de numération enregistrée est celle de l'aperçu · Le serveur refuse de créer une leçon de maths à partir d'une liste de mots · Sans réseau, l'aperçu d'une leçon de numération se prépare quand même | 186.10, 186.17 |

Total : **5 règles, 12 scénarios (16 cas)**, aucun `@a-valider`, aucun `@acces` nouveau (décision 186.16), aucun `@hors-beta`, `@envoi-email` ni `@depend-de-…`.

Pistes de critères de l'issue :
- « Une leçon dont la matière est Mathématiques ne donne jamais de dictée » : règle 1, et règle 5 côté serveur ;
- « Un texte qui parle du tableau de numération donne un exercice qui fait ranger les chiffres… et des questions « Quel est le chiffre des… ? » » : règles 1 et 2 ;
- « Un texte de maths non reconnu donne un message clair au parent » : règles 1 et 3 ;
- « Le choix est fait par le domaine, le même dans le navigateur et dans l'Edge Function » : règle 5 (même leçon dans « Mes leçons » que dans l'aperçu, même refus côté serveur, aperçu sans réseau).

### Laissé aux tests unitaires du domaine (pas d'E2E)

Liste exacte des indices de numération et leur normalisation (accents, majuscules, singulier et pluriel, « de milliers ») ; « dizaine » et « centaine » seuls comptés seulement en maths (186.4) ; test de la numération **avant** le texte sur un métier et les listes quand aucune matière n'est choisie ; nombres du texte du parent écartés (chiffres répétés comme 455, plus de chiffres que de rangs du niveau, un seul chiffre) et complétés par les nombres fixes du niveau (186.6) ; 2 nombres au plus ; écriture avec une espace entre la classe des mille et la classe des unités (« 346 582 ») ; 6 questions au plus et leur ordre ; étape de leçon et décomposition du premier nombre ; titre à 3 éléments ou moins (sans « … ») ; pas de repli « Mon texte » en maths (186.9) ; CM2 identique au CM1 ; section retenue « Les nombres entiers » et sa citation mot pour mot ; déterminisme (même demande, même leçon) ; **règle de validation 186.10** (aucune `dictee` ni `conjugaison` dans une leçon personnelle de maths, `LeconPersonnelleInvalide`) sur l'agrégat ; réponse 400 de l'adaptateur HTTP pour `LeconDeMathsImpossibleAPreparer` ; message montré par le front.

### Lecture des étapes

- Les étapes de #39 sont reprises telles quelles : « Paul prépare une leçon pour Léa [en classe <classe>] [en matière « <matière> »] à partir du texte « … » », « l'aperçu de la leçon a pour titre / indique / propose, et seulement eux, les exercices », « Paul est informé « … » », « aucune leçon préparée n'est proposée à l'enregistrement », « Paul enregistre la leçon préparée », « « Mes leçons » montre, et seulement elles », « « Mes leçons » de Paul ne montre aucune leçon ».
- Les étapes de séance sont reprises de #17 et #18 : « Léa commence l'exercice « … » de la leçon « … » », « Léa joue l'exercice « … » de la leçon « … » », « Léa voit les maisons …, et N étiquettes à poser », « Léa pose l'étiquette « … » dans la maison « … » », « l'étiquette « … » reste dans la maison « … » », « la question « … » s'affiche ».
- Étapes nouvelles ou étendues (à écrire par l'`e2e-tester`) :
  - « Paul a créé pour Léa une leçon personnelle [en classe <classe>] [en matière « <matière> »] à partir du texte « … » » et « Paul a préparé une leçon pour Léa [en matière « <matière> »] à partir du texte « … » » : variantes des étapes de #39 avec classe et matière. Léa (CE1) joue une leçon personnelle d'une autre classe : elle est montrée dans « Pour toi » quel que soit le niveau (#39).
  - « l'aperçu de la leçon montre une section du programme de mathématiques qui couvre le CM1 » : comme l'étape de français du CE1 de #39, pour une autre matière et une autre classe.
  - « Léa voit les choix « 4 », « 7 » et « 2 » » : les trois choix de la question, dans n'importe quel ordre (Apprentissage les mélange).
  - « Paul tente de créer pour Léa, sans aperçu, une leçon personnelle en matière « Mathématiques » à partir du texte « … » » : appel direct de l'Edge Function `creer-une-lecon-personnelle` avec le JWT de Paul, comme l'étape « Claire tente de créer… » de #39, avec la matière `maths`.
  - « la création est refusée avec le message « … » » : la réponse du serveur est un refus et porte ce message.
- Les leçons personnelles demandent un vrai profil enfant (`features/steps/profil-reel.ts`, décision 0021).

## Hors périmètre

- Proposer 2 ou 3 exercices au parent (#188, décision 186.3).
- Vérification du texte du parent (#103) et préparation avec l'IA (#40) : un texte de maths non reconnu reçoit un message, il n'est pas envoyé à l'IA.
- Autres notions de maths sans IA : doubles et moitiés, tables de multiplication, calculs (186.1). Nombres de plus de six chiffres (millions du CM2) et nombres décimaux.
- Reprise des leçons personnelles de maths déjà enregistrées sous forme de dictée (186.11).
- Tout ce qui ne change pas depuis #39 : enregistrement, « Mes leçons », suppression, « Pour toi », droits d'accès, petit écran, lecteur d'écran.

## Questions ouvertes

Aucune. Rien ne touche la règle absolue des contenus pour les enfants (textes fixes et chiffres ; le titre reprend le texte du parent comme dans #39, sujet de #103), les données d'enfants (aucune donnée nouvelle, rien d'envoyé à l'IA), ni la sécurité (aucune table, policy ni fonction nouvelle).

## Décisions de l'agent (révisables par le PO)

Recommandations du modèle du domaine (`docs/stories/186/domain-model.md`), retenues telles quelles :

| Décision | Contenu retenu | Scénarios concernés |
|---|---|---|
| 186.1 Notions reconnues sans IA | Le tableau de numération seulement, du CP au CM2, entiers jusqu'à 999 999 | Le texte de maths sur la classe des mille… · Un texte de maths sur une autre notion… |
| 186.2 Texte de maths non reconnu | Message clair au parent maintenant, sans attendre #40 (texte du message : 186.13) | En maths, une liste de mots… · Un texte de maths sur une autre notion… · Le serveur refuse… |
| 186.3 Livraison | #186 seule, sans #188 | Aucun |
| 186.4 Indices de numération | Liste fermée ; « dizaine » et « centaine » seuls ne comptent qu'en maths | Un texte de français qui parle d'une dizaine d'oiseaux… |
| 186.5 Rangs selon le niveau | CP 2, CE1 3, CE2 4, CM1 et CM2 6 | En <classe>, l'exercice « Chaque chiffre dans sa maison »… |
| 186.6 Nombres de la leçon | Ceux du texte du parent qui conviennent (2 au plus), complétés par des nombres fixes du niveau, sans hasard | Chaque chiffre d'un nombre écrit par le parent… · « Le chiffre des… » propose… |
| 186.7 Exercices | Un `classer` « Chaque chiffre dans sa maison », un `bulles` « Le chiffre des… » (6 questions au plus), une étape de leçon fixe | Le texte de maths sur la classe des mille… · règle 2 |
| 186.8 La matière décide | Maths → seule la numération ; sans matière → numération essayée en premier, leçon de maths ; autre matière → #39 inchangé | règle 4 |
| 186.9 Pas de « Mon texte » en maths | Jamais de repli `memoriser` dans une leçon de maths | En maths, une liste de mots… (tests unitaires) |
| 186.10 Validation serveur | Aucune `dictee` ni `conjugaison` dans une leçon personnelle de maths, à la création | règle 5 (voir 186.17) |
| 186.11 Leçons déjà enregistrées | Inchangées ; le parent peut les supprimer et les refaire | Aucun |
| 186.12 Termes | « Texte sur la numération », « Tableau de numération », « Classe des unités », « Classe des mille », « Nombre du tableau » ajoutés au glossaire ; « Rang » étendu ; « classe » seul reste le niveau | Vocabulaire des scénarios |

Décisions ajoutées au cadrage des critères :

| Décision | Contenu retenu | Raison | Scénarios concernés |
|---|---|---|---|
| 186.13 Texte du message de refus | « Pour l'instant, une leçon de maths se prépare seulement à partir d'un texte sur le tableau de numération. Pour une autre notion, ton enfant trouve les leçons de maths dans « Toutes les leçons ». » | Le message proposé par le modèle (« choisis une leçon de maths dans la bibliothèque ») renvoie le parent vers une action qu'il n'a pas : le devoir « leçon à faire » (#36) n'est pas livré, alors que l'enfant trouve déjà les leçons de la bibliothèque dans « Toutes les leçons ». Tutoiement et ton impersonnel des messages de #39. « Pour l'instant » ne promet aucune date. | En maths, une liste de mots… · Un texte de maths sur une autre notion… · Le serveur refuse… |
| 186.14 Nombres fixes du niveau | Deux nombres fixes par niveau, chacun avec autant de chiffres que de rangs du niveau (donc 2 × rangs étiquettes quand le texte n'a pas de nombre) : 346 582 et 905 174 en CM1 et CM2 ; ceux du CP, du CE1 et du CE2 choisis au TDD | Les maisons d'un niveau sont toutes utilisées ; le nombre d'étiquettes devient observable et stable | En <classe>, l'exercice « Chaque chiffre dans sa maison »… |
| 186.15 Libellés | Titre « Numération : » suivi des 3 premiers éléments du texte (« … » au-delà, comme #39.15) ; intitulés « Chaque chiffre dans sa maison » et « Le chiffre des… » ; étiquettes « le 4 de 472 » ; questions « Dans 472, quel est le chiffre des dizaines ? » ; noms des maisons « centaines de mille » … « unités » | Reprise du modèle et de la leçon `ma-cm1-tableau-numeration` | règles 1, 2 et 5 |
| 186.16 Pas de scénario `@acces` nouveau | Les droits d'une leçon personnelle de maths sont ceux de #39 (règle 5 de #39, six scénarios `@acces`), qui restent dans la non-régression | Aucune table, policy, colonne ni Edge Function nouvelle : une leçon de maths est une leçon personnelle comme les autres | Aucun |
| 186.17 Preuve E2E de la règle 186.10 | L'Edge Function ne reçoit que le texte, la classe et la matière, et refait la préparation : le seul chemin observable est « le serveur refuse une leçon de maths qu'il ne sait pas préparer » et « la leçon enregistrée est celle de l'aperçu ». La règle de validation elle-même (exercices `dictee` ou `conjugaison` refusés en maths) est prouvée par les tests unitaires de l'agrégat | Pas d'étape qui fabrique une leçon interdite côté serveur : aucun point d'entrée n'accepte des exercices | règle 5 |
| 186.18 Ordre non fixé dans les scénarios | Les scénarios ne fixent ni l'ordre des questions de « Le chiffre des… », ni l'ordre des choix, ni l'ordre des étiquettes | Apprentissage mélange déjà les choix ; l'ordre des questions est un détail du générateur (tests unitaires) | « Le chiffre des… » propose… |
| 186.19 Classe différente de celle de l'enfant | Les exemples de CP, CE2 et CM1 sont joués par Léa (CE1) en choisissant la classe à la préparation | #39 montre une leçon personnelle dans « Pour toi » quel que soit le niveau ; évite de créer un profil par classe | En <classe>, l'exercice « Chaque chiffre dans sa maison »… · Le texte de maths sur la classe des mille… |
