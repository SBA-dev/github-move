# language: fr
@issue-184
Fonctionnalité: Hors séance : un en-tête compact (profil, son, Parent) et un dock avec icônes
  En tant qu'enfant
  Je veux reconnaître les boutons du haut et du bas même si je lis encore peu
  Afin d'aller où je veux tout seul

  Contexte Motivation et Famille pour l'affichage seulement (docs/stories/184/fiche.md). Story d'interface : aucune
  règle métier, aucune donnée nouvelle. Écrans touchés : l'accueil de l'enfant, « Mon parcours », « Toutes les
  leçons » et « Mes médailles » (les quatre écrans du dock, #29). Le dock reste absent des séances, tests de départ,
  révisions, défis et épisodes (#29, « Le dock n'est pas montré en dehors de ses quatre écrans »).
  Décisions de l'agent, révisables par le PO : docs/stories/184/fiche.md.

  Mots d'interface employés dans ces scénarios :
  - « le profil » : à gauche de l'en-tête, le petit dessin du personnage guide, le prénom et la classe
    (« Léa · CE1 ») ; le toucher ramène à « Qui joue ? », comme le faisait le nom de l'application ;
  - « Parent » : le bouton de l'en-tête qui ouvre l'Espace parent (même contrôle parental) ; il montre un cadenas
    et s'annonce toujours « Espace parent » aux lecteurs d'écran ;
  - « un onglet du dock » : un bouton du dock, une icône dessinée au-dessus de son libellé ;
  - « la pastille » : le fond de la couleur de l'univers derrière l'onglet de l'écran en cours.

  Règle: Hors séance, l'en-tête tient sur une ligne : le profil de l'enfant, le son et « Parent »

    Plan du Scénario: Sur « <écran> », l'en-tête montre le profil de Léa, le son et « Parent », sans « Savanturier » ni retour
      Étant donné que Léa a un profil enfant préparé de niveau CE1 dans l'univers « Animaux de la forêt »
      Et que Léa joue
      Quand Léa ouvre « <écran> » par le dock
      Alors l'en-tête montre, dans l'ordre, le petit dessin de Noisette avec « Léa · CE1 », le son et « Parent »
      Mais l'en-tête ne montre ni « Savanturier » ni « Retour »

      Exemples:
        | écran             |
        | Accueil           |
        | Mon parcours      |
        | Toutes les leçons |
        | Mes médailles     |

    Scénario: « Parent » montre un cadenas et s'annonce toujours « Espace parent »
      Étant donné que Léa a un profil enfant préparé de niveau CE1 dans l'univers « Animaux de la forêt »
      Quand Léa commence à jouer
      Alors le bouton « Parent » de l'en-tête montre un cadenas dessiné
      Et les lecteurs d'écran l'annoncent « Espace parent »

    Scénario: Hors des écrans du dock, l'en-tête garde « Retour », dessiné d'une flèche
      Étant donné que Léa a un profil enfant préparé de niveau CE1 dans l'univers « Animaux de la forêt »
      Et que Léa joue
      Quand Léa commence la leçon du jour
      Alors Léa voit la page de la leçon « Le son in »
      Et l'en-tête propose « Retour », dessiné d'une flèche

  Règle: Le dock montre quatre onglets, chacun avec une icône dessinée et son libellé, et l'onglet en cours dans une pastille de la couleur de l'univers

    Scénario: Chaque onglet du dock montre une icône dessinée au-dessus de son libellé, et garde son nom
      Étant donné que Léa a un profil enfant préparé de niveau CE1 dans l'univers « Animaux de la forêt »
      Quand Léa commence à jouer
      Alors le dock propose « Accueil », « Mon parcours », « Toutes les leçons » et « Mes médailles »
      Et chaque onglet du dock montre une icône dessinée au-dessus de son libellé

    Plan du Scénario: Dans l'univers « <univers> », l'onglet en cours est dans une pastille de la couleur de l'univers
      Étant donné que Léa a un profil enfant préparé de niveau CE1 dans l'univers « <univers> »
      Et que Léa joue
      Quand Léa ouvre « Mes médailles » par le dock
      Alors l'onglet « Mes médailles » du dock est dans une pastille de la couleur de l'univers
      Mais les autres onglets du dock n'ont pas de pastille

      Exemples:
        | univers             |
        | Animaux de la forêt |
        | Sports              |

  Règle: L'en-tête et le dock se lisent sans savoir lire : icônes dessinées sans emoji, une ligne chacun, cibles de 44 px, mode dys respecté

    Plan du Scénario: Sur un écran de <largeur> px, l'en-tête et le dock tiennent chacun sur une ligne, le dock en bas de l'écran
      Étant donné que l'écran de l'appareil mesure <largeur> px de large
      Et que Léa a un profil enfant préparé de niveau CE1 dans l'univers « Animaux de la forêt »
      Quand Léa commence à jouer
      Alors les commandes de l'en-tête sont sur une seule ligne
      Et les onglets du dock sont sur une seule ligne, en bas de l'écran
      Et chaque commande de l'en-tête et chaque onglet du dock mesurent au moins 44 px de haut et de large
      Et la page tient dans la largeur de l'écran

      Exemples:
        | largeur |
        | 360     |
        | 820     |

    Scénario: L'en-tête et le dock n'affichent aucun emoji
      Étant donné que Léa a un profil enfant préparé de niveau CE1 dans l'univers « Animaux de la forêt »
      Quand Léa commence à jouer
      Alors l'en-tête et le dock n'affichent aucun emoji, seulement des icônes dessinées

    Scénario: En mode dys, sur 360 px, l'en-tête et le dock passent en Andika et tiennent chacun sur une ligne
      Étant donné que l'écran de l'appareil mesure 360 px de large
      Et que Léa a un profil enfant préparé de niveau CE1 dans l'univers « Animaux de la forêt »
      Et que le réglage « mode dys » de Léa est sur « oui »
      Quand Léa commence à jouer
      Alors le profil de l'en-tête et les libellés du dock sont écrits en mode dys
      Et les commandes de l'en-tête sont sur une seule ligne
      Et les onglets du dock sont sur une seule ligne, en bas de l'écran
      Et la page tient dans la largeur de l'écran
