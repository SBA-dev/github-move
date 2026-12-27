# Story #184 : fiche

Contexte : **Famille** et **Motivation**, pour l'affichage seulement (en-tête de l'application, dock de l'enfant).
Taille : **M** (story d'interface, aucune règle métier, aucune donnée enregistrée).
Scénarios : `features/184-en-tete-compact-et-dock.feature` (`@issue-184`).

## Objectif

En tant qu'**enfant**, sur l'accueil, mon parcours, toutes les leçons et mes médailles, je veux reconnaître les
boutons du haut et du bas même si je lis encore peu, **afin d'aller où je veux tout seul**.

## Règles

| Règle | Scénarios |
|---|---|
| **R1.** Hors séance, l'en-tête tient sur une ligne : le profil de l'enfant (petit dessin du personnage guide, prénom, classe), le son et « Parent » (cadenas, ouvre l'Espace parent par le même contrôle parental) | Sur « `<écran>` », l'en-tête montre le profil, le son et « Parent », sans « Savanturier » ni retour (4 écrans du dock) · « Parent » montre un cadenas et s'annonce toujours « Espace parent » · Hors des écrans du dock, l'en-tête garde « Retour », dessiné d'une flèche |
| **R2.** Le dock montre quatre onglets, chacun avec une icône dessinée au-dessus de son libellé ; l'onglet en cours est dans une pastille de la couleur de l'univers | Chaque onglet du dock montre une icône au-dessus de son libellé, et garde son nom · Dans l'univers « `<univers>` », l'onglet en cours est dans une pastille de la couleur de l'univers (Animaux, Sports) |
| **R3.** L'en-tête et le dock se lisent sans savoir lire : icônes dessinées sans emoji, une ligne chacun, le dock en bas de l'écran, cibles de 44 px, mode dys | Sur `<largeur>` px (360, 820), l'en-tête et le dock tiennent chacun sur une ligne · Aucun emoji · En mode dys, sur 360 px, l'en-tête et le dock passent en Andika et tiennent sur une ligne |

Le dock reste absent des séances, tests de départ, révisions, défis et épisodes : déjà couvert par #29 (« Le dock
n'est pas montré en dehors de ses quatre écrans »), dans le périmètre E2E.

## Langage

Aucun terme nouveau au glossaire. Mots d'interface (comme « dock », #29) : « le profil » de l'en-tête, « Parent »,
« onglet du dock », « pastille ». Le rôle reste « Parent » et l'écran « Espace parent » (`CLAUDE.md`).

## Scénarios existants touchés

- L'étape « Léa revient à l'accueil par le nom de l'application » devient « Léa revient à l'accueil par son profil
  dans l'en-tête » (#6, #27, #29, #30, #73, #101) : même destination (« Qui joue ? », ou « Se connecter » sans parent
  connecté).
- #6 : « Le nom de l'application ramène à l'accueil » devient « Le profil de l'en-tête ramène à l'accueil » ; les
  étapes « l'accueil » de l'en-tête visent le profil (`@issue-184` sur 4 scénarios).
- #65 : les cibles de 44 px de l'écran des médailles ne comptent plus « Retour », absent des écrans du dock.
- #96 : les 4 captures de référence `@visuel` (accueil, parcours, exercice en séance, fin de séance) sont reprises
  dans un commit dédié, à valider par le PO avec la planche d'icônes (réponse 96.9).

## Décisions de l'agent (révisables par le PO)

| N° | Question | Réponse | Raison |
|---|---|---|---|
| 184.1 | Le profil de l'en-tête permet-il de changer de profil d'un toucher ? (question 1 de l'issue) | **Oui** : le toucher ramène à « Qui joue ? », comme le faisait le bouton « Savanturier ». Le bouton s'annonce « Léa · CE1, changer de profil ». « Changer d'enfant » reste aussi sur l'accueil. | Le plus proche de l'existant : la fonction du nom de l'application est gardée, seulement déplacée ; « Qui joue ? » n'ouvre rien de protégé. |
| 184.2 | Libellés courts dans le dock (« Parcours », « Leçons ») ou actuels ? (question 2 de l'issue) | **Libellés actuels** (« Accueil », « Mon parcours », « Toutes les leçons », « Mes médailles »), sur deux lignes au plus sous l'icône. | L'issue garde les noms accessibles ; mêmes mots que les titres des écrans et que la voix ; aucun scénario réécrit. |
| 184.3 | « Retour » dans l'en-tête ? | **Absent des quatre écrans du dock** (le dock ramène à l'accueil), **gardé ailleurs** (page de la leçon, test de départ, révision, épisode, fin de séance), dessiné d'une flèche comme dans la barre de séance (#183). | L'issue décrit un en-tête « profil, son, Parent » ; l'analyse relevait « Retour » même sur l'accueil ; les autres écrans en ont besoin. |
| 184.4 | Nom accessible de « Parent » ? | Le libellé visible est « Parent », le nom accessible reste **« Espace parent »** (`aria-label`). | Langage ubiquitaire (« Espace parent ») ; les scénarios et les lecteurs d'écran ne changent pas. |
| 184.5 | Écrans sans enfant en cours (« Qui joue ? », « Se connecter », Espace parent) ? | L'en-tête y garde « Savanturier » (titre de l'accueil), le son et « Parent ». | Hors du périmètre de l'issue (écrans de l'enfant) ; le titre de niveau 1 de l'accueil (#0, #5, #8) reste. |
| 184.6 | Le bouton « Son » de la barre de séance (#183) ? | Il prend aussi l'icône dessinée (haut-parleur, barré en muet) à la place de l'emoji. | Un seul bouton Son dans l'application (`BoutonSon`) ; « pas d'emoji » (issue). |

## Hors périmètre

- Aucune règle d'apprentissage ni de motivation ne change ; aucune donnée lue ou enregistrée en plus.
- La refonte des écrans eux-mêmes (accueil, parcours…) : autres stories de l'épopée.
