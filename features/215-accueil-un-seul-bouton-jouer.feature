# language: fr
@issue-215
Fonctionnalité: Accueil : un seul gros bouton « Jouer », je sais toujours quoi faire
  En tant qu'enfant
  Je veux voir en arrivant mon personnage guide et un seul grand bouton qui me fait jouer
  Afin de commencer tout seul sans chercher où toucher

  Contexte Motivation (bouton « Jouer », autres idées) et Apprentissage (même leçon du jour dans « Mon parcours ») :
  docs/stories/215/fiche.md. Aucune règle de la quête du jour (#101), de la leçon du jour (#29) ni de l'objectif du
  jour ne change : seule leur présentation change. Rien n'est enregistré.
  Décisions de l'agent, révisables par le PO : docs/stories/215/fiche.md (215.1 à 215.7).

  Mots d'interface employés dans ces scénarios :
  - « Jouer » : le seul grand bouton de l'accueil (un triangle dessiné et le mot « Jouer ») ; au-dessus, la parole
    du personnage guide dit ce qu'il fait ;
  - « Autre chose » : sous « Jouer », il déplie et replie les autres idées ;
  - « les autres idées » : ce que « Jouer » ne fait pas (« À revoir », la leçon du jour), l'objectif du jour et les
    tuiles de matière, repliés à l'arrivée.

  Bibliothèque de test de l'accueil de #29 (identifiants préfixés « e2e-29- ») : français du CE1 « Le son in » (10),
  « L'ordre alphabétique » (20), « Les mots contraires » (30), « Le pluriel des noms » (40) ; maths du CE1
  « Les nombres jusqu'à 100 » (10), « Les compléments à 10 » (20) ; sciences du CE1 « Les êtres vivants » (10) ;
  EMC du CE1 « Le respect des autres » (10) ; français du CP « Les sons de révision » (30) ; aucune leçon de CM2.
  Léa a un profil enfant de niveau CE1 dans l'univers « Animaux de la forêt » : son personnage guide est Noisette.

  Contexte:
    Étant donné que Paul est connecté sur la tablette
    Et que la bibliothèque de test de l'accueil est servie
    Et que Léa a un profil enfant préparé de niveau CE1 dans l'univers « Animaux de la forêt »

  Règle: L'accueil montre un seul grand bouton « Jouer » : le test de départ tant qu'il n'est pas fait, sinon la quête du jour, puis la suite

    # Décision 215.3 : le test de départ passe avant la quête du jour, dont la règle ne change pas
    Scénario: Tant que le test de départ n'est pas fait, « Jouer » propose le test de départ, même avec des questions dues
      Étant donné que Léa a 3 questions dues de la leçon « Les sons de révision »
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors « Jouer » propose le test de départ, avec « Ta quête du jour : un petit jeu de questions, pour commencer au bon endroit. On y va ? »
      Et l'accueil de Léa ne montre qu'un seul bouton « Jouer »

    # Décision 215.4 : « Jouer » ouvre la proposition du test de départ, comme le faisait la tuile
    Scénario: « Jouer » ouvre la proposition du test de départ
      Étant donné que Léa a choisi son profil enfant dans « Qui joue ? »
      Quand Léa touche « Jouer » sur son accueil
      Alors la proposition du test de départ s'affiche pour Léa

    Scénario: Le test de départ fait, « Jouer » fait la quête du jour de révision
      Étant donné que Léa a déjà fait le test de départ
      Et que Léa a 3 questions dues de la leçon « Les sons de révision »
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors Noisette propose la quête du jour « Ta quête du jour : réviser 3 petites erreurs des jours passés. On y va ? »
      Et « Jouer » propose la séance de révision

    Scénario: Le test de départ fait et sans question due, « Jouer » ouvre la leçon du jour, montrée avec sa matière
      Étant donné que Léa a déjà fait le test de départ
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors « Jouer » ouvre la leçon « Le son in », avec « Français · CE1 »
      Quand Léa touche « Jouer » sur son accueil
      Alors Léa voit la page de la leçon « Le son in »

    # Règle de l'issue : la quête accomplie, le bouton propose la suite sans retirer ce qui est fait
    Scénario: La quête du jour accomplie, « Jouer » propose la leçon du jour suivante et l'accueil garde la quête accomplie
      Étant donné que Léa a déjà fait le test de départ
      Et que Léa a terminé une séance de la leçon « Le son in » avec 1 étoile
      Quand Léa revient à l'accueil par son profil dans l'en-tête
      Alors l'accueil de Léa dit la quête du jour accomplie, puis propose de continuer avec la leçon « Les nombres jusqu'à 100 »
      Et « Jouer » ouvre la leçon « Les nombres jusqu'à 100 », avec « Maths · CE1 »

    # Décision 215.2 : tout le parcours réussi, « Jouer » ouvre « Mon parcours » pour rejouer une leçon
    Scénario: Avec tout le parcours réussi, « Jouer » ouvre « Mon parcours » et l'accueil félicite toujours l'enfant
      Étant donné que Léa a déjà fait le test de départ
      Et que Léa a réussi 4 leçons de français du CE1
      Et que Léa a pour meilleures étoiles :
        | leçon                    | étoiles |
        | Les nombres jusqu'à 100  | 1       |
        | Les compléments à 10     | 1       |
        | Les êtres vivants        | 1       |
        | Le respect des autres    | 1       |
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors « Jouer » propose « Mon parcours », avec « On rejoue une leçon pour gagner des étoiles ? »
      Et l'accueil de Léa affiche « Bravo ! », « Tu as fini ton parcours » et « Rejoue tes leçons préférées pour gagner toutes les étoiles. »
      Quand Léa touche « Jouer » sur son accueil
      Alors l'écran « Mon parcours » s'affiche, avec le bouton « Mon parcours » du dock marqué comme l'écran en cours

    # Décision 215.7
    Scénario: Sans aucune leçon pour sa classe ni question due, l'accueil n'a pas de bouton « Jouer » et le dit
      Étant donné que Léa a déjà fait le test de départ
      Et que Paul a changé sur la tablette le niveau du profil enfant de Léa en CM2
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors l'accueil de Léa affiche « Aucune leçon pour ta classe pour l'instant. »
      Mais l'accueil de Léa ne montre pas de bouton « Jouer »

  Règle: Le personnage guide dit ce que fait « Jouer » ; rien ne démarre sans toucher le bouton

    Scénario: Le personnage guide propose la leçon du jour sans la commencer
      Étant donné que Léa a déjà fait le test de départ
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors Noisette propose la quête du jour « Ta quête du jour : la leçon « Le son in ». On y va ? »
      Et Léa est toujours sur son accueil

    Scénario: Avec « tout lire à voix haute », le personnage guide lit ce que fait « Jouer » après la salutation
      Étant donné que Paul a réglé « tout lire à voix haute » sur « oui » pour Léa
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors Noisette lit à voix haute, après la salutation, « Ta quête du jour : un petit jeu de questions, pour commencer au bon endroit. On y va ? »

  Règle: Le reste est replié sous « Autre chose » : les autres idées, l'objectif du jour et les tuiles de matière, dépliés d'un toucher

    Scénario: À l'arrivée, les autres idées sont repliées sous « Autre chose »
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors l'accueil de Léa montre « Jouer » puis « Autre chose »
      Et les autres idées de l'accueil de Léa sont repliées

    Scénario: « Autre chose » déplie les autres idées : « À revoir », la leçon du jour, l'objectif du jour et les tuiles de matière
      Étant donné que Léa a 1 questions dues de la leçon « Les sons de révision »
      Et que Léa a choisi son profil enfant dans « Qui joue ? »
      Quand Léa choisit « Autre chose » à la quête du jour
      Alors les autres idées de l'accueil de Léa sont dépliées
      Et l'accueil de Léa propose la tuile « À revoir », avec « 1 petite erreur des jours passés »
      Et la leçon du jour de Léa est « Le son in », avec « Français · CE1 »
      Et l'objectif du jour de Léa indique « Joue 2 leçons aujourd'hui » et « 0 sur 2 »
      Et la tuile de matière « Maths » de l'accueil de Léa indique « 0 leçon réussie sur 2 »

    Scénario: Les autres idées ne répètent pas ce que fait « Jouer »
      Étant donné que Léa a déjà fait le test de départ
      Et que Léa a choisi son profil enfant dans « Qui joue ? »
      Quand Léa choisit « Autre chose » à la quête du jour
      Alors les autres idées de l'accueil de Léa ne proposent ni « Commencer » ni la tuile « À revoir »

    Scénario: « Autre chose » touché de nouveau replie les autres idées, et « Jouer » reste
      Étant donné que Léa a choisi son profil enfant dans « Qui joue ? »
      Et que Léa a choisi « Autre chose » à la quête du jour
      Quand Léa touche de nouveau « Autre chose »
      Alors les autres idées de l'accueil de Léa sont repliées
      Et « Jouer » propose le test de départ, avec « Ta quête du jour : un petit jeu de questions, pour commencer au bon endroit. On y va ? »

  Règle: « Jouer », « Mon parcours » et la page de la leçon montrent la même leçon

    Scénario: Après une séance de français, « Mon parcours » s'ouvre sur les maths, comme « Jouer »
      Étant donné que Léa a déjà fait le test de départ
      Et que Léa a terminé une séance de la leçon « Le son in » avec 1 étoile
      Quand Léa revient à l'accueil par son profil dans l'en-tête
      Alors « Jouer » ouvre la leçon « Les nombres jusqu'à 100 », avec « Maths · CE1 »
      Quand Léa ouvre « Mon parcours » par le dock
      Alors « Mon parcours » est ouvert sur l'onglet « Maths »
      Et « Les nombres jusqu'à 100 » est la prochaine leçon

  Règle: « Jouer » se voit sans défiler sur un téléphone, au-dessus du dock, et s'utilise au clavier et au lecteur d'écran

    Scénario: Sur un téléphone de 360 px, « Jouer » est visible sans défiler, au-dessus du dock
      Étant donné que l'écran de l'appareil mesure 360 px de large et 740 px de haut
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors « Jouer » est visible sans défiler, au-dessus du dock
      Et la page tient dans la largeur de l'écran
      Et « Jouer », « Autre chose », chaque tuile de l'accueil et chaque bouton du dock mesurent au moins 44 px de haut

    Scénario: « Jouer » se valide au clavier
      Étant donné que Léa joue sur un ordinateur, au clavier
      Et que Léa a déjà fait le test de départ
      Et que Léa a choisi son profil enfant dans « Qui joue ? »
      Quand Léa choisit « Jouer » à la quête du jour, au clavier seulement
      Alors Léa voit la page de la leçon « Le son in »

    Scénario: Les lecteurs d'écran lisent ce que fait « Jouer », et que « Autre chose » déplie les autres idées
      Étant donné que Léa a déjà fait le test de départ
      Quand Léa choisit son profil enfant dans « Qui joue ? »
      Alors les lecteurs d'écran annoncent « Jouer », décrit par la quête du jour de la leçon « Le son in »
      Et les lecteurs d'écran annoncent que « Autre chose » déplie les autres idées, repliées
