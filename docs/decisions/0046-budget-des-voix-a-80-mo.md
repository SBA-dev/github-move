# 0046 : Le budget de poids des voix enregistrées passe de 45 Mo à 80 Mo

**Statut** : Acceptée · 2026-12-04 (choix du PO, PR #195). Complète 0044 (point 8) sans la remplacer.

## Contexte

La décision 0044 fixe à 45 Mo le poids de `public/voix/` : au-delà, la fabrication et le build échouent (`BudgetDePoidsDepasse`). Ce budget avait été calculé pour la bibliothèque de novembre 2026 (≈ 39 Mo de MP3).

La PR #195 ajoute 159 leçons (la bibliothèque passe de 265 à 424) (audit du programme, `docs/audit-programme-2026-11.md`). Leurs 4 440 phrases représentent 38 Mo de MP3 (32 kbit/s), ce qui porte `public/voix/` à 66,6 Mo.

## Décision

Le budget de poids de `public/voix/` passe à **80 Mo** (`80_000_000` octets). Toutes les leçons gardent leur voix enregistrée, et le débit (32 kbit/s) ne change pas.

## Options écartées

- **Voix enregistrée pour une partie des leçons seulement** (le reste sur la voix de l'appareil) : voix inégale d'une leçon à l'autre.
- **24 kbit/s** : tout refabriquer pour un gain d'environ 25 %, insuffisant pour tenir 45 Mo, avec une voix moins nette (déjà écarté en 182.8 a).
- **Pas de voix pour les nouvelles leçons** : elles resteraient sur la voix de l'appareil, absente sur certains appareils.

## Conséquences

- Le dépôt et le build grossissent de 38 Mo. L'envoi WebDAV n'envoie que les fichiers nouveaux.
- L'enfant ne télécharge pas tout : les MP3 d'une leçon sont mis en cache à son ouverture (0044, point 8). Aucun précache complet.
- Il reste ≈ 13 Mo de marge pour de nouvelles leçons. Au-delà, une nouvelle décision est prise.
- La capacité de l'hébergement WebDAV est à vérifier lors de la prochaine publication (`docs/publication.md`).
