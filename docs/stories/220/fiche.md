# Fiche de la story #220 : sans voix sur l'appareil, un petit badge discret au lieu d'un bandeau

Contextes : **Voix**, **Apprentissage** (écran de séance). Épopée #214, vague 1. Scénarios :
`features/220-badge-de-voix-absente.feature`. Taille : **S** (une seule règle de forme, aucune donnée enregistrée,
aucune migration ; un terme nouveau au glossaire, marqué *(à valider)*).

## Objectif

En tant qu'enfant, quand l'appareil n'a pas de voix française, je veux continuer à voir toutes mes bulles, afin de
jouer sans que l'écran saute.

## Règles

| # | Règle | Où |
|---|---|---|
| R1 | Le message de voix bloquée et le message de voix indisponible ne sont plus un bandeau : un **badge de voix absente** (bouton rond de 44 px, nommé « Voix absente ») le remplace, posé près de la bulle du personnage guide, **sans prendre de place** (aucun élément ne bouge quand il apparaît, s'ouvre ou disparaît) | `src/voix/BadgeDeVoixAbsente.tsx`, `src/Application.tsx` |
| R2 | Toucher le badge ouvre le message (pour le parent), par-dessus l'écran ; le toucher encore le referme. Un nouveau message arrive replié | `BadgeDeVoixAbsente` |
| R3 | Le message garde sa règle (un seul à la fois, visible jusqu'à la fin de la voix bloquée ou une parole entendue, Muet) et reste dans la zone `role="status"`, annoncée aux lecteurs d'écran, même replié | inchangé : `useVoix`, `messageDeLectureEmpechee` |

Place du badge : dans la zone de parole du personnage guide (`EmplacementDuBadgeDeVoixAbsente`) en séance (au coin de la
bulle, ou à gauche de « Réécouter » quand la bulle est vide), sur la page de la leçon, l'accueil de l'enfant, Mes
médailles et le test de départ ; sur les autres écrans, en haut à gauche de l'écran.

## Décisions de l'agent (révisables par le PO)

1. **Question 1 du cadrage** : *le badge s'affiche-t-il aussi hors séance ?* **Oui**, partout où le bandeau
   s'affichait : la règle du message ne change pas, seule sa forme change (règle de l'issue). Hors séance, il se pose
   près de la bulle du personnage guide quand l'écran en a une, sinon en haut à gauche de l'écran. *Raison* : la plus
   proche de l'existant ; un parent qui découvre l'application sur la page de la leçon doit pouvoir comprendre pourquoi
   la voix ne lit pas.
2. **Les deux messages** (voix bloquée et voix indisponible) prennent la forme du badge : ils partagent déjà la même
   place et le même cycle de vie (#182, décision 182.16), et l'issue dit que le message de voix bloquée « garde sa
   règle ; seule sa forme change ». Le badge porte un haut-parleur barré, sans texte (l'enfant n'a rien à lire).
3. **Scénarios de #7, #79 et #182** : « Léa voit le message … » se lit désormais « le message est annoncé dans la zone
   du badge » ; leurs étapes cherchaient déjà le message dans la zone `role="status"` : elles restent inchangées. Les
   nouveaux scénarios vérifient le badge, le message replié, puis lu après un toucher.
4. **Haut-parleur des choix (#216) sans aucune voix** : on garde le haut-parleur de chaque choix (rien ne dit à
   l'avance si une phrase enregistrée existe pour ce choix) ; le toucher fait apparaître le badge s'il n'y était pas,
   sans déplacer aucune bulle (scénario dédié).
5. **Le message ouvert passe par-dessus la bulle** (il ne pousse rien) ; il se referme en touchant le badge. Pas de
   fermeture automatique (pas de compte à rebours).
6. **Vocabulaire** : « badge de voix absente » entre au glossaire, marqué *(à valider)*, avec une note sur les deux
   messages.

## Hors périmètre

- Le texte des messages (inchangé, glossaire #79 et #182).
- Les captures `@visuel` de #96 : elles sont prises avec une voix (faux navigateur), sans bandeau ; rien à régénérer.
