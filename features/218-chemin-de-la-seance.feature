# language: fr
@issue-218
Fonctionnalité: Pendant la séance, je vois mon chemin avancer, sans chiffres à lire
  En tant qu'enfant
  Je veux voir d'un coup d'œil où j'en suis dans la séance
  Afin de savoir qu'il reste peu et d'avoir envie de finir

  Contexte Apprentissage (docs/stories/218/fiche.md). Épopée #214. Story d'interface : la règle de l'avancement de
  la séance ne change pas, seul son dessin change. Dans la barre du haut de la séance de leçon (#183), le chemin de
  la séance remplace la barre de progression fine et le compteur « 2 / 15 » : un pas par question de la séance,
  plein quand la question est réussie. Les lecteurs d'écran lisent toujours une barre de progression.
  Décisions de l'agent 218.1 à 218.6 (fiche), révisables par le PO.

  Mots d'interface employés dans ces scénarios :
  - « le chemin » : le chemin de la séance (glossaire, à valider) ;
  - « un pas fait » : le pas d'une question réussie ; « le prochain pas » : celui de la question à réussir ;
  - « briller » : l'éclat bref du pas qui vient d'être gagné.

  Leçon de la bibliothèque utilisée : « Les sons ou, on, an » (fr-cp-sons-ou-on-an, 15 questions), et pour la
  séance la plus longue « Additions avec les centaines » (ma-ce1-addition-trois-chiffres, 32 questions).

  Règle: Le chemin montre un pas par question de la séance, sans aucun chiffre à lire ; les lecteurs d'écran annoncent toujours le nombre

    Scénario: Au début de la séance, Léa voit un chemin de 15 pas, aucun n'est fait, et aucun chiffre
      Étant donné que Léa a un profil enfant préparé de niveau CP dans l'univers « Animaux de la forêt »
      Et que Léa joue la séance complète de la leçon « Les sons ou, on, an »
      Quand la question « Dans le mot « poule », quel son entends-tu ? » s'affiche
      Alors Léa voit 0 pas faits sur les 15 pas du chemin
      Et le premier pas du chemin est le prochain pas
      Et Léa ne lit aucun chiffre dans la barre du haut
      Et les lecteurs d'écran lisent la barre de progression « 0 sur 15 »

  Règle: Une question réussie remplit le pas suivant, qui brille un instant ; une erreur ne fait jamais reculer le chemin

    Scénario: Une question réussie remplit un pas du chemin, qui brille
      Étant donné que Léa a un profil enfant préparé de niveau CP dans l'univers « Animaux de la forêt »
      Et que Léa joue la séance complète de la leçon « Les sons ou, on, an »
      Et que Léa en est à la question « Dans le mot « poule », quel son entends-tu ? »
      Quand Léa répond « ou »
      Alors le chemin avance d'un pas, qui brille
      Et Léa voit 1 pas fait sur les 15 pas du chemin
      Et les lecteurs d'écran lisent la barre de progression « 1 sur 15 »

    Scénario: Une erreur après une question réussie ne fait pas reculer le chemin
      Étant donné que Léa a un profil enfant préparé de niveau CP dans l'univers « Animaux de la forêt »
      Et que Léa joue la séance complète de la leçon « Les sons ou, on, an »
      Et que Léa a répondu « ou » à la question « Dans le mot « poule », quel son entends-tu ? »
      Et que Léa en est à la question « Dans le mot « mouton », quel son entends-tu à la fin ? »
      Quand Léa répond « an »
      Alors Léa voit toujours 1 pas fait sur les 15 pas du chemin
      Et le chemin n'a jamais reculé

  Règle: Le chemin prend la couleur de l'univers de l'enfant

    Plan du Scénario: Dans l'univers « <univers> », les pas faits ont la couleur de l'univers
      Étant donné que Léa a un profil enfant préparé de niveau CP dans l'univers « <univers> »
      Et que Léa joue la séance complète de la leçon « Les sons ou, on, an »
      Et que Léa en est à la question « Dans le mot « poule », quel son entends-tu ? »
      Quand Léa répond « ou »
      Alors le pas fait a la couleur principale de l'univers

      Exemples:
        | univers             |
        | Animaux de la forêt |
        | Princesses et fées  |

  Règle: Le chemin respecte les mouvements réduits, le mode dys et les petits écrans

    Scénario: Avec les mouvements réduits, le pas se remplit d'un coup, sans briller
      Étant donné que l'appareil demande des mouvements réduits
      Et que Léa a un profil enfant préparé de niveau CP dans l'univers « Animaux de la forêt »
      Et que Léa joue la séance complète de la leçon « Les sons ou, on, an »
      Et que Léa en est à la question « Dans le mot « poule », quel son entends-tu ? »
      Quand Léa répond « ou »
      Alors le chemin montre 1 pas fait sur 15 d'un coup, sans briller

    Scénario: En mode dys, sur 360 px, les 32 pas de la séance la plus longue tiennent sur une ligne
      Étant donné que l'écran de l'appareil mesure 360 px de large
      Et que Tom a un profil enfant préparé de niveau CE1 dans l'univers « Animaux de la forêt »
      Et que Paul a réglé « mode dys » sur « oui » pour Tom
      Quand Tom commence la séance complète de la leçon « Additions avec les centaines »
      Alors Tom voit les 32 pas du chemin sur une seule ligne, dans la largeur de l'écran
      Et la page ne défile pas de côté
