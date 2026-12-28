# Story #215 : fiche

Contexte : **Motivation** (bouton « Jouer », autres idées) et **Apprentissage** (même leçon du jour dans « Mon
parcours »), pour l'accueil de l'enfant. Épopée #214, vague 1. Dépend de #184 (livrée).
Taille : **L** (5 règles, termes nouveaux, deux contextes ; aucune donnée enregistrée).
Scénarios : `features/215-accueil-un-seul-bouton-jouer.feature` (`@issue-215`).

## Objectif

En tant qu'**enfant**, quand j'arrive sur l'accueil, je veux voir mon personnage guide et un seul grand bouton qui
me fait jouer, **afin de commencer tout seul sans chercher où toucher**.

## Règles

| Règle | Scénarios |
|---|---|
| **R1.** L'accueil montre un seul grand bouton « Jouer » : tant que le test de départ n'est pas fait, il ouvre le test de départ ; sinon il fait la quête du jour (séance de révision ou leçon du jour) ; la quête accomplie, il propose la suite (la leçon du jour, ou « Mon parcours » quand tout le parcours est réussi) | Test de départ à faire · révision · leçon du jour · quête accomplie puis leçon du jour · parcours fini · aucune leçon pour la classe |
| **R2.** Le personnage guide dit, au-dessus du bouton, ce que fait « Jouer » ; rien ne démarre sans toucher le bouton | Paroles du bouton (Plan) · la séance ne démarre qu'au toucher |
| **R3.** Le reste est replié sous « Autre chose » : les autres idées du jour (« À revoir », la leçon du jour quand « Jouer » ne les fait pas), l'objectif du jour et les tuiles de matière ; « Autre chose » les déplie d'un toucher, sans rien perdre | Replié à l'arrivée · « Autre chose » déplie · ce que fait « Jouer » n'est pas répété · resté déplié au retour |
| **R4.** « Jouer », « Mon parcours » et la page de la leçon montrent la même leçon : sans matière choisie, « Mon parcours » s'ouvre sur la matière de la leçon du jour (une seule règle, `leconDuJour` d'Apprentissage) | Après une séance de français, « Mon parcours » s'ouvre sur les maths, comme « Jouer » |
| **R5.** Sur un téléphone de 360 px, « Jouer » est visible sans défiler, au-dessus du dock ; cibles de 44 px, clavier, lecteur d'écran, mouvements réduits, mode dys | 360 px · clavier · 44 px · lecteur d'écran |

## Langage

- **Bouton « Jouer »** `(à valider)`, Motivation : le seul grand bouton de l'accueil de l'enfant ; il fait la quête
  du jour, ou le test de départ tant qu'il n'est pas fait, ou la suite quand la quête est accomplie. Il ne choisit
  aucune leçon lui-même (règle de la leçon du jour, 29.1). Calculé, jamais enregistré.
- **Autres idées** `(à valider)`, Motivation : ce que l'accueil propose sous « Autre chose », replié à l'arrivée.
- La **Quête du jour** garde sa règle (#101) ; « Oui, on y va ! » devient « Jouer » sur l'accueil.

## Scénarios existants touchés

- #101 : « Oui, on y va ! » devient « Jouer » ; « Autre chose » déplie les autres idées au lieu de retirer la
  proposition (le bouton « Jouer » reste, un seul bouton toujours visible) ; parcours fini : « Jouer » ouvre
  « Mon parcours » ; test de départ à faire : il passe avant la leçon du jour.
- #29 : la grande tuile « Commencer » et la tuile « Mon test de départ » sont fusionnées dans « Jouer » ; les
  tuiles « À revoir », la leçon du jour (quand « Jouer » fait autre chose), l'objectif du jour et les tuiles de
  matière sont sous « Autre chose ».
- #27 : « l'accueil propose « Mon test de départ » » se lit sur le bouton « Jouer ».
- #96 : la capture de référence `@visuel` « aujourd-hui » change : **validation visuelle du PO**.

## Décisions de l'agent (révisables par le PO)

| N° | Question | Réponse | Raison |
|---|---|---|---|
| 215.1 | L'objectif du jour : replié sous le bouton, ou fondu dans la quête ? (question 1 de l'issue) | **Replié** sous « Autre chose », inchangé. | Le plus proche de l'existant (#29), aucune règle changée. |
| 215.2 | Que montre « Jouer » quand toutes les leçons de la classe sont réussies ? (question 2) | **« Mon parcours »**, pour rejouer une leçon (« On rejoue une leçon pour gagner des étoiles ? ») ; la félicitation « Bravo ! Tu as fini ton parcours » reste visible. | Reprend l'encouragement existant (« Rejoue tes leçons préférées… ») ; ni défi ni classe d'avant imposés. |
| 215.3 | Le test de départ « devient la quête du jour » : change-t-on la règle de la quête ? | **Non** : la quête garde sa règle (#101) ; c'est le bouton « Jouer » qui propose le test de départ tant qu'il n'est pas fait, avec la parole « Ta quête du jour : un petit jeu de questions, pour commencer au bon endroit. On y va ? ». Le test ne compte pas comme quête accomplie. | « La quête du jour garde sa règle » (issue) ; aucune fête nouvelle. |
| 215.4 | « Jouer » sur le test de départ : lance-t-il les questions directement ? | **Non**, il ouvre la proposition du test de départ (« Oui, on y va ! » / « Plus tard »), comme la tuile. | Le plus proche de l'existant ; l'enfant peut remettre à plus tard. |
| 215.5 | Que devient « Autre chose » ? | Il **déplie les autres idées** ; le personnage guide répond « D'accord, choisis ce qui te fait envie ! » ; « Jouer » reste. Déplié, il le reste pendant l'utilisation (même mémoire que le refus de #101). | Un seul bouton toujours visible ; rien n'est retiré. |
| 215.6 | La pastille de série ? | Reste visible sous le bouton, en attendant la constellation de la semaine (épopée #214). | Hors du périmètre ; aucune règle changée. |
| 215.7 | Aucune leçon pour la classe et aucune question due ? | Pas de bouton « Jouer » ; le message « aucune leçon pour ta classe » reste. | Rien à jouer : on n'invente pas de destination. |

## Hors périmètre

- Aucune règle d'apprentissage, de quête ou d'objectif ne change ; aucune donnée lue ou enregistrée en plus.
- Le style final de l'accueil (le PO reverra l'ensemble des maquettes).
