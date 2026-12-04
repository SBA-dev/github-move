# Critères d'acceptance : issue #188, le parent choisit parmi 2 ou 3 exercices possibles

Scénarios : `features/188-choisir-les-exercices-de-la-lecon-personnelle.feature` (tags `@issue-188 @wip`).
Modèle du domaine : `docs/stories/188/domain-model.md` (contexte **Accompagnement** ; aucun changement du format des leçons, de la base ni des droits).
Stories d'origine : #39 (`features/39-lecons-personnelles.feature`, décisions 39.1 à 39.21) et #186 (`features/186-lecon-de-maths-jamais-une-dictee.feature`, décisions 186.1 à 186.23), non re-questionnées ; leurs scénarios restent la non-régression (une seule étape reformulée, décision 188.21).

> Cadrage moins sollicitant (demande du PO du 2026-12-03, décision 0045) : les recommandations du modèle et les choix de l'agent sont retenus et notés dans « Décisions de l'agent (révisables par le PO) ». Aucun scénario `@a-valider`.

## Objectif

En tant que **parent**, quand j'écris une leçon ou un exercice vu en classe, je veux que l'application me montre **2 ou 3 exercices possibles** en rapport avec mon texte, et choisir ceux que mon enfant fera, afin de ne pas tomber sur un seul exercice qui n'a pas de sens.

Après « Préparer », l'aperçu de la **leçon préparée** montre les **exercices possibles** (libellé du type, titre, **exemple de question**). Les **exercices principaux** (ceux d'avant #188) sont cochés d'avance, les **exercices complémentaires** non. Le parent garde ou retire chaque exercice possible ; seuls les **exercices choisis** sont enregistrés dans la **leçon personnelle** et joués par l'enfant. Le serveur refait la préparation et ne croit pas le front.

## Example mapping

| Règle | Exemples |
|---|---|
| 1. L'aperçu montre chaque exercice possible avec son type, son titre et un exemple de question ; principaux cochés, complémentaires non | « chanter, finir, prendre, manger » → « Chaque verbe dans sa maison » (« chanter → 1er groupe », coché), « Le verbe chanter » (« je chante », coché), « Mon texte » (« chanter », non coché) · « chaton, maison, poisson, garçon » → « J'écris les mots » (« chaton », coché), « Mon texte » (« chaton », non coché) · texte sur les abeilles → « Les mots envolés » et « Dans l'ordre » cochés, « Mon texte » non coché |
| 2. Seuls les exercices choisis sont enregistrés, dans l'ordre des exercices possibles, et joués par l'enfant | garde le seul classement → « Ranger dans les maisons » · garde « Mon texte » puis « Le verbe chanter » → « Conjugaison, Apprendre par cœur » (ordre des exercices possibles) · garde les trois → trois types · Léa ne voit sur la page de la leçon que « Chaque verbe dans sa maison » et « Mon texte » |
| 3. Le parent garde au moins un exercice | retire la dictée (seule cochée) → « Garde au moins un exercice. », pas d'enregistrement · garde ensuite « Mon texte » → enregistrement de nouveau possible |
| 4. En maths, jamais de dictée ni « Mon texte » parmi les exercices possibles | CM1, Mathématiques, texte de la classe des mille → seulement « Chaque chiffre dans sa maison » et « Le chiffre des… », cochés |
| 5. Le serveur refait la préparation : exercices choisis parmi les exercices possibles, sinon refus ; sans exercices choisis, exercices principaux | 3e exercice d'une liste de mots qui n'en a que 2 · « Conjugaison » au 1er rang d'une liste de mots · même exercice deux fois · « Dictée » au 1er rang d'un texte de maths → « Les exercices proposés ont changé : prépare de nouveau la leçon. », rien d'enregistré · sans exercices choisis, liste de verbes → « Ranger dans les maisons, Conjugaison » |
| 6. Sans réseau, petit écran, doigt, clavier, lecteur d'écran | réseau coupé → les 3 exercices possibles et leurs cases · 360 px → pas de défilement horizontal, cases de 44 px · clavier → « Le verbe chanter » décoché, le classement reste coché · lecteur d'écran → « Mon texte, Apprendre par cœur, exemple : chanter », non cochée |

## Règles

