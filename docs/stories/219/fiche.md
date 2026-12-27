# Fiche de la story #219 : fin de séance en 3 temps

Contextes : **Apprentissage** (fin de la séance), **Motivation** (récompenses annoncées). Épopée #214, vague 1.
Scénarios : `features/219-fin-de-seance-en-trois-temps.feature`. Taille : **M** (4 règles d'affichage dans des
contextes existants, aucun terme métier nouveau hors « temps de la fin », aucune donnée enregistrée, aucune migration).

## Objectif

En tant qu'enfant, à la fin d'une séance, je veux voir mes étoiles et ce que j'ai gagné, une chose à la fois, afin
de sentir ce que j'ai réussi avant de choisir la suite.

## Règles

| # | Règle | Où |
|---|---|---|
| R1 | **Temps 1** : la fin montre d'abord les étoiles seules, en grand, une par une avec leur son (ou, pour une séance faite seulement d'une fluence, le score de fluence). Les célébrations (commune ou de l'univers) y gardent leur moment | `EcranDeFin`, `trois-temps-de-la-fin.ts` |
| R2 | **Temps 2** : chaque récompense de la séance est une carte illustrée, une à la fois, dans un ordre fixe : matière réussie, objet de la cabane, tenue, épisode, badge, quête du jour, défi ouvert. « Suite » passe à la carte suivante ; sans récompense, il n'y a pas de temps 2 | `cartesDeLaFin`, `tempsSuivant` |
| R3 | **Temps 3** : un seul bouton principal (« Leçon suivante », sinon « Toutes les leçons », sinon « Accueil ») et « Accueil » en gros bouton ; « Rejouer », « Lire l'épisode » et « Relever le défi » en boutons secondaires avec une icône. Les étoiles restent visibles en petit. Rien ne lance la suite tout seul | `boutonPrincipalDeLaFin`, `EcranDeFin` |
| R4 | Les trois temps restent avec les mouvements réduits (sans animation), au clavier (« Suite » a le focus, puis « Accueil »), à 360 px sans défilement horizontal, cibles de 44 px | `EcranDeFin`, `styles.css` |

Le passage d'un temps à l'autre ne se fait que par l'enfant (« Suite ») : pas de minuterie, pas de compte à rebours.
Rien de ce qui est gagné ne disparaît : les récompenses restent enregistrées et visibles dans « Mes médailles », les
étoiles restent visibles au temps 3, et les paroles du personnage guide (bulle et « Réécouter ») restent sous les temps.

## Décisions de l'agent (révisables par le PO)

1. **Question 1 du cadrage : ordre des cartes du temps 2.** *Ordre fixe ?* **Oui, ordre fixe, celui de l'écran
   actuel** : matière réussie, objet de la cabane, tenue, épisode, badge, quête du jour, puis défi ouvert. *Raison* :
   l'option la plus proche de l'existant ; les phrases du personnage guide et les scénarios des stories livrées
   (#31, #32, #33, #101, #106) suivent déjà cet ordre. Les étoiles ne sont pas une carte : elles sont le temps 1.
2. **Passage d'un temps au suivant : un bouton « Suite »**, jamais une minuterie. *Raison* : pas de compte à rebours
   (garde-fou de l'épopée), l'enfant garde la main, et la décision 97.17 (toucher l'écran hors des boutons ne change
   rien) reste vraie. « Suite » mesure au moins 44 px, porte une flèche et a le focus.
3. **« Suite » n'apparaît qu'une fois toute la fin connue** (étoiles affichées, récompenses lues, phrase de fin
   lancée), pour que les cartes gardent leur ordre ; tant que la félicitation sans voix attend « Continuer » (#79),
   « Suite » attend. Si une lecture du serveur traîne, « Suite » apparaît quand même 8 s après les étoiles (aucun
   compte à rebours montré) : l'enfant n'est jamais retenu ; une carte connue plus tard vient à son tour si elle suit
   la carte montrée, sans retour en arrière (elle reste de toute façon dans « Mes médailles »).
4. **Bouton principal sans leçon suivante** : « Toutes les leçons » s'il n'y a plus de leçon à proposer, « Accueil »
   si la suite n'est pas connue (hors ligne, bibliothèque absente). *Raison* : un seul bouton principal par temps 3
   (définition de « terminé »).
5. **Le focus va sur « Accueil » au temps 3**, comme avant (#24) : on ne pousse pas vers la séance suivante.
6. **Défi ouvert** : carte au temps 2 et bouton secondaire « Relever le défi » au temps 3.
7. **« Défi relevé »** : il s'annonce sur la fin d'un défi (`FinDuDefi`), un autre écran, qui n'est pas touché ici,
   comme la fin d'une révision (`FinDeLaRevision`) et la fin du test de départ ; dette notée pour #223 (un bouton
   principal par écran).
8. **Paroles du personnage guide inchangées** : la phrase de fin reste dite au début de la fin, avec ses effets
   sonores ; la bulle et « Réécouter » restent sous les temps. *Raison* : ne rien changer à la voix ni aux sons
   décidés par #24, #31 à #33, #97, #101, #106 ; un découpage de la phrase par temps pourra suivre si le PO le
   souhaite.
9. **Illustrations des cartes** : on reprend les dessins existants (icône de la matière du badge, personnage guide
   dans sa tenue, objet de la cabane tiré du dessin de la cabane) ; l'épisode, la quête, la matière réussie et le défi
   ont un pictogramme simple (livre, fanion, coupe, sommet). Les boutons du temps 3 ont un pictogramme (flèche,
   maison, boucle, livre, sommet, grille). Pictogrammes géométriques, sans personnage ni texte, relus contre la règle
   absolue (planche dans le journal).
10. **Vocabulaire** : « temps de la fin » (temps 1 : les étoiles ; temps 2 : les récompenses ; temps 3 : la suite)
    et « carte de récompense » entrent au glossaire, marqués *(à valider)*.

## Hors périmètre

- Les autres fins (défi, révision, test de départ) : #223.
- Les petites fêtes (objectif du jour, retour, record, erreur corrigée) : #221, qui ajoutera ses cartes au temps 2.
