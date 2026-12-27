# language: fr
@issue-219
Fonctionnalité: Fin de séance en 3 temps
  En tant qu'enfant
  Je veux voir mes étoiles, puis ce que j'ai gagné, une chose à la fois, puis choisir la suite
  Afin de sentir ce que j'ai réussi avant de choisir la suite

  Épopée #214. Fiche et décisions de l'agent : docs/stories/219/fiche.md (décisions 219.1 à 219.10).
  Temps 1 : les étoiles, seules et en grand. Temps 2 : une carte de récompense à la fois, dans l'ordre fixe
  matière réussie, objet de la cabane, tenue, épisode, badge, quête du jour, défi ouvert. Temps 3 : la suite, avec un
  seul bouton principal. On passe d'un temps au suivant par « Suite », jamais par une minuterie.
  Leçons de test (comme #24) : « Les sons de test » (français, CP, ordre 901, 10 questions) et « La suite de test »
  (ordre 903), qui est la leçon suivante. La première séance terminée ouvre un épisode de l'histoire (#33) ; passer de
  3 à 6 étoiles en tout (3 étoiles sans erreur) fait recevoir le tapis tout doux à la cabane (#32).

  Contexte:
    Étant donné que Paul est connecté sur la tablette
    Et que Léa a un profil enfant préparé de niveau CP dans l'univers « Animaux de la forêt »
    Et que les leçons de test « Les sons de test » et « La suite de test » sont dans la bibliothèque

  Règle: Temps 1 : la fin de la séance montre d'abord les étoiles, seules et en grand

    Scénario: Les étoiles arrivent d'abord, entières dans l'écran, sans les boutons de la suite
      Étant donné que Léa joue la séance complète de la leçon « Les sons de test »
      Et que Léa a fait 1 erreur pendant la séance
      Quand Léa réussit la dernière question de la séance
      Alors Léa voit 2 étoiles allumées sur 3
      Et les étoiles de la fin tiennent entières dans l'écran, sans défiler
      Et la fin de la séance ne propose que « Suite »

  Règle: Temps 2 : chaque récompense arrive en carte illustrée, une à la fois, dans un ordre fixe

    # Décision 219.1 : l'objet de la cabane avant la tenue (passer de 3 à 6 étoiles fait aussi recevoir une tenue, #102)
    Scénario: « Suite » montre une récompense à la fois : l'objet de la cabane, puis la tenue
      Étant donné que Léa a gagné 3 étoiles en tout
      Et que Léa joue la séance complète de la leçon « Les sons de test »
      Et que Léa n'a fait aucune erreur pendant la séance
      Quand Léa réussit la dernière question de la séance
      Et Léa choisit « Suite » à la fin de la séance
      Alors la fin de la séance montre seulement la carte de la cabane, avec le dessin du tapis tout doux
      Quand Léa choisit « Suite » à la fin de la séance
      Alors la fin de la séance montre seulement la carte de la tenue
      Quand Léa passe à la suite de la fin de la séance
      Alors la fin de la séance montre la suite

  Règle: Temps 3 : un seul bouton principal, « Accueil » en gros bouton, les autres choix en secondaires avec une icône

    Scénario: Le temps 3 propose « Leçon suivante » en principal, puis « Accueil », « Rejouer » et « Lire l'épisode »
      Étant donné que Léa joue la séance complète de la leçon « Les sons de test »
      Quand Léa réussit la dernière question de la séance
      Et Léa passe à la suite de la fin de la séance
      Alors la fin de la séance a un seul bouton principal, « Leçon suivante »
      Et « Accueil » est un gros bouton à côté de « Leçon suivante »
      Et « Rejouer » et « Lire l'épisode » sont des boutons secondaires avec une icône
      Et Léa voit toujours ses 3 étoiles sur 3
      Et le focus est sur « Accueil »

    # Garde-fou de l'épopée : pas de lecture automatique de la séance suivante, pas de compte à rebours
    Scénario: Rien ne passe au temps suivant ni à la leçon suivante tout seul
      Étant donné que Léa joue la séance complète de la leçon « Les sons de test »
      Quand Léa réussit la dernière question de la séance
      Et Léa attend 3 secondes à la fin de la séance
      Alors la fin de la séance montre toujours les étoiles
      Quand Léa passe à la suite de la fin de la séance
      Et Léa attend 3 secondes à la fin de la séance
      Alors la fin de la séance montre toujours la suite

  Règle: Les trois temps restent au clavier, sans mouvement et sur un petit écran

    Scénario: Au clavier, Léa passe les temps avec « Suite » puis choisit « Accueil »
      Étant donné que Léa joue la séance complète de la leçon « Les sons de test »
      Quand Léa réussit la dernière question de la séance
      Alors le focus est sur « Suite »
      Quand Léa passe à la suite de la fin de la séance au clavier
      Alors le focus est sur « Accueil »

    Scénario: Avec les mouvements réduits, les trois temps restent, sans animation
      Étant donné que l'appareil demande des mouvements réduits
      Et que Léa a gagné 3 étoiles en tout
      Et que Léa joue la séance complète de la leçon « Les sons de test »
      Et que Léa n'a fait aucune erreur pendant la séance
      Quand Léa réussit la dernière question de la séance
      Alors Léa voit ses étoiles sans étincelles ni mouvement
      Quand Léa choisit « Suite » à la fin de la séance
      Alors la fin de la séance montre seulement la carte de la cabane, avec le dessin du tapis tout doux
      Et la carte de la cabane apparaît sans animation
      Quand Léa passe à la suite de la fin de la séance
      Alors la fin de la séance a un seul bouton principal, « Leçon suivante »

    Scénario: Sur le téléphone, chaque temps tient dans la largeur et ses boutons mesurent au moins 44 px
      Étant donné que Léa a gagné 3 étoiles en tout
      Et que Léa joue la séance complète de la leçon « Les sons de test »
      Et que Léa n'a fait aucune erreur pendant la séance
      Quand Léa réussit la dernière question de la séance
      Alors chaque temps de la fin tient dans la largeur de l'écran et ses boutons mesurent au moins 44 px
