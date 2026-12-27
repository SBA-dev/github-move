# Fiche : story #217, chaque matière a sa couleur et son dessin

Contexte : **front (écrans de l'enfant)**, données du **Catalogue pédagogique** (code de matière). Épopée #214, vague 1.
Taille : **M** (4 règles d'affichage dans des contextes existants, aucun terme métier nouveau du domaine, aucune
donnée enregistrée, aucune migration).

## Objectif

En tant qu'**enfant**, je veux reconnaître une matière à sa couleur et à son dessin, afin de trouver ce que je
cherche même si je lis encore peu.

## Règles

| # | Règle | Scénarios |
|---|---|---|
| R1 | Chaque matière a un **pictogramme de matière** (dessin SVG maison, pas d'emoji) et une **couleur de matière** (jetons `--matiere-*` de `src/styles.css`) | tous |
| R2 | Le pictogramme et la couleur apparaissent sur les écrans de l'enfant : tuiles de matière et leçon du jour de l'accueil, onglets et titre de « Mon parcours », leçons de « Toutes les leçons », page de la leçon, pastilles de badge | `features/29-aujourd-hui.feature` (règle #217), `features/25-parcours-par-matiere.feature`, `features/31-badges.feature` (plan 31.8) |
| R3 | La couleur ne porte jamais seule l'information : le pictogramme et le nom de la matière l'accompagnent toujours ; le pictogramme est décoratif (`aria-hidden`), les lecteurs d'écran lisent le nom | « Chaque tuile de matière… », « … lisent le nom de chaque matière, sans son dessin » |
| R4 | Contraste suffisant, dans tous les univers : le dessin blanc et crème sur la couleur de matière, et la couleur de matière sur la surface blanche des cartes, atteignent au moins 4,5:1 | `src/matieres/couleurs-des-matieres_test.ts` ; plan « Dans l'univers… la couleur des maths reste la même » |

Accessibilité : rien n'est animé (rien à couper en mouvements réduits) ; aucun texte nouveau à lire ; 360 px sans
défilement horizontal ; les cibles restent celles d'avant (au moins 44 px).

## Pictogrammes (planche : à valider par le PO avant le merge)

| Matière | Dessin |
|---|---|
| Français | un livre ouvert et ses lignes |
| Maths | un boulier à trois tringles de perles |
| Sciences | une loupe sur une feuille |
| Histoire-géo | une tour de château et son fanion |
| Anglais | deux bulles de dialogue |
| Vivre ensemble | deux amis souriants et un cœur |

Chacun sur un disque de la couleur de sa matière, dégradé clair en haut à gauche, contour brun `#5B3A22`
(style de `.claude/skills/illustration/`). Aucun texte dans le dessin. Relu contre la règle absolue des contenus
pour les enfants : rien de violent, d'effrayant ni de stéréotypé ; les deux amis ont des traits doux et semblables,
avec deux couleurs de peau.

## Glossaire

Deux termes d'interface ajoutés `(à valider)` : **Pictogramme de matière**, **Couleur de matière**.

## Décisions de l'agent (révisables par le PO)

| # | Question | Réponse | Raison |
|---|---|---|---|
| 217.1 | Les couleurs de matière restent-elles les mêmes dans tous les univers, ou se teintent-elles de la palette de l'univers ? | **Les mêmes dans tous les univers.** | Plus simple, plus proche de l'existant (jetons communs de `:root`) ; l'enfant qui change d'univers retrouve ses repères ; contraste vérifié une fois pour toutes. |
| 217.2 | Quel dessin pour chaque matière ? | Ceux du tableau ci-dessus. | Objets que les enfants associent à la matière, lisibles à 28 px, sans texte ni symbole à lire. La planche attend la validation du PO (définition de « terminé »). |
| 217.3 | Le pictogramme est-il lu à voix haute ? | Non : il est décoratif, le nom de la matière reste écrit et lu. | Pas de double lecture ; la règle « la couleur ne porte jamais seule l'information » est tenue par le nom. |
| 217.4 | Les pastilles de badge gardent-elles leur signe écrit (« Aa », « 1+2 »…) ? | Non : le pictogramme le remplace, le nom du badge reste écrit. | Un seul repère par matière, partout ; le signe écrit demandait de lire. |
| 217.5 | Où mettre la couleur sur une tuile ou une leçon ? | Une bordure gauche épaisse dans la couleur de matière, et le pictogramme ; le fond reste blanc. | Le texte garde son contraste actuel ; ajout localisé dans `styles.css`. |
| 217.6 | La carte des compétences de l'Espace parent prend-elle les pictogrammes ? | Non, hors périmètre. | L'issue vise les écrans de l'enfant ; les écrans du parent restent sobres (#96). |
| 217.7 | Les captures de référence `@visuel` de #96 (accueil, « Mon parcours ») changent-elles dans la PR ? | Non : elles ne sont pas régénérées ici. | Les 4 captures échouent déjà sans #217 (exercice et fin de séance, écrans non touchés : décalages venus d'autres stories et du Chromium du conteneur). Une capture ne change qu'après validation du PO, dans un commit dédié : à faire une fois la planche validée. |
