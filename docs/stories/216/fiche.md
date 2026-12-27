# Fiche de la story #216 : les choix sont lus à voix haute

Contextes : **Famille** (réglages du profil), **Apprentissage** (écran de séance : bulles et étiquettes), **Voix**.
Épopée #214, vague 1. Scénarios : `features/216-choix-lus-a-voix-haute.feature`. Taille : **M** (4 règles dans des
contextes existants, aucune nouvelle donnée enregistrée, aucune migration).

## Objectif

En tant qu'enfant de CP ou de CE1, je veux entendre chaque choix, et pouvoir le réentendre d'un toucher, afin de
répondre à ce que je comprends et non à ce que j'arrive à déchiffrer.

## Règles

| # | Règle | Où |
|---|---|---|
| R1 | Le réglage « tout lire à voix haute » **par défaut** dépend de la classe : oui au CP et au CE1, non à partir du CE2 | domaine Famille : `Reglages.parDefautPour(niveau)` |
| R2 | À la création d'un profil, la case « Tout lire à voix haute » suit la classe choisie **tant que le parent n'y a pas touché** ; une fois touchée, elle garde le choix du parent. À la modification d'un profil, elle ne suit jamais la classe | formulaire « Ajouter un enfant » (`FormulaireDeProfil`) |
| R3 | Chaque bulle de choix a son **haut-parleur**, à toutes les classes et quel que soit le réglage : le toucher relit ce choix seul (la voix en cours s'arrête), sans répondre ; Muet coupe aussi cette lecture | `ChoixDeLaQuestion` (séance, révision, test de départ, défi, calcul, horloge) |
| R4 | Chaque étiquette à poser a son haut-parleur, qui la relit sans la poser | `ExerciceAEtiquettes` (classer, ordre) |

Accessibilité : le haut-parleur est un bouton distinct de la bulle, de 44 px, nommé « Écouter « <choix> » » ; il est
caché (sans changer la mise en page) une fois la question réussie ; les bulles gardent une largeur commune qui laisse
la place du haut-parleur à 360 px.

## Décisions de l'agent (révisables par le PO)

1. **Données existantes (RGPD)** : *le défaut « oui au CP et au CE1 » s'applique-t-il aux profils déjà enregistrés ?*
   **Non.** Aucune donnée n'est réécrite : la colonne `tout_lire_a_voix_haute` garde son défaut `false` et les profils
   existants gardent la valeur enregistrée (on ne peut pas distinguer un « non » choisi par le parent d'un « non » par
   défaut). Le défaut selon la classe s'applique **à la création**, case cochée d'avance sous les yeux du parent, qui
   la voit et peut la décocher avant d'enregistrer. *Raison* : la voie la plus prudente, sans transformation de
   données ; un parent d'un enfant de CP déjà inscrit peut cocher la case dans l'Espace parent.
2. **Question 1 du cadrage** : *un profil qui passe du CE1 au CE2 garde-t-il le réglage ?* **Oui** : le formulaire de
   modification ne fait jamais suivre la case à la classe (option recommandée de l'issue).
3. **Question 2 du cadrage** : *les choix lus utilisent-ils les MP3 pré-générés (#213, décision 0044) ?* **Oui** :
   le haut-parleur passe par la même lecture que le reste (`voix.lire`), qui prend la phrase enregistrée quand elle
   existe et se replie sur la synthèse vocale sinon. Rien de nouveau à générer.
4. **Serveur** : l'Edge Function `creer-profil-enfant` enregistre ce que le formulaire envoie, comme avant ; quand un
   appel n'envoie aucun réglage, elle garde le défaut `non`. *Raison* : l'application envoie toujours les cinq
   réglages ; changer le défaut du serveur demanderait un redéploiement des fonctions (action réservée au PO en
   production) sans rien changer pour l'enfant.
5. **Horloge** : le haut-parleur d'une heure proposée dit l'heure comme le personnage guide la dit (« trois heures et
   quart »), pas son écriture (« 3 h 15 ») : le domaine expose les heures dites avec les choix.
6. **Tous les types de bulles**, y compris les exercices de sons au CP (« Quel son entends-tu ? ») et l'écoute
   d'anglais, ont leur haut-parleur, comme le demande l'issue. Point à surveiller à l'essai avec des enfants : dans un
   exercice de sons, entendre « ou » aide à associer la lettre et le son ; si le PO juge que cela donne la réponse,
   une story de suivi pourra retirer le haut-parleur de ces seuls exercices.
7. **Scénarios de #12** : les deux scénarios « valeurs par défaut » de #12 créaient Léa au **CE1** ; ils passent au
   **CE2**, où le défaut reste « non » (la règle par défaut de #12 est inchangée à partir du CE2 ; le CP et le CE1
   sont décrits ici).
8. **Le haut-parleur est un geste de l'enfant** : en séance, en révision et au test de départ, le toucher met fin à
   ce qui se dit (consigne, liste des choix, encouragement), comme toucher une bulle, puis lit ce seul choix ; la
   suite de la consigne n'est pas reprise (l'enfant peut la réécouter avec « Réécouter »).
9. **Vocabulaire** : « haut-parleur d'un choix » entre au glossaire, marqué *(à valider)*.

## Hors périmètre

- Une image dans les bulles (#240, question (a) au PO).
- Le badge discret « sans voix sur l'appareil » (#220).
