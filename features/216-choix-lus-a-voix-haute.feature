# language: fr
@issue-216
Fonctionnalité: Les choix sont lus à voix haute
  En tant qu'enfant de CP ou de CE1
  Je veux entendre chaque choix, et pouvoir le réentendre d'un toucher
  Afin de répondre à ce que je comprends et non à ce que j'arrive à déchiffrer

  Décision du PO (épopée #214, 27/12/2026) : « tout lire à voix haute » est activé par défaut au CP et au CE1, et
  reste désactivé par défaut à partir du CE2. Ce défaut s'applique à la création du profil : la case est cochée
  d'avance dans le formulaire « Ajouter un enfant », sous les yeux du parent, qui peut la décocher. Les profils déjà
  enregistrés gardent leur réglage : aucune donnée existante n'est réécrite (décision #216.1).
  La lecture des choix après la question, avec ce réglage, est déjà décrite dans #17 et #12.
  Leçons utilisées : la question de test « Combien font 3 + 4 ? » (choix « 6 », « 7 », « 8 » et « 9 », de réponse
  « 7 ») et « Les syllabes » (fr-cp-syllabes, exercice ordre « Le mot en morceaux » : « do », « mi », « no »).

  Règle: Au CP et au CE1, « tout lire à voix haute » est coché d'avance à la création du profil, tant que le parent n'y a pas touché

    Scénario: Un profil de CP créé sans toucher aux réglages lit tout à voix haute
      Étant donné que Paul a créé le profil enfant "Léa" de niveau CP sans changer ses réglages
      Et que Paul est dans l'espace parent
      Quand Paul ouvre les réglages de Léa
      Alors les réglages de Léa indiquent « tout lire à voix haute » : « oui »

    Plan du Scénario: Au <classe>, la case « Tout lire à voix haute » est <état> d'avance
      Étant donné que Paul est dans l'espace parent
      Quand Paul choisit la classe « <classe> » pour le nouvel enfant
      Alors la case « Tout lire à voix haute » du nouvel enfant est <état>

      Exemples:
        | classe | état    |
        | CP     | cochée  |
        | CE1    | cochée  |
        | CE2    | décochée |
        | CM2    | décochée |

    Scénario: Une case décochée par le parent reste décochée quand il change de classe
      Étant donné que Paul est dans l'espace parent
      Et que Paul a décoché « Tout lire à voix haute » pour le nouvel enfant de CP
      Quand Paul choisit la classe « CE1 » pour le nouvel enfant
      Alors la case « Tout lire à voix haute » du nouvel enfant est décochée

    Scénario: Le parent peut créer un profil de CP sans « tout lire à voix haute »
      Étant donné que Paul est connecté sur la tablette
      Quand Paul crée le profil enfant "Léa" de niveau CP en réglant « tout lire à voix haute » sur « non »
      Alors les réglages de Léa indiquent « tout lire à voix haute » : « non »

    Scénario: Un profil qui change de classe garde son réglage
      Étant donné que Paul est rattaché au profil enfant de Léa
      Et que le réglage « tout lire à voix haute » de Léa est sur « oui »
      Et que Paul a changé sur la tablette le niveau du profil enfant de Léa en CE2
      Quand Paul ouvre les réglages de Léa
      Alors les réglages de Léa indiquent « tout lire à voix haute » : « oui »

  Règle: Chaque bulle a son haut-parleur, qui relit ce choix seul sans y répondre, à toutes les classes

    Contexte:
      Étant donné que Léa a un profil enfant préparé de niveau CP dans l'univers « Animaux de la forêt »

    Scénario: Chaque bulle a son haut-parleur, même sans « tout lire à voix haute »
      Étant donné que Paul a réglé « tout lire à voix haute » sur « non » pour Léa
      Et que Léa joue la question de test « Combien font 3 + 4 ? »
      Quand la question « Combien font 3 + 4 ? » s'affiche
      Alors chacun des choix « 6 », « 7 », « 8 » et « 9 » a son haut-parleur

    Scénario: Toucher le haut-parleur d'une bulle lit ce choix seul, sans répondre
      Étant donné que Léa joue la question de test « Combien font 3 + 4 ? »
      Et que la question « Combien font 3 + 4 ? » s'affiche
      Quand Léa touche le haut-parleur du choix « 8 »
      Alors Léa entend ensuite Noisette dire « 8 »
      Et la question « Combien font 3 + 4 ? » attend encore sa réponse

    Scénario: En Muet, le haut-parleur d'une bulle ne fait rien lire
      Étant donné que la tablette est en Muet
      Et que Léa joue la question de test « Combien font 3 + 4 ? »
      Et que la question « Combien font 3 + 4 ? » s'affiche
      Quand Léa touche le haut-parleur du choix « 8 »
      Alors Léa n'entend rien
      Et la question « Combien font 3 + 4 ? » attend encore sa réponse

    Scénario: Le haut-parleur et sa bulle sont deux cibles d'au moins 44 px, qui tiennent dans un petit écran
      Étant donné que Léa joue la question de test « Combien font 3 + 4 ? »
      Quand la question « Combien font 3 + 4 ? » s'affiche
      Alors chaque haut-parleur et sa bulle se touchent du doigt sur au moins 44 px, sans se chevaucher
      Et la page tient dans la largeur de l'écran

  Règle: Chaque étiquette à poser a son haut-parleur, qui la relit sans la poser

    Contexte:
      Étant donné que Léa a un profil enfant préparé de niveau CP dans l'univers « Animaux de la forêt »

    Scénario: Toucher le haut-parleur d'une étiquette la lit seule, sans la poser
      Étant donné que Léa joue seulement l'exercice « Le mot en morceaux » de la leçon « Les syllabes »
      Quand Léa touche le haut-parleur de l'étiquette « mi »
      Alors Léa entend ensuite Noisette dire « mi »
      Et l'étiquette « mi » attend encore d'être posée
