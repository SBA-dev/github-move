# Story #218 : pendant la séance, je vois mon chemin avancer, sans chiffres à lire

Contexte : **Apprentissage** (écran de séance de leçon, barre du haut livrée par #183). Épopée #214, vague 1.
Taille **M** : 4 règles d'interface dans un contexte existant, aucune donnée enregistrée, aucun changement du domaine ;
un mot d'interface nouveau (« chemin de la séance », entré au glossaire `(à valider)`).

## Objectif

Un enfant de CP ne lit pas « 2 / 15 » ni un trait très fin. Dans la barre du haut de la séance, l'avancement de la
séance se dessine en **pas sur un chemin** : un pas par question de la séance, rempli quand la question est réussie.
La règle de l'avancement ne change pas (glossaire « Avancement de la séance ») : seul son dessin change.

## Règles et scénarios (`features/218-chemin-de-la-seance.feature`)

1. **Le chemin remplace la barre et le compteur** : un pas par question, les pas faits pleins, le prochain pas marqué ;
   aucun chiffre à lire dans la barre du haut ; les lecteurs d'écran trouvent toujours la barre de progression et
   lisent « 2 sur 15 ».
2. **Une question réussie remplit le pas suivant**, qui brille un instant (l'éclat passe du compteur au pas) ;
   **une erreur ne fait jamais reculer le chemin**.
3. **Le chemin prend la couleur de l'univers** de l'enfant (jetons `--principale` / `--principale-foncee`).
4. **Accessibilité** : avec les mouvements réduits, le pas se remplit d'un coup, sans éclat ; sur 360 px en mode dys,
   la séance la plus longue de la bibliothèque (32 questions, « Additions avec les centaines ») tient sur une ligne,
   sans défilement horizontal.

Règle pure du front (testée par `Deno.test`) : `src/seance/chemin-de-la-seance.ts`, `pasDuChemin(avancement)` donne
l'état de chaque pas (`fait`, `prochain`, `a-faire`) à partir de l'`Avancement` du domaine.

### Scénarios existants réécrits

- #183 : « Léa voit le compteur « 0 / 15 » sous la barre de progression » devient « Léa voit 0 pas faits sur les
  15 pas du chemin » ; « un éclat brille sur le compteur » devient « le pas gagné brille » ; l'exemple des mouvements
  réduits lit le chemin au lieu du compteur.
- #97 : « la barre de progression avance, avec un éclat sur le compteur » devient « le chemin avance d'un pas, qui
  brille ».
- Les autres phrases (« la barre de progression n'avance pas », « avance d'un coup, sans éclat ») gardent leur texte :
  la barre de progression reste le rôle lu par les lecteurs d'écran ; seule l'implémentation des steps change.

## Hors périmètre

- Test de départ, révision et défi gardent leur présentation (`RecipientDeProgression`), comme pour #183 (183.1).
- L'en-tête compact et le dock de l'accueil (#184) : le chemin est dans la barre du haut de la séance, pas dans le dock.

## Décisions de l'agent (révisables par le PO)

| # | Question | Réponse | Raison |
|---|---|---|---|
| 218.1 | Chemin de pas ou bocal : une forme pour tous, ou une par univers ? | **Une seule forme, le chemin de pas, pour tous les univers**, dessinée dans la couleur de l'univers. | La plus simple et la plus proche de l'existant : le parcours est déjà un sentier ; un pas par question montre ce qui reste, ce qu'un bocal ne montre pas ; aucun dessin nouveau par univers à faire vérifier. |
| 218.2 | Les chiffres restent-ils visibles quelque part ? | **Non** dans la barre du haut ; le nombre reste annoncé aux lecteurs d'écran (`aria-valuetext` « 2 sur 15 »). | Demande de l'issue (« sans chiffres à lire »). |
| 218.3 | Que devient l'éclat du compteur (#183, #97) ? | **Il passe au pas qui vient d'être gagné** (600 ms), jamais avec les mouvements réduits. | Garde le retour de #97 sans ajouter de mouvement nouveau. |
| 218.4 | Faut-il marquer le prochain pas ? | **Oui, d'un contour plus épais, sans animation qui clignote.** | Montre où l'on va sans pression ; aucun mouvement permanent. |
| 218.5 | Séances très longues (jusqu'à 32 questions) ? | **Les pas rétrécissent pour tenir sur une ligne** (jamais deux lignes, jamais de regroupement). | La barre du haut reste basse ; la règle « un pas par question » reste lisible. |
| 218.6 | Faut-il un repère d'arrivée (drapeau, cabane) au bout du chemin ? | **Non** dans cette story. | Aucun dessin nouveau à faire vérifier ; « fanion » désigne déjà le grand défi sur le parcours. |

## Garde-fous (skill `gamification`, section 5)

Rien ne recule ni ne se perd (le chemin ne compte que les questions réussies) ; aucun compte à rebours ; aucune
comparaison entre enfants ; aucun achat ; aucune récompense au hasard ; pas de temps d'écran. Aucun texte, son ni
dessin figuratif nouveau pour l'enfant : des pas en forme de galets, dans la couleur de l'univers.

## Termes

- **Chemin de la séance** `(à valider)` : ajouté au glossaire (interface de l'Avancement de la séance).
