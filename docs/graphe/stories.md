# Graphe des stories

Mise à jour : 2026-11-09 (fin de la vague 1), par le responsable des équipes seulement (décision 0017). Ajout du 2026-12-27 : section de l'épopée #214, à la demande du PO, hors vague `/graphe`.
Une story ne commence son code que quand **toutes** ses dépendances sont mergées dans `main`. L'état courant (en cours, en revue…) est dans les labels `graphe:*` des issues et dans l'issue `[Coordination des équipes] Vague <k>`, pas ici.

Les dépendances viennent des issues (relevé du 2026-10-24), corrigées par le PO le 2026-10-24. Une dépendance suivie de `?` est une **hypothèse** : le PO la confirme ou l'écarte avant le lancement de la story. Tant qu'elle n'est pas tranchée, elle bloque.

## Livrées

Avant la vague 1 : #5, #6, #7, #8, #10, #11, #12, #15, #16, #17, #18, #19, #23, #24.

Vague 1 (24/10 → 09/11, coordination #64) :
- **beta** : #20, #25, #22, #21, #65, #27, #58, #72, #26, #32, #28, #73, #39, #34, #29, #79, #31, #30, #33, #45 (code et publication) ;
- **épopée #95, leçons plus ludiques** : #96, #97, #99, #98 (98a), #102, #101, #100, #127, #126, #128, #131, #129, #130, #137, #106 (106a à 106h), #158, #161, #168, #163 (163a à 163f), #166, #173 ;
- **outillage et correctifs** : #146, #141, #140, #155, #179, #107, #111, #136, #113, #114, #115, #123.

**En ligne en production** depuis le 07/11 : `5d690d3`. Mergée depuis, pas encore publiée : #173 (`35b1e38`).

## Sorties de la beta

#13, #14 (PO, 25/10) et #38 (cadrée et validée, pas lancée) ne sont pas dans la beta en ligne.

## Ouvertes à la fin de la vague 1

| # | Story | Contexte | Dépend de (ouvertes) | État |
|---|---|---|---|---|
| 182 | Voix en MP3 pré-générés (Piper) | Apprentissage (voix) | à relever | prête à cadrer |
| 183 | Écran de séance : barre du haut et barre d'action | Apprentissage | à relever | prête à cadrer |
| 184 | Hors séance : en-tête compact et dock | transverse | à relever | prête à cadrer |
| 13 | Inviter un second parent | Famille | — | cadrée (lot 2) |
| 14 | Supprimer et exporter un profil | Famille | — | cadrée (lot 2) |
| 38 | Enregistrements de lecture | Accompagnement | — | cadrée et validée |
| 103 | Vérifier le texte du parent (leçons personnelles) | Accompagnement | à relever | à cadrer |
| 104 | Vérifier le prénom saisi par le parent | Famille | à relever | à cadrer |
| 116 à 121 | Épopée #122 : retours depuis l'application | transverse | #116 d'abord | à cadrer |
| 86, 87 | Outillage E2E (environnement par équipe, non-régressions fiables) | outillage | — | à cadrer |
| 45 | Mise en ligne | transverse | — | publiée ; restent au PO M1 et le parent de test de production |

Les dépendances « à relever » se lisent dans les issues au lancement de la vague 2 et se font confirmer par le PO, comme pour la vague 1.

## Graphe de départ de la vague 1 (24/10, gardé pour mémoire)

### Nœuds ouverts au 24/10

Ressources : `base` = migration sur `savanturier-dev` ; `email` = scénarios `@envoi-email` ; `ia` = appel à l'API Claude (clé pas encore fournie, décision de démarrage n°6).

### Beta

| # | Story | Contexte | Dépend de (ouvertes) | Ressources | Niveau |
|---|---|---|---|---|---|
| 13 | Inviter un second parent | Famille | — | base, email | 0 |
| 14 | Supprimer et exporter un profil | Famille | — | base | 0 |
| 19 | Dictée, conjugaison | Apprentissage | — | — | 0 |
| 20 | Calcul, fluence, addition posée | Apprentissage | — | base | 0 |
| 22 | Mémoriser une poésie | Apprentissage | — | — | 0 |
| 25 | Parcours par matière et verrous | Apprentissage | — | base? | 0 |
| 58 | Retirer la page de démonstration | transverse | — | — | 0 |
| 21 | Boîte, barres | Apprentissage | 20 | — | 1 |
| 26 | Parcours libre et classes d'avant | Apprentissage | 25 | — | 1 |
| 27 | Test de départ | Apprentissage | 25, 20 | base | 1 |
| 65 | Écran « Mes trophées » (nom à trancher) | Motivation | 20 | — | 1 |
| 28 | Révisions des erreurs | Apprentissage | 19, 20, 21, 22, 27 | base | 2 |
| 32 | Cabane | Motivation | 27, 65 | base? | 2 |
| 39 | Leçons personnelles (générateurs locaux) | Accompagnement | 25, 26, 19, 20, 22, 14 | base | 2 |
| 29 | Écran « Aujourd'hui » | Apprentissage | 25, 26, 27, 28 | — | 3 |
| 31 | Badges et compétences | Motivation | 27, 39, 65 | base? | 3 |
| 34 | Suivi et carte des compétences | Accompagnement | 25, 27, 28, 13 | — | 3 |
| 30 | Série | Motivation | 29, 27 | base | 4 |
| 38 | Enregistrements de lecture | Accompagnement | 22, 14, 34 | base | 4 |
| 33 | Épisodes de l'histoire | Motivation | 27, 28, 30, 65 | base | 5 |
| 45 | Mise en ligne | transverse | toute la beta | email, base? | 6 |

#39, #38 et #34 entrent dans la beta (décisions du PO du 2026-10-24).

### Après la beta

| # | Story | Contexte | Dépend de (ouvertes) | Ressources |
|---|---|---|---|---|
| 43 | Traduction des consignes | Accompagnement | — | ia, base? |
| 37 | Mots de la semaine | Accompagnement | 19, 29 | base |
| 35 | Rapport de la semaine | Accompagnement | 34, 28, 30? | base |
| 36 | Devoirs : leçon à faire | Accompagnement | 29, 39? | base |
| 40 | Leçons personnelles avec l'IA | Accompagnement | 39 | ia |
| 41 | Photographier le cahier | Accompagnement | 39, 40 | ia |
| 42 | Audio des poésies | Accompagnement | 22, 39, 14 | base |
| 44 | Hors ligne et synchronisation | transverse | 13, 14, 28?, 30? à 33? | base |
| 46 | Retrait de `app/` | transverse | toutes les autres, 58, 45 | — |

Le **niveau** est la longueur de la plus longue chaîne de dépendances ouvertes : toutes les stories d'un même niveau peuvent avancer en parallèle dès que le niveau précédent qui les concerne est mergé.

## Graphe de la beta

```mermaid
graph LR
  20[#20 calcul] --> 21[#21 boîte, barres]
  20 --> 27[#27 test de départ]
  20 --> 65[#65 Mes trophées]
  25[#25 parcours] --> 26[#26 parcours libre]
  25 --> 27
  19[#19 dictée] --> 28[#28 révisions]
  20 --> 28
  21 --> 28
  22[#22 poésie] --> 28
  27 --> 28
  25 --> 39[#39 leçons personnelles]
  26 --> 39
  19 --> 39
  20 --> 39
  22 --> 39
  14[#14 suppression] --> 39
  27 --> 32[#32 cabane]
  65 --> 32
  27 --> 31[#31 badges]
  39 --> 31
  65 --> 31
  25 --> 29[#29 Aujourd'hui]
  26 --> 29
  27 --> 29
  28 --> 29
  28 --> 34[#34 suivi]
  27 --> 34
  13[#13 second parent] --> 34
  22 --> 38[#38 enregistrements]
  14 --> 38
  34 --> 38
  29 --> 30[#30 série]
  27 --> 30
  30 --> 33[#33 épisodes]
  28 --> 33
  65 --> 33
  58[#58 démonstration]
```

## Chemin critique de la beta

`#20 → #21 → #28 → #29 → #30 → #33 → #45` : 7 stories en série (8 avant les réponses du PO). C'est la durée minimale de la beta, quel que soit le nombre d'équipes. Les stories du chemin critique passent en premier dans chaque vague ; #25 et #27 sont presque aussi critiques (`#25 → #27 → #28`).

## Vague 1 proposée le 24/10 (2 équipes, puis 3)

| Équipe | Story | Pourquoi | Verrous |
|---|---|---|---|
| A | #20 calcul | chemin critique ; ouvre #21, #27, #65 | base |
| B | #25 parcours | ouvre #26, #27, #29, #39 | base? |

En attente d'une place : #19, #22, #14, #13, #58 (niveau 0), puis #21 et #65 dès que #20 est mergée, #26 dès que #25 est mergée, #27 quand les deux le sont.

## Réponses du PO (2026-10-24)

| Question | Réponse | Effet sur le graphe |
|---|---|---|
| #14 dépend-elle de #13 ? | non | #14 passe au niveau 0 |
| #27 dépend-elle de #21 ? | non | #27 ne dépend plus que de #25 et #20 |
| #28 dépend-elle de #27 ? | oui | arête confirmée |
| #31 cite #39 (hors beta) | #31 dépend de #39, et #39 entre dans la beta | #39 dans la beta |
| #45 suppose l'expiration à 30 jours de #38 | #38 entre dans la beta | #38 dans la beta |
| #30 dépend-elle de #27 ? #33 de #30 ? | oui et oui (lecture de la réponse « #30 dépend de #27, #33 de #30 », à corriger si elle est fausse) | arêtes confirmées |
| #38 dépend de #34 : #34 entre aussi dans la beta ? | oui, #38 et #34 entrent dans la beta | #34 dans la beta |
| #34 dépend-elle de #13 ? | oui | arête confirmée |
| Écran « Mes trophées » et type `lecture` sans issue | créer les issues | **#65** créée pour l'écran ; pas d'issue pour `lecture` : le type est déjà livré par #17 (« Lecture : Le petit chat Plume »), et le bouton d'enregistrement qui lui manque est décrit dans #38 |

## Épopée #95 (après la beta), telle que livrée

- #96 → #97 → #98 (98a) ;
- #98 → #130 (train), #126 (bulles), #127 (addition) → #131 (boîte et barres), #128 (claviers), #129 (parchemin) ;
- #96 → #99 → #100 → #137 (grand défi) ;
- #99 → #101 ;
- #96, #102 et #100 → #106 (106a à 106h) → #158, #161, #168 (dessins fixes), #163 (réponse fausse), #166 (musiques) → #173 (musiques de Sports et de Police).

## Épopée #214 : Savanturier plus simple, plus ludique, plus valorisant (analyse du 22/12/2026)

Créée le 27/12/2026 à la demande du PO (« Applique toutes les recommandations »). Toutes les stories ont le label `ludique`. Les deux stories de contenu (#222, #251) sont produites par la session principale (`content:`), hors `/feature`. Les vagues de l'épopée sont celles du rapport, pas des vagues de `/graphe` : le responsable des équipes choisit les stories de chaque vague `/graphe` dans ce tableau.

### Vague 1 de l'épopée : on sait quoi faire

| # | Story | Contexte | Dépend de (ouvertes) |
|---|---|---|---|
| 184 | Hors séance : en-tête compact et dock (navigation en icônes) | transverse | — (déjà ouverte, passe en tête) |
| 215 | Accueil : un seul gros bouton « Jouer », je sais toujours quoi faire | Apprentissage, Motivation (accueil de l'enfant) | #184 |
| 216 | Les choix sont lus à voix haute : au CP et au CE1, je comprends chaque bulle sans savoir bien lire | Apprentissage, Voix, Famille (réglages) | — |
| 217 | Chaque matière a sa couleur et son dessin : je reconnais les maths sans lire | front (tous les écrans de l'enfant), Catalogue | — |
| 218 | Pendant la séance, je vois mon chemin avancer, sans chiffres à lire | Apprentissage (écran de séance) | — |
| 219 | Fin de séance en 3 temps : mes étoiles en grand, puis mes récompenses, puis deux gros boutons | Apprentissage, Motivation (fin de la séance) | — |
| 220 | Sans voix sur l'appareil, un petit badge discret au lieu d'un bandeau qui cache mes choix | Apprentissage, Voix | — |
| 221 | Petites fêtes : objectif du jour atteint, retour après une absence, record battu, erreur corrigée pour de bon | Motivation | #219 |
| 222 | Contenu : les questions ne donnent plus la réponse dans la consigne | contenu (`scripts/lecons/`) | — |
| 223 | Finitions : flèche ← au même endroit, un bouton principal par écran, attente visible et tailles pour la tablette | front (tous les écrans de l'enfant) | #184 |

### Vague 2 de l'épopée : on progresse et on le voit

| # | Story | Contexte | Dépend de (ouvertes) |
|---|---|---|---|
| 224 | « Ça revient » : une question ratée revient en fin d'exercice pour vérifier que j'ai compris | Apprentissage | — |
| 225 | Échauffement : deux questions d'anciennes leçons au début de la séance | Apprentissage | — |
| 226 | Rappel des acquis : une leçon acquise revient à J+14 et J+30, une erreur corrigée à J+21 | Apprentissage (file de révision) | — |
| 227 | Rejouer une leçon me donne de nouvelles questions | Apprentissage, Catalogue | — |
| 228 | Étoiles au taux d'erreurs : une longue leçon ne me pénalise plus | Apprentissage | — |
| 229 | Mes badges rangés en albums, avec un contour argent à 2 étoiles et or à 3 | Motivation | #217 |
| 230 | Badges d'effort : persévérance, curiosité, régularité, sceaux de défi et trophées de matière | Motivation | #229 |
| 231 | Constellation de la semaine : une lumière par jour joué, qui repart chaque lundi sans rien retirer | Motivation | — |
| 232 | Niveaux d'explorateur, barres de matière et « prochain défi » : je vois ma progression | Motivation, Apprentissage (accueil) | #215 |
| 233 | « Mes médailles » en vitrine : ce que j'ai gagné et ce qui m'attend, d'un coup d'œil | Motivation (« Mes médailles ») | #229 |
| 234 | Carte postale du lundi : mon personnage guide me raconte ce que j'ai appris la semaine passée | Motivation, Apprentissage | #231 |
| 235 | Suivi du parent enrichi : mes badges, mes défis et mes jours de la semaine sont visibles par mon parent | Accompagnement (suivi du parent) | #229, #230, #231 |
| 236 | Bravo du parent : mon parent m'envoie un autocollant et mon personnage guide me le dit | Accompagnement, Famille, Motivation | #235, #14 |
| 237 | Jeu de la droite graduée : je place moi-même un nombre, une fraction ou un décimal | Catalogue, Apprentissage (nouveau type d'exercice) | — |
| 238 | Jeu du porte-monnaie : je compose une somme et je rends la monnaie | Catalogue, Apprentissage (nouveau type d'exercice) | — |
| 239 | Jeu de paires : je retrouve les cartes qui vont ensemble | Catalogue, Apprentissage (nouveau type d'exercice) | — |

### Vague 3 de l'épopée : une vraie aventure

| # | Story | Contexte | Dépend de (ouvertes) |
|---|---|---|---|
| 240 | Des images dans les choix et les étiquettes : je touche le dessin du mot, de la forme ou de l'objet | Catalogue, Apprentissage (format des leçons) | question (a) au PO |
| 241 | « Mon parcours » devient une vraie carte : un lieu par partie du parcours, le défi au bout | Apprentissage, Motivation (« Mon parcours ») | #217 |
| 242 | Saisons d'histoire par univers, ouvertes par les défis que je relève | Motivation (histoire) | question (b) au PO |
| 243 | Ma cabane s'agrandit toute l'année | Motivation (cabane) | question (b) au PO |
| 244 | Jeu du quadrillage : je programme le chemin de mon personnage guide | Catalogue, Apprentissage (nouveau type d'exercice) | — |
| 245 | Jeu de la symétrie : je complète la figure, puis je la plie pour vérifier | Catalogue, Apprentissage (nouveau type d'exercice) | — |
| 246 | Jeu de la frise chronologique : je place les cartes à leur époque | Catalogue, Apprentissage (nouveau type d'exercice) | — |
| 247 | Jeu « fabrique le mot » : j'entends un mot et j'assemble ses sons pour l'écrire | Catalogue, Apprentissage, Voix (nouveau type d'exercice) | — |
| 248 | Petites phrases guidées : j'écris ma phrase avec des mots-étiquettes | Catalogue, Apprentissage (nouveau type d'exercice) | — |
| 249 | Questions graduées : la difficulté s'adapte à moi | Catalogue, Apprentissage (adaptation de la difficulté) | #227 |
| 250 | Test de départ adaptatif : il trouve mon niveau sans me compter des leçons jamais posées | Apprentissage (test de départ) | — |
| 251 | Contenu : de l'EMC dans chaque classe et plus de sciences au CP | contenu (`scripts/lecons/`) | — |

Issues déjà ouvertes reliées à l'épopée par un commentaire, sans nouvelle story : #184 (vague 1), #37 et #38 (plus de dictées et de fluences, vague 2), #35 (rapport de la semaine, à articuler avec #235), #192 et #187 (vague 3).

Blocages : #240 attend la réponse du PO à la question (a) (production et vérification des images). #242 et #243 attendent la question (b) (cabane et histoire) ; sans réponse, défaut de l'agent : Noisette amie commune de tous les personnages guides. #236 dépend de #14 (export et suppression du profil) : si #14 n'est pas encore livrée, #236 attend.

```mermaid
graph LR
  184[#184 dock] --> 215[#215 accueil un gros bouton]
  219[#219 fin de séance] --> 221[#221 petites fêtes]
  184[#184 dock] --> 223[#223 finitions]
  217[#217 couleur par matière] --> 229[#229 albums de badges]
  229[#229 albums de badges] --> 230[#230 badges d'effort]
  215[#215 accueil un gros bouton] --> 232[#232 niveaux d'explorateur]
  229[#229 albums de badges] --> 233[#233 vitrine]
  231[#231 constellation] --> 234[#234 carte postale]
  229[#229 albums de badges] --> 235[#235 suivi du parent]
  230[#230 badges d'effort] --> 235[#235 suivi du parent]
  231[#231 constellation] --> 235[#235 suivi du parent]
  235[#235 suivi du parent] --> 236[#236 bravo du parent]
  14[#14 suppression] --> 236[#236 bravo du parent]
  Qa["question (a) au PO"] -.-> 240[#240 images]
  217[#217 couleur par matière] --> 241[#241 carte du parcours]
  Qb["question (b) au PO"] -.-> 242[#242 saisons d'histoire]
  Qb["question (b) au PO"] -.-> 243[#243 cabane]
  227[#227 rejouer] --> 249[#249 questions graduées]
```

Les stories absentes du graphe n'ont aucune dépendance ouverte.

## Questions encore ouvertes

Aucune hypothèse `?` ne reste. Les dépendances de #182, #183, #184, #103, #104 et de l'épopée #122 restent à relever avant la vague 2.

## Scénarios déjà écrits qui attendent une story ouverte

Livrer ces stories rend exécutables des scénarios déjà écrits (tags `@depend-de-<n>`), #13 (1 scénario), #14 (5) et #44 (1). L'équipe qui les livre relance ces scénarios en non-régression. Les scénarios `@hors-beta` attendent le retour de la connexion par e-mail (décision 0019).