| # | Règle | Scénarios | Décisions |
|---|---|---|---|
| 1 | L'aperçu montre chaque exercice possible avec son type, son titre et un exemple de question ; les exercices principaux sont cochés d'avance, les exercices complémentaires non | Une liste de verbes montre le classement et la conjugaison, cochés, et « Mon texte », non coché · Une liste de mots montre la dictée, cochée, et « Mon texte », non coché · Un texte documentaire montre le texte à trous et l'ordre, cochés, et « Mon texte », non coché | 188.2, 188.4, 188.5, 188.6, 188.7, 188.17 |
| 2 | Seuls les exercices choisis par le parent sont enregistrés, dans l'ordre des exercices possibles, et joués par l'enfant | Paul garde <exercices gardés> : la leçon enregistrée a ces exercices, et seulement eux (3 cas) · Léa ne trouve dans sa leçon personnelle que les exercices choisis par Paul | 188.3, 188.8, 188.9, 188.14 |
| 3 | Le parent garde au moins un exercice | Sans aucun exercice gardé, la leçon préparée ne s'enregistre pas et Paul sait pourquoi · Dès que Paul garde de nouveau un exercice, la leçon préparée peut être enregistrée | 188.18 |
| 4 | Une leçon personnelle de maths n'a jamais de dictée ni « Mon texte » parmi ses exercices possibles | Le texte de maths sur la classe des mille montre seulement les deux exercices de numération, cochés | 188.13 |
| 5 | Le serveur refait la préparation : il n'enregistre que des exercices choisis parmi les exercices possibles, et sans exercices choisis il enregistre les exercices principaux | Le serveur refuse des exercices choisis qui ne sont pas parmi les exercices possibles (4 cas) · Sans exercices choisis envoyés, le serveur enregistre les exercices principaux | 188.9, 188.10, 188.11, 188.13 |
| 6 | Les exercices possibles s'affichent sans réseau, tiennent sur un petit écran et se gardent ou se retirent au doigt, au clavier et au lecteur d'écran | Sans réseau, l'aperçu montre quand même les exercices possibles · Sur un écran de 360 px, chaque case d'un exercice possible est assez grande pour un doigt · Au clavier, Paul retire un exercice possible · Un lecteur d'écran annonce le titre, le type, l'exemple de question et l'état de chaque exercice possible | 188.15, 188.19, 188.20 |

Total : **6 règles, 14 scénarios (19 cas)**, aucun `@a-valider`, aucun `@acces` nouveau (décision 188.22), aucun `@hors-beta`, `@envoi-email` ni `@depend-de-…`.

Pistes de critères de l'issue :
- « l'aperçu montre 2 ou 3 exercices proposés, chacun avec son type et un exemple de question » : règle 1 ;
- « le parent coche ceux qu'il garde (au moins un) ; seuls ceux-là sont enregistrés et joués » : règles 2 et 3 ;
- « pas de dictée pour une leçon de maths » : règles 4 et 5 ;
- « sans IA, les propositions viennent des générateurs locaux ; avec l'IA (#40)… » : règle 1 (générateurs locaux) ; l'IA est hors périmètre (188.1) ;
- « le serveur revalide les exercices choisis : il ne croit pas le front » : règle 5.

### Laissé aux tests unitaires du domaine (pas d'E2E)

Exercices complémentaires de chaque forme (tableau de 188.5), dont la poésie (trous et ordre sur les vers) et le texte sur un métier ; conditions d'un exercice complémentaire (2 lignes pour « Mon texte », 2 trous, 3 phrases pour l'ordre, type absent des principaux) ; repli : quand aucun exercice principal n'est possible, le premier complémentaire devient principal ; un seul exercice possible (liste trop courte), coché ; 3 exercices possibles au plus, de types tous différents ; texte exact de l'exemple de question pour les 7 types (188.17), dont `trous`, `ordre` et `bulles` ; chaque exercice possible valide seul ; déterminisme (même demande, mêmes exercices possibles, mêmes exemples) ; `retenirLesExercicesChoisis` (ordre, titre, étapes, section et citation inchangés, 188.8) ; `AucunExerciceChoisi` côté domaine et cas d'usage ; validation de l'agrégat (1 à 3 exercices, invariant 9) ; lecture de `exercicesChoisis` par l'adaptateur HTTP (tableau de 1 à 3 paires, rang entier de 0 à 2, type connu → sinon `EntreeInvalide`, 400) ; réponses 400 des deux erreurs ; leçons personnelles déjà enregistrées (1 ou 2 exercices) relues et jouées sans changement (188.12, `reconstituer`).

