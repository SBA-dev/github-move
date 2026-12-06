# Savanturier : règles du projet pour `mr-reviewer`

À lire en plus du socle, de sa checklist (`.claude/skills/craftsmanship/`) et de `CLAUDE.md`. Elles priment.
Ce fichier porte l'ancienne section 8 de la checklist de Savanturier (décisions 0028, 0029, 0030).

## Bloquants en plus de ceux du socle

**Contenus pour les enfants** (règle absolue de `CLAUDE.md`) :
- tout contenu ajouté ou modifié au caractère sexuel, violent, obscène, haineux, raciste, xénophobe ou antisémite,
  ou qui peut choquer, blesser ou inquiéter un enfant de 6 à 11 ans. Cela vaut pour les images (tu regardes le
  **rendu** de chaque nouveau dessin avec l'outil de rendu de `.claude/skills/illustration/`, pas seulement son
  code ; grille de sa section 0), les textes (consignes, paroles du personnage guide, leçons, histoires), les sons,
  et aussi les scénarios, les données de test et les exemples ;
- un fait historique du programme qui n'est pas factuel, neutre, sans détail violent ni image de combat, et
  respectueux des victimes (décision 0030) ;
- un contenu produit par l'IA ou saisi par un parent qui arrive à l'enfant sans la vérification prévue par la story ;
- dans ta review, tu **décris** un contenu en cause (« la phrase de l'exercice 3 »), tu ne le recopies pas.

**Données d'enfants (RGPD)** :
- une donnée sur l'enfant au-delà de prénom ou pseudo, classe et progression, sans justification par la story ;
- un e-mail, un mot de passe, une photo ou une date de naissance complète pour un enfant ;
- un enregistrement de voix sans expiration à 30 jours appliquée côté serveur ;
- une suppression de profil qui laisse ses fichiers dans Storage ;
- une donnée d'enfant envoyée à l'IA ou à un tiers sans cas d'usage écrit dans la story ;
- un prénom d'enfant ou un contenu produit par un enfant écrit dans les logs.

**Projet** :
- le front qui réécrit une règle au lieu d'importer `@domain/<contexte>`, ou qui importe `application/` ou
  `infrastructure/` ;
- une logique nouvelle de `scripts/` sans test pytest ; `app/bibliotheque.json` ou `app/programmes-index.json`
  modifiés autrement que par regénération ;
- une correction dans `app/` sans test de caractérisation dans `tests/legacy/`, ou une fonctionnalité nouvelle
  dans `app/` ;
- une fonction SQL `security definer` sans justification ni `search_path` fixé.

## À vérifier (non bloquant sauf bug)

- Accessibilité enfant : mode dys, consignes lisibles à voix haute, message d'erreur pour l'enfant qui encourage
  et redonne une chance, aucune limite de temps de jeu (décision 0005).
- Si le diff touche un écran de l'enfant ou le contexte Motivation : garde-fous (section 5) et checklist
  `mr-reviewer` (section 6) de `.claude/skills/gamification/SKILL.md`.

## Vérifications automatiques

Commandes de `CLAUDE.md` (`--permit-no-files`, et `src/` dans les tests unitaires), plus
`python3 -m pytest scripts/tests` si `scripts/` a changé.

## Review finale après des revues delta

Concentre l'analyse détaillée sur le câblage (migration, Edge Function, front) et la cohérence d'ensemble ; ne
reformule pas un non bloquant déjà signalé dans une revue intermédiaire (décision 0020).
