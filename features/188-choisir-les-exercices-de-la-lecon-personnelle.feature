# language: fr
@issue-188 @wip
Fonctionnalité: Le parent choisit, parmi 2 ou 3 exercices possibles, ceux que son enfant fera
  En tant que parent
  Quand j'écris une leçon ou un exercice vu en classe, je veux que l'application me montre 2 ou 3 exercices possibles
  en rapport avec mon texte, et choisir ceux que mon enfant fera
  Afin de ne pas tomber sur un seul exercice qui n'a pas de sens

  Suite de #39 (features/39-lecons-personnelles.feature) et de #186 (features/186-lecon-de-maths-jamais-une-dictee.feature),
  qui restent la référence pour tout le reste : forme du texte, refus, « Mes leçons », « Pour toi », suppression, droits
  d'accès. Les exercices possibles viennent des générateurs locaux, sans IA (#40 plus tard). Les détails (exercices
  complémentaires de chaque forme, cas d'un seul exercice possible, poésie, texte exact de chaque exemple de question,
  ordre et types tous différents, déterminisme, validation de 1 à 3 exercices, réponses 400 de l'adaptateur HTTP,
  leçons déjà enregistrées) sont couverts par les tests unitaires du domaine. Les commentaires # 188.n renvoient aux
  décisions de docs/stories/188/acceptance.md.

  Paul est le parent de Léa (CE1). Paul se connecte par mot de passe du parent (#72). Les actions de Paul se font
  dans l'espace parent : l'étape y entre en répondant au contrôle parental. Sauf mention contraire, la classe proposée
  est celle de Léa et aucune matière n'est choisie. Dans les tableaux, « coché » dit si l'exercice possible est gardé
  quand l'aperçu s'affiche.

  Contexte:
    Étant donné que Paul est rattaché au profil enfant "Léa" de niveau CE1

  Règle: L'aperçu montre chaque exercice possible avec son type, son titre et un exemple de question ; les exercices principaux sont cochés d'avance, les exercices complémentaires non

    # 188.5, 188.6, 188.7, 188.17
    Scénario: Une liste de verbes montre le classement et la conjugaison, cochés, et « Mon texte », non coché
      Quand Paul prépare une leçon pour Léa à partir du texte « chanter, finir, prendre, manger »
      Alors l'aperçu de la leçon montre, et seulement eux, les exercices possibles :
        | exercice                | titre                       | exemple de question  | coché |
        | Ranger dans les maisons | Chaque verbe dans sa maison | chanter → 1er groupe | oui   |
        | Conjugaison             | Le verbe chanter            | je chante            | oui   |
        | Apprendre par cœur      | Mon texte                   | chanter              | non   |

    # 188.5, 188.6, 188.7, 188.17
    Scénario: Une liste de mots montre la dictée, cochée, et « Mon texte », non coché
      Quand Paul prépare une leçon pour Léa à partir du texte « chaton, maison, poisson, garçon »
      Alors l'aperçu de la leçon montre, et seulement eux, les exercices possibles :
        | exercice           | titre            | exemple de question | coché |
        | Dictée             | J'écris les mots | chaton              | oui   |
        | Apprendre par cœur | Mon texte        | chaton              | non   |

    # 188.5, 188.6 : l'exemple de question du texte à trous dépend du mot retiré (tests unitaires)
    Scénario: Un texte documentaire montre le texte à trous et l'ordre, cochés, et « Mon texte », non coché
      Quand Paul prépare une leçon pour Léa à partir de ce texte :
        """
        Les abeilles vivent ensemble dans une ruche. La reine pond des milliers d'oeufs chaque printemps. Les ouvrières fabriquent le miel avec le nectar des fleurs. Elles protègent aussi la ruche contre les frelons.
        """
      Alors l'aperçu de la leçon montre, et seulement eux, les exercices possibles :
        | exercice              | titre            | coché |
        | Texte à trous         | Les mots envolés | oui   |
        | Remettre dans l'ordre | Dans l'ordre     | oui   |
        | Apprendre par cœur    | Mon texte        | non   |

  Règle: Seuls les exercices choisis par le parent sont enregistrés, dans l'ordre des exercices possibles, et joués par l'enfant

    # 188.6, 188.8, 188.9 ; la description de « Mes leçons » liste les types des exercices enregistrés (#39)
    Plan du Scénario: Paul garde <exercices gardés> : la leçon enregistrée a ces exercices, et seulement eux
      Étant donné que Paul a préparé une leçon pour Léa à partir du texte « chanter, finir, prendre, manger »
      Et que Paul garde seulement les exercices possibles <exercices gardés>
      Quand Paul enregistre la leçon préparée
      Alors « Mes leçons » montre, et seulement elles :
        | leçon                                 | enfant | description   |
        | Les verbes : chanter, finir, prendre… | Léa    | <description> |

      Exemples:
        | exercices gardés                                                      | description                                                         |
        | « Chaque verbe dans sa maison »                                       | CE1 · Français · Ranger dans les maisons                            |
        | « Mon texte » et « Le verbe chanter »                                 | CE1 · Français · Conjugaison, Apprendre par cœur                    |
        | « Chaque verbe dans sa maison », « Le verbe chanter » et « Mon texte » | CE1 · Français · Ranger dans les maisons, Conjugaison, Apprendre par cœur |

    # 188.8, 188.14
    Scénario: Léa ne trouve dans sa leçon personnelle que les exercices choisis par Paul
      Étant donné que Paul a créé pour Léa une leçon personnelle à partir du texte « chanter, finir, prendre, manger » en gardant seulement les exercices possibles « Chaque verbe dans sa maison » et « Mon texte »
      Quand Léa ouvre la page de la leçon « Les verbes : chanter, finir, prendre… »
      Alors la page de la leçon propose, et seulement eux, les exercices « Chaque verbe dans sa maison » et « Mon texte »

  Règle: Le parent garde au moins un exercice

    # 188.18
    Scénario: Sans aucun exercice gardé, la leçon préparée ne s'enregistre pas et Paul sait pourquoi
      Étant donné que Paul a préparé une leçon pour Léa à partir du texte « chaton, maison, poisson, garçon »
      Quand Paul retire l'exercice possible « J'écris les mots »
      Alors Paul lit « Garde au moins un exercice. »
      Et la leçon préparée ne peut pas être enregistrée

    # 188.18 : dès qu'un exercice est de nouveau gardé
    Scénario: Dès que Paul garde de nouveau un exercice, la leçon préparée peut être enregistrée
      Étant donné que Paul a préparé une leçon pour Léa à partir du texte « chaton, maison, poisson, garçon »
      Et que Paul a retiré l'exercice possible « J'écris les mots »
      Quand Paul garde l'exercice possible « Mon texte »
      Alors la leçon préparée peut être enregistrée
      Mais Paul ne lit plus « Garde au moins un exercice. »

  Règle: Une leçon personnelle de maths n'a jamais de dictée ni « Mon texte » parmi ses exercices possibles

    # 188.13, 186.9 : le texte du retour du parent (#186) ; ordre des questions non fixé (186.18)
    Scénario: Le texte de maths sur la classe des mille montre seulement les deux exercices de numération, cochés
      Quand Paul prépare une leçon pour Léa en classe CM1 en matière « Mathématiques » à partir du texte « Chiffres et nombres, Classe des mille, Centaines de mille, Dizaines de mille, Unités de mille »
      Alors l'aperçu de la leçon montre, et seulement eux, les exercices possibles :
        | exercice                | titre                         | coché |
        | Ranger dans les maisons | Chaque chiffre dans sa maison | oui   |
        | Bulles-réponses         | Le chiffre des…               | oui   |

  Règle: Le serveur refait la préparation : il n'enregistre que des exercices choisis parmi les exercices possibles, et sans exercices choisis il enregistre les exercices principaux

    # 188.9, 188.10, 188.13 : appel direct du serveur, comme une application installée plus ancienne
    Plan du Scénario: Le serveur refuse des exercices choisis qui ne sont pas parmi les exercices possibles (<cas>)
      Étant donné que Paul est connecté sur la tablette
      Quand Paul tente de créer pour Léa, sans aperçu, une leçon personnelle en matière « <matière> » à partir du texte « <texte> » avec les exercices choisis : <exercices choisis>
      Alors la création est refusée avec le message « Les exercices proposés ont changé : prépare de nouveau la leçon. »
      Et « Mes leçons » de Paul ne montre aucune leçon

      Exemples:
        | cas                                | matière       | texte                                                                      | exercices choisis                                            |
        | exercice possible qui n'existe pas | Français      | chaton, maison, poisson, garçon                                            | le 3e exercice possible, « Apprendre par cœur »              |
        | type qui ne correspond pas         | Français      | chaton, maison, poisson, garçon                                            | le 1er exercice possible, « Conjugaison »                    |
        | même exercice choisi deux fois     | Français      | chaton, maison, poisson, garçon                                            | le 1er exercice possible, « Dictée », deux fois              |
        | dictée en maths                    | Mathématiques | chiffre des centaines, chiffre des dizaines, chiffre des unités, 472, 358  | le 1er exercice possible, « Dictée »                         |

    # 188.11 : compatibilité avec une application installée d'avant #188
    Scénario: Sans exercices choisis envoyés, le serveur enregistre les exercices principaux
      Étant donné que Paul est connecté sur la tablette
      Quand Paul crée pour Léa, sans aperçu et sans exercices choisis, une leçon personnelle à partir du texte « chanter, finir, prendre, manger »
      Alors « Mes leçons » montre, et seulement elles :
        | leçon                                 | enfant | description                                   |
        | Les verbes : chanter, finir, prendre… | Léa    | CE1 · Français · Ranger dans les maisons, Conjugaison |

  Règle: Les exercices possibles s'affichent sans réseau, tiennent sur un petit écran et se gardent ou se retirent au doigt, au clavier et au lecteur d'écran

    # 188.15 : le domaine tourne dans le navigateur
    Scénario: Sans réseau, l'aperçu montre quand même les exercices possibles
      Étant donné que le réseau est coupé
      Quand Paul prépare une leçon pour Léa à partir du texte « chanter, finir, prendre, manger »
      Alors l'aperçu de la leçon montre, et seulement eux, les exercices possibles :
        | exercice                | titre                       | coché |
        | Ranger dans les maisons | Chaque verbe dans sa maison | oui   |
        | Conjugaison             | Le verbe chanter            | oui   |
        | Apprendre par cœur      | Mon texte                   | non   |

    # 188.19
    Scénario: Sur un écran de 360 px, chaque case d'un exercice possible est assez grande pour un doigt
      Étant donné que l'écran de l'appareil mesure 360 px de large
      Quand Paul prépare une leçon pour Léa à partir du texte « chanter, finir, prendre, manger »
      Alors la page tient dans la largeur de l'écran
      Et la case de chaque exercice possible mesure au moins 44 px de haut

    # 188.19
    Scénario: Au clavier, Paul retire un exercice possible
      Étant donné que Paul a préparé une leçon pour Léa à partir du texte « chanter, finir, prendre, manger »
      Quand Paul retire au clavier l'exercice possible « Le verbe chanter »
      Alors l'exercice possible « Le verbe chanter » n'est plus coché
      Et l'exercice possible « Chaque verbe dans sa maison » est toujours coché

    # 188.19, 188.20
    Scénario: Un lecteur d'écran annonce le titre, le type, l'exemple de question et l'état de chaque exercice possible
      Quand Paul prépare une leçon pour Léa à partir du texte « chanter, finir, prendre, manger »
      Alors les lecteurs d'écran annoncent la case « Mon texte, Apprendre par cœur, exemple : chanter », non cochée
      Et les lecteurs d'écran annoncent la case « Le verbe chanter, Conjugaison, exemple : je chante », cochée
