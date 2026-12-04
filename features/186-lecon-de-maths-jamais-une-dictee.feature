# language: fr
@issue-186
Fonctionnalité: Une leçon personnelle de maths ne devient jamais une dictée
  En tant que parent
  Quand je crée une leçon personnelle de mathématiques, je veux des exercices de maths en rapport avec ma leçon,
  et jamais une dictée de lettres
  Afin que mon enfant révise vraiment la notion vue en classe

  Correction des générateurs locaux de #39 (features/39-lecons-personnelles.feature, qui reste la référence pour tout
  le reste : enregistrement, « Mes leçons », « Pour toi », droits d'accès). Les détails (liste des indices de
  numération, nombres du texte du parent écartés parce que trop longs ou faits de chiffres répétés, nombres fixes de
  chaque niveau, ordre des questions, section retenue, déterminisme, règle de validation de la leçon) sont couverts
  par les tests unitaires du domaine. Les commentaires # 186.n renvoient aux décisions de docs/stories/186/acceptance.md.

  Paul est le parent de Léa (CE1). Paul se connecte par mot de passe du parent (#72). Les actions de Paul se font
  dans l'espace parent : l'étape y entre en répondant au contrôle parental. Sauf mention contraire, la classe proposée
  est celle de Léa et aucune matière n'est choisie.

  Mise à jour par #188 (décision 188.21) : l'aperçu montre aussi des exercices complémentaires, non cochés ;
  « l'aperçu de la leçon coche d'avance … les exercices » désigne les exercices principaux, enregistrés si le
  parent ne change rien.

  Contexte:
    Étant donné que Paul est rattaché au profil enfant "Léa" de niveau CE1

  Règle: Une leçon personnelle de maths ne contient jamais de dictée

    # 186.1, 186.7, 186.15 : le texte du retour du parent (issue #186)
    Scénario: Le texte de maths sur la classe des mille donne un tableau de numération, pas une dictée
      Quand Paul prépare une leçon pour Léa en classe CM1 en matière « Mathématiques » à partir du texte « Chiffres et nombres, Classe des mille, Centaines de mille, Dizaines de mille, Unités de mille »
      Alors l'aperçu de la leçon a pour titre « Numération : Chiffres et nombres, Classe des mille, Centaines de mille… »
      Et l'aperçu de la leçon indique « CM1 · Mathématiques · préparée sans IA »
      Et l'aperçu de la leçon montre une section du programme de mathématiques qui couvre le CM1
      Et l'aperçu de la leçon coche d'avance, et seulement eux, les exercices :
        | exercice                | titre                          |
        | Ranger dans les maisons | Chaque chiffre dans sa maison  |
        | Bulles-réponses         | Le chiffre des…                |

    # 186.2, 186.9, 186.13 : la même liste donne une dictée en français (#39)
    Scénario: En maths, une liste de mots ne devient pas une dictée
      Quand Paul prépare une leçon pour Léa en matière « Mathématiques » à partir du texte « chaton, maison, poisson, garçon »
      Alors Paul est informé « Pour l'instant, une leçon de maths se prépare seulement à partir d'un texte sur le tableau de numération. Pour une autre notion, ton enfant trouve les leçons de maths dans « Toutes les leçons ». »
      Et aucune leçon préparée n'est proposée à l'enregistrement

  Règle: Un texte sur la numération fait ranger chaque chiffre dans la maison de son rang et demander « le chiffre des… », avec les rangs de la classe choisie

    # 186.5, 186.14 : sans nombre dans le texte, deux nombres fixes du niveau
    Plan du Scénario: En <classe>, l'exercice « Chaque chiffre dans sa maison » a une maison par rang de la classe
      Étant donné que Paul a créé pour Léa une leçon personnelle en classe <classe> en matière « Mathématiques » à partir du texte « tableau de numération, unités, dizaines, centaines »
      Quand Léa commence l'exercice « Chaque chiffre dans sa maison » de la leçon « Numération : tableau de numération, unités, dizaines… »
      Alors Léa voit les maisons <maisons>, et <étiquettes> étiquettes à poser

      Exemples:
        | classe | maisons                                                                                                   | étiquettes |
        | CP     | « dizaines » et « unités »                                                                                | 4          |
        | CE1    | « centaines », « dizaines » et « unités »                                                                 | 6          |
        | CE2    | « unités de mille », « centaines », « dizaines » et « unités »                                            | 8          |
        | CM1    | « centaines de mille », « dizaines de mille », « unités de mille », « centaines », « dizaines » et « unités » | 12         |

    # 186.6 : les nombres écrits par le parent sont ceux de l'exercice
    Scénario: Chaque chiffre d'un nombre écrit par le parent se range dans la maison de son rang
      Étant donné que Paul a créé pour Léa une leçon personnelle en matière « Mathématiques » à partir du texte « chiffre des centaines, chiffre des dizaines, chiffre des unités, 472, 358 »
      Et que Léa joue l'exercice « Chaque chiffre dans sa maison » de la leçon « Numération : chiffre des centaines, chiffre des dizaines, chiffre des unités… »
      Quand Léa pose l'étiquette « le 4 de 472 » dans la maison « centaines »
      Alors l'étiquette « le 4 de 472 » reste dans la maison « centaines »

    # 186.6, 186.7, 186.18 : la réponse et deux autres chiffres du même nombre
    Scénario: « Le chiffre des… » propose le chiffre du rang demandé et deux autres chiffres du même nombre
      Étant donné que Paul a créé pour Léa une leçon personnelle en matière « Mathématiques » à partir du texte « chiffre des centaines, chiffre des dizaines, chiffre des unités, 472, 358 »
      Et que Léa joue l'exercice « Le chiffre des… » de la leçon « Numération : chiffre des centaines, chiffre des dizaines, chiffre des unités… »
      Quand la question « Dans 472, quel est le chiffre des dizaines ? » s'affiche
      Alors Léa voit les choix « 4 », « 7 » et « 2 »

  Règle: Un texte de maths que les générateurs locaux ne savent pas traiter est refusé avec un message clair au parent

    # 186.1, 186.2, 186.13 : doubles et moitiés, tables de multiplication : plus tard (#40)
    Plan du Scénario: Un texte de maths sur une autre notion que le tableau de numération est refusé
      Quand Paul prépare une leçon pour Léa en matière « Mathématiques » à partir du texte « <texte> »
      Alors Paul est informé « Pour l'instant, une leçon de maths se prépare seulement à partir d'un texte sur le tableau de numération. Pour une autre notion, ton enfant trouve les leçons de maths dans « Toutes les leçons ». »
      Et aucune leçon préparée n'est proposée à l'enregistrement

      Exemples:
        | texte                                                                                 |
        | les doubles et les moitiés                                                            |
        | Je connais la table de 2. Je connais la table de 5. Je sais compter de 10 en 10.      |

  Règle: Hors maths, le choix du parent est respecté et la forme du texte décide comme dans #39 ; sans matière choisie, un texte sur la numération donne une leçon de maths

    # 186.8
    Scénario: Sans matière choisie, un texte sur la numération donne une leçon de maths
      Quand Paul prépare une leçon pour Léa en classe CM1 à partir du texte « Chiffres et nombres, Classe des mille, Centaines de mille, Dizaines de mille, Unités de mille »
      Alors l'aperçu de la leçon indique « CM1 · Mathématiques · préparée sans IA »
      Et l'aperçu de la leçon a pour titre « Numération : Chiffres et nombres, Classe des mille, Centaines de mille… »

    # 186.4 : « dizaine » seul ne compte que si la matière est Mathématiques
    Scénario: Un texte de français qui parle d'une dizaine d'oiseaux reste une leçon de français
      Quand Paul prépare une leçon pour Léa à partir de ce texte :
        """
        Une dizaine d'oiseaux se posent sur le grand arbre du jardin. Ils chantent dès le lever du soleil. Puis ils s'envolent vers la rivière pour boire.
        """
      Alors l'aperçu de la leçon indique « CE1 · Français · préparée sans IA »
      Et l'aperçu de la leçon coche d'avance, et seulement eux, les exercices :
        | exercice              | titre             |
        | Texte à trous         | Les mots envolés  |
        | Remettre dans l'ordre | Dans l'ordre      |

    # 186.8 : le choix du parent prime, comportement de #39 inchangé
    Scénario: Avec la matière Français choisie, le texte sur la classe des mille garde le comportement de #39
      Quand Paul prépare une leçon pour Léa en matière « Français » à partir du texte « Chiffres et nombres, Classe des mille, Centaines de mille, Dizaines de mille, Unités de mille »
      Alors l'aperçu de la leçon indique « CE1 · Français · préparée sans IA »
      Et l'aperçu de la leçon a pour titre « Dictée : Chiffres et nombres, Classe des mille, Centaines de mille… »

  Règle: Le serveur refait la même leçon que l'aperçu et ne crée jamais une leçon de maths avec une dictée

    # 186.10, 186.17
    Scénario: La leçon de numération enregistrée est celle de l'aperçu
      Étant donné que Paul a préparé une leçon pour Léa en matière « Mathématiques » à partir du texte « chiffre des centaines, chiffre des dizaines, chiffre des unités, 472, 358 »
      Quand Paul enregistre la leçon préparée
      Alors « Mes leçons » montre, et seulement elles :
        | leçon                                                                         | enfant | description                                               |
        | Numération : chiffre des centaines, chiffre des dizaines, chiffre des unités… | Léa    | CE1 · Mathématiques · Ranger dans les maisons, Bulles-réponses |

    # 186.10, 186.17 : sans passer par l'aperçu, le serveur prépare lui-même et refuse
    Scénario: Le serveur refuse de créer une leçon de maths à partir d'une liste de mots
      Étant donné que Paul est connecté sur la tablette
      Quand Paul tente de créer pour Léa, sans aperçu, une leçon personnelle en matière « Mathématiques » à partir du texte « chaton, maison, poisson, garçon »
      Alors la création est refusée avec le message « Pour l'instant, une leçon de maths se prépare seulement à partir d'un texte sur le tableau de numération. Pour une autre notion, ton enfant trouve les leçons de maths dans « Toutes les leçons ». »
      Et « Mes leçons » de Paul ne montre aucune leçon

    # Le domaine tourne dans le navigateur : l'aperçu ne dépend pas du réseau
    Scénario: Sans réseau, l'aperçu d'une leçon de numération se prépare quand même
      Étant donné que le réseau est coupé
      Quand Paul prépare une leçon pour Léa en matière « Mathématiques » à partir du texte « chiffre des centaines, chiffre des dizaines, chiffre des unités, 472, 358 »
      Alors l'aperçu de la leçon a pour titre « Numération : chiffre des centaines, chiffre des dizaines, chiffre des unités… »
