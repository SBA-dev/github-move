# Journal des signalements #209 et #210 : zone de parole pendant une question

Circuit **S** de `/signaler` (bugs dont l'attendu est écrit). Branche : `fix/209-bulle-ecrite-de-la-scene`, PR #211.
Les deux KO viennent de la non-régression de nuit (lot C) et gèlent les merges sur `main` (décision 0022, issue #193).
#210 est corrigée dans la même PR que #209 : même règle CSS de la zone de parole, un seul passage E2E du périmètre.

## Décisions de l'agent (révisables par le PO)

- **Taille de la scène de réponse fausse pendant une question : 100 px** (`--taille-de-la-scene-de-reponse-fausse`), le seuil de
  163.21, plutôt que les 112 px d'avant #183 : c'est la plus petite taille où la bulle écrite « oh ! » se lit, la plus proche
  de la mise en page de #183. Hors de la scène, le dessin du personnage guide garde ses 64 px.
- **Dans la boîte à jetons, sur téléphone : 64 px**, la taille du dessin. La scène s'y joue sans bulle écrite, comme le veut le
  scénario `@telephone-seulement` de 163.21 (le texte de 163.21 disait « 80 px dans la boîte à jetons » : c'était la taille du
  dessin à l'époque, avant #183 ; la règle, elle, ne change pas : pas de bulle écrite sous 100 px).
- **La scène se cale en haut de la zone de parole** : centrée dans une zone basse (une ligne sur tablette), sa tête et sa bulle
  écrite passaient sous la barre du haut. Elle déborde donc un peu vers le bas (environ 20 px sur tablette), en
  `pointer-events: none`, pendant 1,5 s au plus, sans rien cacher de la question (point 2 de la revue, vérifié à 360 et 820 px).
- **La scène passe par-dessus le bord de la bulle, sans changer sa marge** (point 1 de la revue) : en élargissant la marge à
  104 px, la bulle perdait 36 px ; une aide de plusieurs lignes en prenait une de plus et la question descendait de 44 px
  (64 px en mode dys) pendant la scène, puis remontait, au moment même où l'enfant choisit une autre bulle. La bulle garde
  maintenant sa largeur ; seul son bord gauche est couvert par la scène, jamais son texte (captures à 360 et 820 px, mode dys
  et sans).
- **#210** : pendant une question, la zone de parole prend toute la largeur de la séance (`justify-self: stretch`) : sa largeur
  ne dépend plus de ce que dit le personnage guide, et « Réécouter » ne bouge plus.

## 2026-12-09

- #209 : test unitaire rouge (`d5280dca`), correction (`8bd55c00`) ; #210 : correction (`65c2216b`), prouvée par
  `features/129-parchemin.feature:386`, rouge sur `tablette` avant. Revue `mr-reviewer` : APPROUVÉ, 5 non bloquants.
- E2E du périmètre coupée à 100 cas sans échec par un redémarrage du conteneur.

## 2026-12-10

- Point 3 de la revue : commentaire du seuil aligné sur la CSS (64 px dans la boîte à jetons).
- Point 1 : mesuré à 360 px avec une aide de 99 caractères, la question descend de 44 px pendant la scène. Scénario
  `@issue-209` ajouté à `features/163-reponse-fausse-animee.feature` (rouge : la question descend de 65 px sur `telephone`, de 44 px sur `tablette` réglée à 360 px), puis correction (vert).
- Point 2 : débordement de la scène vérifié, acceptable (voir plus haut).
- Point 4 : `129:386`, `163:382` et le scénario de la boîte à jetons sont dans le périmètre E2E rejoué.
