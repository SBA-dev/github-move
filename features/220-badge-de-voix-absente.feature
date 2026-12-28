# language: fr
@issue-220
Fonctionnalité: Sans voix sur l'appareil, un petit badge discret au lieu d'un bandeau qui cache mes choix
  En tant qu'enfant
  Quand l'appareil ne peut pas me lire les phrases
  Je veux continuer à voir toutes mes bulles
  Afin de jouer sans que l'écran saute

  Vocabulaire et conventions des scénarios :
  - « le badge de voix absente » : le petit bouton rond, près de la bulle du personnage guide, qui remplace le
    bandeau jaune du message de voix bloquée et du message de voix indisponible (glossaire, #220). Le toucher ouvre le
    message (pour le parent) ; le toucher encore le referme.
  - Le message lui-même ne change pas, ni sa règle (un seul à la fois, jusqu'à la fin de la voix bloquée ou de la voix
    indisponible) : seule sa forme change. Il est toujours annoncé aux lecteurs d'écran. Dans les scénarios de #7, #79
    et #182, « Léa voit le message … » se lit donc : le message est annoncé dans la zone du badge (décision 220.3).
  - « aucune bulle ni la barre d'action n'a bougé » : la bulle du personnage guide, la question, les bulles de choix et
    la barre d'action sont à la même place, au pixel près, que quand Léa a vu le badge apparaître.
  - Les situations de voix (« l'appareil n'a aucune voix française », « le navigateur bloque la voix », phrases
    enregistrées ou non) sont celles de #7, #15 et #182.

  Règle: Le badge de voix absente remplace le bandeau : le message reste replié tant qu'on ne touche pas le badge

    Scénario: Sans MP3 ni voix française, Léa voit le badge près de la bulle de Noisette, et le message reste replié
      Étant donné que l'appareil n'a aucune voix française
      Et que la question « Combien font 218 + 48 ? » n'est pas une phrase enregistrée
      Et que Léa a un profil enfant préparé de niveau CE2 dans l'univers « Animaux de la forêt »
      Quand la question « Combien font 218 + 48 ? » s'affiche
      Alors Léa voit le badge de voix absente près de la bulle de Noisette
      Et le message de voix indisponible est replié
      Et les lecteurs d'écran entendent « Noisette ne peut pas lire cette phrase sur cet appareil. Lis-la avec un adulte, ou touche « Réécouter » plus tard. »

    Scénario: Toucher le badge ouvre le message sans déplacer les bulles, le toucher encore le referme
      Étant donné que l'appareil n'a aucune voix française
      Et que la question « Combien font 218 + 48 ? » n'est pas une phrase enregistrée
      Et que Léa a un profil enfant préparé de niveau CE2 dans l'univers « Animaux de la forêt »
      Et que la question « Combien font 218 + 48 ? » s'affiche
      Et que Léa voit le badge de voix absente près de la bulle de Noisette
      Quand Léa touche le badge de voix absente
      Alors Léa lit le message « Noisette ne peut pas lire cette phrase sur cet appareil. Lis-la avec un adulte, ou touche « Réécouter » plus tard. »
      Et aucune bulle ni la barre d'action n'a bougé
      Quand Léa touche encore le badge de voix absente
      Alors le message de voix indisponible est replié

    Scénario: Sans voix française, toutes les bulles et la barre d'action restent visibles sans défiler
      Étant donné que l'appareil n'a aucune voix française
      Et que la question « Combien font 218 + 48 ? » n'est pas une phrase enregistrée
      Et que Léa a un profil enfant préparé de niveau CE2 dans l'univers « Animaux de la forêt »
      Quand la question « Combien font 218 + 48 ? » s'affiche
      Alors Léa voit le badge de voix absente près de la bulle de Noisette
      Et la question, toutes les bulles de choix et la barre d'action sont visibles sans défiler
      Et le badge de voix absente se touche du doigt sur au moins 44 px
      Et la page tient dans la largeur de l'écran

    Scénario: Quand le badge disparaît, rien ne bouge
      Étant donné que l'appareil n'a aucune voix française
      Et que la question « Combien font 218 + 48 ? » n'est pas une phrase enregistrée
      Et que Léa a un profil enfant préparé de niveau CE2 dans l'univers « Animaux de la forêt »
      Et que la question « Combien font 218 + 48 ? » s'affiche
      Et que Léa voit le badge de voix absente près de la bulle de Noisette
      Quand Léa passe en Muet
      Alors Léa ne voit plus le badge de voix absente
      Et aucune bulle ni la barre d'action n'a bougé

    Scénario: Sans aucune voix, toucher le haut-parleur d'un choix ne fait pas sauter l'écran
      Étant donné que l'appareil n'a aucune voix française
      Et que la question « Combien font 218 + 48 ? » n'est pas une phrase enregistrée
      Et que Léa a un profil enfant préparé de niveau CE2 dans l'univers « Animaux de la forêt »
      Et que la question « Combien font 218 + 48 ? » s'affiche
      Et que Léa voit le badge de voix absente près de la bulle de Noisette
      Quand Léa touche le haut-parleur du choix « 266 »
      Alors Léa voit un seul badge de voix absente
      Et aucune bulle ni la barre d'action n'a bougé

  Règle: La voix bloquée prend la même forme

    Scénario: Quand le navigateur bloque la voix, le badge remplace le message de voix bloquée
      Étant donné que Léa a un profil enfant préparé de niveau CP dans l'univers « Animaux de la forêt »
      Et que la phrase « Combien font 3 plus 4 ? » est une phrase enregistrée
      Et que le navigateur bloque la voix
      Et que Léa joue la question de test « Combien font 3 + 4 ? »
      Quand la question « Combien font 3 + 4 ? » s'affiche
      Alors Léa voit le badge de voix absente près de la bulle de Noisette
      Et le message de voix bloquée est replié
      Quand Léa touche le badge de voix absente
      Alors Léa lit le message « La voix de Noisette est bloquée par ce navigateur. Touche « Réécouter » pour réessayer, ou lis avec un adulte. »

  Règle: Hors séance, le badge remplace aussi le bandeau (décision 220.1)

    Scénario: Sur la page de la leçon, le badge remplace le message de voix indisponible
      Étant donné que l'appareil n'a aucune voix française
      Et qu'aucune phrase de la leçon de test n'est une phrase enregistrée
      Quand Léa ouvre la page de la leçon de test
      Alors Léa voit le badge de voix absente
      Et le message de voix indisponible est replié
      Quand Léa touche le badge de voix absente
      Alors Léa lit le message « Noisette ne peut pas lire cette phrase sur cet appareil. Lis-la avec un adulte, ou touche « Réécouter » plus tard. »
