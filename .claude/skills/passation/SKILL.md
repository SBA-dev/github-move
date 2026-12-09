---
name: passation
description: Limiter la taille du contexte d'une session longue. Quand un signal de saturation est atteint (session déjà résumée, plus de 150 appels d'outils, plus de 6 stories orchestrées, plus de 24 h, ou avant un nouveau gros lot), écrit un fichier de passation, le pousse, lance une nouvelle session qui reprend le travail à partir de ce fichier, puis s'arrête. À utiliser par un orchestrateur (/feature, /graphe, tableau de bord) ou à la demande du PO (« /passation »).
---

# Passation d'une session à une autre

Une session longue coûte cher et perd en précision : son contexte se remplit, puis est résumé automatiquement, et des
détails se perdent. La passation remplace ce résumé subi par un **fichier écrit exprès**, relu par une session neuve.

## 1. Prévenir plutôt que transmettre
- Une story = un agent (ou une session d'équipe) qui ne rend qu'un **rapport court** ; l'orchestrateur ne recopie pas
  le détail, il pointe vers `docs/stories/<n>/journal.md`.
- Ne lis jamais en entier un gros fichier (journal E2E, JSON, transcription d'agent) : extraits ciblés (`grep`,
  `tail`, `sed -n`), conclusions écrites dans un fichier plutôt que gardées en mémoire.
- Une tâche planifiée qui n'a pas besoin de la conversation démarre **une nouvelle session à chaque déclenchement**.

## 2. Quand faire la passation
Vérifie ces signaux à chaque fin de story, à chaque relevé et avant chaque nouveau lot. Le premier atteint suffit :
1. la session a déjà été **résumée automatiquement** au moins une fois (le plus fiable) ;
2. plus de **150 appels d'outils** dans la session ;
3. plus de **6 stories** orchestrées dans la session ;
4. session ouverte depuis plus de **24 h** ;
5. **juste avant un nouveau gros lot** (vague `/graphe`, série de stories), même sans les signaux précédents ;
6. le PO la demande (`/passation`).

Ne coupe jamais au milieu d'une étape : termine l'étape en cours (commit poussé, PR ouverte, merge fait ou refusé).

## 3. Préparer la bascule
1. **Agents en arrière-plan** : un agent ne change pas de session. Attends qu'ils aient fini ; sinon, note pour chacun
   la story, la branche, la PR et la dernière étape connue, pour que la nouvelle session vérifie et reprenne.
2. **Fichier de passation**, d'après `modele.md` (à côté de ce skill), **150 lignes au plus**, sans secret, sans
   donnée personnelle ni de santé, sans donnée d'enfant :
   - session sur **un projet** : `docs/passations/<AAAA-MM-JJ>-<sujet>.md` dans le dépôt du projet ;
   - session de **plate-forme** (plusieurs projets, tableau de bord) : `passations/<AAAA-MM-JJ>-<sujet>.md` dans le
     dépôt du socle.
   Le détail des stories reste dans leur journal : la passation y renvoie, elle ne le recopie pas.
3. Commit `docs: passation <sujet>` sur la branche de la session, poussé. La nouvelle session doit pouvoir le lire
   sans cette conversation : chemins exacts, numéros d'issue et de PR, liens, identifiants des tâches planifiées.

## 4. Lancer la nouvelle session
1. `create_session` (outils `claude-code-remote`) : même environnement (omettre `environment_id`), `source_url` du
   dépôt qui porte la passation, `source_revision` = la branche poussée, titre `Reprise : <sujet>`, et pour consigne :
   « Lis `<chemin de la passation>` en entier. Rattache les dépôts listés (`add_repo`), vérifie l'état annoncé
   (PR, branches, agents), confirme la reprise à la session `<id de cette session>` par `send_message`, puis
   reprends aux prochaines étapes. Les consignes permanentes du fichier s'appliquent. »
2. Attends la confirmation de la nouvelle session (elle arrive comme un message). Sans confirmation, vérifie avec
   `get_session` / `list_events` ; en cas d'échec, dis-le au PO et reste la session active.
3. Une fois confirmée : rattache à la nouvelle session les tâches planifiées liées à cette session
   (`update_trigger`, `persistent_session_id`), donne au PO le lien de la nouvelle session et le chemin du fichier,
   puis **arrête-toi** : plus aucune action dans l'ancienne session.
4. L'archivage de l'ancienne session est laissé au PO (n'archive pas sans son accord).

## 5. À la reprise (nouvelle session)
- Lis la passation, puis seulement les fichiers qu'elle désigne (journaux, fiches) : pas de relecture exhaustive.
- Les questions en attente du PO restent en attente : ne suppose jamais leur réponse.
- Les signaux de la section 2 repartent de zéro.