### Lecture des étapes

- Étapes de #39 et #186 reprises telles quelles : « Paul prépare une leçon pour Léa [en classe <classe>] [en matière « <matière> »] à partir du texte « … » / de ce texte : », « Paul a préparé une leçon pour Léa à partir du texte « … » », « Paul enregistre la leçon préparée », « « Mes leçons » montre, et seulement elles : », « « Mes leçons » de Paul ne montre aucune leçon », « Paul est connecté sur la tablette », « la création est refusée avec le message « … » », « Paul lit « … » », « le réseau est coupé », « l'écran de l'appareil mesure 360 px de large », « la page tient dans la largeur de l'écran », « Léa ouvre la page de la leçon « … » ».
- **Étape de #39 et #186 reformulée** (188.21) : « l'aperçu de la leçon propose, et seulement eux, les exercices : » devient « l'aperçu de la leçon **coche d'avance**, et seulement eux, les exercices : », et « propose un seul exercice, « … » » devient « coche d'avance un seul exercice, « … » ». Elle lit seulement les exercices possibles **cochés** (libellé du type, titre), dans l'ordre ; les exercices non cochés sont ignorés.
- Étapes nouvelles (à écrire par l'`e2e-tester`) :
  - « l'aperçu de la leçon montre, et seulement eux, les exercices possibles : » : autant de lignes que d'exercices possibles, dans l'ordre ; colonnes `exercice` (libellé du type), `titre`, `coché` (`oui`/`non`, état de la case quand l'aperçu s'affiche) ; colonne `exemple de question` **facultative** (quand elle est là, le texte de l'exemple de question est exactement celui-là).
  - « Paul garde seulement les exercices possibles « A » [, « B »] [et « C »] » (Étant donné) : coche ces exercices possibles et décoche les autres, désignés par leur titre ; l'ordre de l'énumération ne compte pas.
  - « Paul retire l'exercice possible « … » » / « Paul a retiré l'exercice possible « … » » / « Paul garde l'exercice possible « … » » : décoche ou coche la case de cet exercice possible (au doigt ou à la souris).
  - « Paul retire au clavier l'exercice possible « … » » : la case est atteinte par la touche Tab et décochée par la barre d'espace, sans souris.
  - « l'exercice possible « … » n'est plus coché » / « est toujours coché » : état de la case.
  - « la leçon préparée ne peut pas être enregistrée » / « peut être enregistrée » : le bouton « Enregistrer pour <prénom> » est présent et inactif / actif.
  - « Paul ne lit plus « … » » : le texte n'est plus visible.
  - « Paul a créé pour Léa une leçon personnelle à partir du texte « … » en gardant seulement les exercices possibles « A » et « B » » : appel direct de l'Edge Function `creer-une-lecon-personnelle` avec le JWT de Paul et les exercices choisis `(rang, type)` de ces titres (rangs lus dans la préparation du domaine), comme l'étape « Paul a créé pour Léa une leçon personnelle… » de #39 ; Léa est choisie avec son vrai profil.
  - « la page de la leçon propose, et seulement eux, les exercices « A » et « B » » : sous « Ou choisis un seul jeu : », exactement ces exercices.
  - « Paul tente de créer pour Léa, sans aperçu, une leçon personnelle en matière « … » à partir du texte « … » avec les exercices choisis : <…> » : variante de l'étape de #186 qui envoie aussi `exercicesChoisis`. Lecture des cellules : « le Ne exercice possible, « <libellé du type> » » = la paire (rang N − 1, type de ce libellé) ; « …, deux fois » = la même paire envoyée deux fois. Ces demandes passent la validation de forme du handler (rang de 0 à 2, type connu) et sont refusées par le domaine.
  - « Paul crée pour Léa, sans aperçu et sans exercices choisis, une leçon personnelle à partir du texte « … » » : appel direct sans le champ `exercicesChoisis` (comme une application installée d'avant #188) ; la création réussit.
  - « la case de chaque exercice possible mesure au moins 44 px de haut » : la zone touchable de chaque case (case et son libellé) mesure au moins 44 px de haut.
  - « les lecteurs d'écran annoncent la case « … », cochée / non cochée » : nom accessible exact de la case à cocher (rôle `checkbox`) et son état.
- Les leçons personnelles demandent un vrai profil enfant (`features/steps/profil-reel.ts`, décision 0021).

## Hors périmètre

- Exercices proposés par l'IA (#40) ; vérification du texte du parent (#103).
- Modifier un exercice possible (corriger une réponse, retirer une question) : le parent choisit seulement (188.3).
- Plusieurs formes du texte candidates pour un même texte (188.2) ; nouvelles formes ou nouvelles notions de maths.
- Création d'une leçon personnelle hors ligne (#44) : sans réseau, seul l'aperçu fonctionne (inchangé, #39.18).
- Reprise des leçons personnelles déjà enregistrées (188.12).
- Tout ce qui ne change pas depuis #39 et #186 : refus d'un texte, « Mes leçons », suppression, « Pour toi », droits d'accès.

## Questions ouvertes

Aucune. Rien ne touche la règle absolue des contenus pour les enfants (les exercices complémentaires sont faits du texte du parent avec les fabriques existantes ; l'exemple de question n'est montré qu'au parent ; la vérification du texte du parent reste #103), les données d'enfants (aucune donnée nouvelle, rien d'envoyé à l'IA, exercices non choisis non gardés), ni la sécurité (le serveur refait la préparation et ne reçoit aucun contenu d'exercice ; droits inchangés).

Point d'attention (promesse de l'issue, sans question à trancher) : « 2 ou 3 exercices » n'est pas toujours tenu. Un texte qui ne permet qu'un exercice (liste trop courte, texte de deux phrases) n'en montre qu'un, déjà coché ; la leçon de numération en montre toujours 2. On ne fabrique pas un exercice sans intérêt pour atteindre le compte.

## Décisions de l'agent (révisables par le PO)

Recommandations du modèle du domaine (`docs/stories/188/domain-model.md`), retenues telles quelles :

| Décision | Contenu retenu | Scénarios concernés |
|---|---|---|
| 188.1 Sans attendre l'IA | Générateurs locaux seulement ; #40 ajoutera des exercices possibles et décidera de leur revalidation | tous |
| 188.2 Une seule forme du texte | Les exercices possibles viennent de la forme reconnue, pas de plusieurs formes candidates | règle 1 |
| 188.3 Choisir, pas modifier | Le parent garde ou retire un exercice possible ; il ne le modifie pas | règle 2 |
| 188.4 Au plus 3 exercices | 1 à 3 exercices possibles ; une leçon personnelle créée a 1 à 3 exercices | règle 1 (tests unitaires pour la borne) |
| 188.5 Exercices complémentaires par forme | « Mon texte » pour les listes et le texte documentaire, trous et ordre sur les vers d'une poésie, rien en numération | Une liste de verbes… · Une liste de mots… · Un texte documentaire… · Le texte de maths sur la classe des mille… |
| 188.6 Principaux cochés d'avance | Les exercices principaux sont cochés, les complémentaires non ; sans rien toucher, la leçon de #39 et #186 | règle 1, Sans exercices choisis envoyés… |
| 188.7 Ce que montre un exercice possible | Libellé du type, titre et exemple de question, calculé par le domaine | règle 1, lecteur d'écran |
| 188.8 Leçon inchangée hors exercices | Titre, étapes de leçon, section retenue et citation ne dépendent pas des exercices choisis | Paul garde <exercices gardés>… (même titre dans « Mes leçons ») |
| 188.9 Le serveur reçoit (rang, type) | Le front n'envoie aucun contenu d'exercice ; le serveur refait la préparation | règles 2 et 5 |
| 188.10 Choix qui ne correspond plus | Rang inconnu, en double ou d'un autre type → refus « Les exercices proposés ont changé : prépare de nouveau la leçon. », rien d'enregistré | Le serveur refuse des exercices choisis… (4 cas) |
| 188.11 Sans exercices choisis | Le serveur enregistre les exercices principaux (application installée plus ancienne) | Sans exercices choisis envoyés… |
| 188.12 Leçons déjà enregistrées | Aucun changement ni reprise ; pas observable en E2E (une leçon d'avant #188 est identique à une leçon créée sans exercices choisis) : tests unitaires de `reconstituer` | aucun scénario |
| 188.13 Jamais contre la matière | En maths, ni dictée, ni conjugaison, ni « Mon texte » parmi les exercices possibles ; revérifié par l'agrégat | Le texte de maths sur la classe des mille… · cas « dictée en maths » |
| 188.14 Exercices non choisis non gardés | Ni enregistrés, ni dans l'événement | Léa ne trouve dans sa leçon personnelle que… |
| 188.15 Aperçu hors ligne | Préparation, exemples et vérification des exercices choisis dans le navigateur ; seul l'enregistrement demande le réseau | Sans réseau, l'aperçu montre quand même… |
| 188.16 Termes | Exercice possible, exercices choisis, exercice principal, exercice complémentaire, exemple de question ; « proposition » et « choix » interdits pour ces notions | tous |

Décisions ajoutées par l'agent (cadrage des critères) :

| Décision | Contenu retenu | Raison | Scénarios concernés |
|---|---|---|---|
| 188.17 Texte des exemples de question | `dictee` : le premier mot dicté (« chaton ») ; `classer` : la première étiquette, une flèche et sa maison (« chanter → 1er groupe ») ; `conjugaison` : la première personne et sa forme (« je chante ») ; `memoriser` : la première ligne (« chanter ») ; `trous` : la première phrase avec un trou, « … » à la place du mot ; `ordre` : « N phrases à remettre dans l'ordre » ; `bulles` : la première question. Sans guillemets autour | Forme indicative du modèle, fixée pour que les scénarios et les tests unitaires disent la même chose | règle 1, lecteur d'écran |
| 188.18 Aucun exercice gardé | L'aperçu reste affiché ; le message « Garde au moins un exercice. » (celui de `AucunExerciceChoisi`) apparaît sous les exercices possibles et le bouton « Enregistrer pour <prénom> » devient inactif ; il redevient actif et le message disparaît dès qu'un exercice est gardé | Le parent comprend pourquoi il ne peut pas enregistrer, sans erreur punitive ; un bouton inactif seul ne dit pas pourquoi | règle 3 |
| 188.19 Cases à cocher accessibles | Une vraie case à cocher par exercice possible, dont toute la ligne (case, titre, type, exemple) est la zone touchable, d'au moins 44 px de haut ; au clavier, Tab atteint chaque case et la barre d'espace la coche ou la décoche ; tient à 360 px | Règles d'accessibilité de CLAUDE.md ; demande de l'orchestrateur | règle 6 |
| 188.20 Libellés d'interface | Au-dessus des cases : « Exercices proposés » et « Coche les exercices que <prénom> fera. » ; nom accessible de chaque case : « <titre>, <libellé du type>, exemple : <exemple de question> » | « Exercices proposés » est un mot d'interface admis par le modèle (le domaine dit « exercice possible ») ; le nom accessible reprend ce que voit le parent | lecteur d'écran |
| 188.21 Étape de #39 et #186 reformulée | « l'aperçu de la leçon propose, et seulement eux, les exercices » devient « coche d'avance, et seulement eux, les exercices » (et « coche d'avance un seul exercice »), avec une note dans la description des deux features ; le contenu des tableaux ne change pas | L'aperçu montre désormais aussi les exercices complémentaires : l'ancienne phrase serait fausse ; la règle de #39 (la forme du texte décide de la leçon enregistrée si le parent ne change rien) reste vraie | 4 scénarios de #39, 2 de #186 |
| 188.22 Pas de nouveau scénario `@acces` | Les droits ne changent pas : le nouveau champ passe par la même Edge Function, après la vérification du rattachement ; les scénarios `@acces` de #39 restent la preuve | Aucune table, policy ni fonction nouvelle | aucun |
| 188.23 Preuve E2E de la revalidation | Les refus du serveur sont prouvés par des appels directs (`sans aperçu`) dont la forme est valide mais qui ne correspondent pas aux exercices possibles ; les entrées mal formées (rang hors de 0 à 2, type inconnu, tableau vide ou de plus de 3) sont laissées aux tests unitaires de l'adaptateur HTTP | Seul le refus métier est observable par le parent ; le reste est de la validation technique | Le serveur refuse des exercices choisis… |
| 188.24 « Mes leçons » comme preuve de l'enregistrement | La description de la carte (« CE1 · Français · <libellés des types> ») montre les exercices enregistrés, dans leur ordre | Résultat observable par le parent, déjà en place depuis #39 | règle 2, Sans exercices choisis envoyés… |
