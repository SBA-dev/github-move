# Fiche de la story #222 : les questions ne donnent plus la réponse dans leur énoncé

Contexte : **Catalogue pédagogique** (pipeline de contenu `scripts/`, bibliothèque `app/bibliotheque.json`).
Épopée #214, vague 1. Story de contenu. Taille : **S** (une règle de contrôle du pipeline, aucun terme nouveau,
aucune donnée enregistrée, aucun changement du format des leçons ni du moteur).

## Objectif

En tant qu'enfant, je veux des questions qui me font vraiment réfléchir, afin d'apprendre au lieu de recopier ce qui
est écrit.

## Règle

Le build de la bibliothèque (`python3 scripts/build_bibliotheque.py`) **échoue** si un énoncé donne la réponse :

| Type d'exercice | L'énoncé donne la réponse quand… |
|---|---|
| `bulles`, `lecture`, `ecoute` | la question écrit la bonne réponse (mot ou nombre entier) **et aucun autre choix** |
| `ordre` | la consigne écrit la suite à reconstituer (syllabes collées, ou mots séparés par des espaces) |
| `trous` | le texte écrit un mot attendu **hors de ses trous** |

Une question où la réponse est écrite parce que c'est la notion travaillée est justifiée une par une dans
`EXCEPTIONS_DE_REPONSE_DONNEE` (`scripts/build_bibliotheque.py`). Une exception qui ne correspond plus à aucune
question fait aussi échouer le build. Tests : `scripts/tests/test_reponse_donnee.py`.

Ce qui n'est **pas** signalé, volontairement : une question qui écrit tous les choix (« Dans « Le chat boit du lait »,
quel est le verbe ? » : on cherche le bon mot parmi ceux de la phrase), une phrase à transformer (« Écris à la forme
négative : … »), une dictée (le mot dicté n'est jamais affiché, #19), la question d'une lecture qui porte sur le
texte lu.

## Questions modifiées (relecture du PO)

| Leçon | Avant | Après |
|---|---|---|
| fr-cp-syllabes | « Remets les syllabes dans l'ordre pour écrire « domino ». » | « Remets les syllabes dans l'ordre pour écrire le nom d'un jeu. » |
| fr-cp-syllabes | « Remets les syllabes dans l'ordre pour écrire « caramel ». » | « Remets les syllabes dans l'ordre pour écrire le nom d'un bonbon. » |
| fr-cm2-pronoms-complements | « « Tom écoute la radio. » Tom … écoute. » (la / lui / les) | « « Tom range sa chambre. » Tom … range. » (la / lui / les) |
| ma-cm1-proportionnalite | « Pour 4 personnes, il faut 2 œufs. Pour 8 personnes ? » (4 / 6 / 10) | « Pour 4 personnes, il faut 3 œufs. Pour 8 personnes ? » (6 / 7 / 11) |
| ma-cm2-problemes | « Lou économise 8 € par semaine. Elle a déjà 26 €. Dans combien de semaines aura-t-elle 90 € ? » (8 / 11 / 64) | « … Elle a déjà 18 €. … 90 € ? » (9 / 11 / 72) |
| sc-cm2-circuits | « On ne touche jamais une prise avec les mains [mouillées]. Pour débrancher un appareil, on tire sur la [prise]… » | « On ne branche jamais un appareil avec les mains [mouillées]. Pour débrancher un appareil, on tire sur la [prise]… » |
| an-cm1-maison | « In my bedroom, there [is] a big bed. … My cat sleeps in my [bedroom], not in the [kitchen]. » | « Look! There [is] a big bed. … My cat sleeps in my [bedroom], not in the [kitchen]. » |

Bonne réponse en premier entre parenthèses. Les distracteurs des deux problèmes reprennent les mêmes erreurs
typiques qu'avant : l'erreur additive (3 + 4 = 7, 3 + 8 = 11) et les étapes intermédiaires (90 − 18 = 72 ;
90 : 8 ≈ 11).

## Exceptions justifiées

| Leçon | Énoncé | Raison |
|---|---|---|
| fr-ce1-pluriel-noms | « Une souris, des … » | pluriel invariable : savoir que le nom ne change pas est la notion travaillée |
| ma-ce2-nombres-10000 | « Combien de milliers dans 6 302 ? » | trouver le chiffre des milliers parmi les chiffres écrits est la notion travaillée |
| ma-ce2-fractions-egales | « Un segment mesure 2 unités et 1/4 d'unité. Il est plus long que… » | comparer une longueur à sa partie entière est la notion travaillée |
| ma-cm1-tableau-numeration | « … Dans 728 000, il y a [728] milliers. » | lire le nombre de milliers dans l'écriture du nombre est la notion travaillée |

## Vérification des contenus (règle absolue de `CLAUDE.md`)

Chaque texte nouveau a été relu : aucun contenu interdit, rien d'inquiétant ; la phrase de sécurité électrique reste
factuelle et neutre (déjà au programme de la leçon). Au CP, seules les consignes changent (elles sont lues à voix
haute) ; les syllabes à lire sont les mêmes.

## Voix enregistrées

6 phrases nouvelles, fabriquées avec la voix `tom-1` (décision 0044) par la commande du pipeline, comme les lots
précédents : 6 MP3 dans `public/voix/` et `repertoire.json` complété. Les anciennes phrases restent au répertoire
(sans effet). Elles partent en ligne avec le front, à la prochaine publication (`docs/publication.md`), par le PO.

## Décisions de l'agent (révisables par le PO)

1. **Question 1 du cadrage** : *le contrôle fait-il échouer le build, ou produit-il une liste à relire ?* **Il fait
   échouer le build**, avec une liste d'exceptions justifiées (option recommandée de l'issue).
2. **Que veut dire « donner la réponse » ?** Une réponse écrite dans l'énoncé n'est signalée que si **aucun autre
   choix** n'y est écrit. *Raison* : beaucoup de questions de grammaire écrivent tous les choix dans la phrase
   étudiée (« quel est le sujet ? ») ; c'est l'exercice, pas un indice. Le contrôle naïf en signalait 54, dont 47
   sans objet.
3. **Exceptions plutôt que réécriture** pour 4 questions où écrire la réponse est la notion travaillée (voir le
   tableau). *Raison* : les réécrire changerait la notion de la question.
4. **Types contrôlés** : bulles, lecture, écoute, ordre, trous. Les problèmes en barres (`barres`), les calculs et
   les horloges ne sont pas contrôlés (aucun cas trouvé ; en calcul, retrouver un nombre écrit est souvent la notion,
   comme 5 + 0). *Raison* : la règle la plus simple qui couvre le constat de l'analyse.
5. **MP3 refaits ici** pour les 6 phrases nouvelles, sans rien mettre en ligne. *Raison* : le test de couverture des
   voix (décision 0044) l'exige pour que tout reste vert ; le modèle de voix vient de la source autorisée par le PO
   pour #182 et reste hors du dépôt.
