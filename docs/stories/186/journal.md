# Journal de la story #186 : une leçon personnelle de maths ne devient jamais une dictée

- 2026-12-04 13:20 UTC : branche de base `main` (933a65c, après le merge de #195). Branche de travail imposée par la session : `ccr-c8729c85-qqi7d1`, repartie de `main` (PR #195 mergée).
- 2026-12-04 13:20 UTC : la demande du PO du 2026-12-03 (cadrage moins sollicitant, décision 0045 en PR #204) est appliquée : les questions ouvertes reçoivent l'option recommandée, notée dans « Décisions de l'agent (révisables par le PO) » de `acceptance.md` ; arrêt seulement pour règle absolue, RGPD, sécurité ou promesse produit.
- Étape 1 : domain-modeler lancé (nouvelle règle : la matière choisie par le parent oriente la forme ; nouvelle forme « notion de maths » probable).
- 2026-12-04 : TDD blocs A (tableau de numération) et B (forme du texte) verts. Revue delta A+B (2b69526..dcbd32b) : À CORRIGER, 1 bloquant (« énumération » reconnue comme numération, indice sans limite de mot).
- 2026-12-04 : décisions de l'orchestrateur sur les non bloquants de la revue (révisables par le PO) :
  - 186.20 tous les indices de numération ont une limite de mot ;
  - 186.21 « de milliers » est un indice, comme « de mille » (le modèle le citait) ;
  - 186.22 sans matière, « chiffre des » ne compte que suivi d'un rang (« chiffre des dizaines ») : « le chiffre des ventes » ne devient pas une leçon de maths ;
  - 186.23 un nombre écrit avec une espace insécable (« 346 582 » collé depuis un document) est lu comme avec une espace simple.
- 2026-12-04 : bloc C vert (84d814c) ; 3 tests de `application/creer-une-lecon-personnelle_test.ts` utilisaient une liste de mots en maths, devenue interdite par 186.2 : le test-writer les adapte (règle changée par la story, pas un test contourné).
- 2026-12-04 : bloc C, corrections de revue et câblage verts (3371 tests deno). Revue finale : APPROUVÉ, 6 non bloquants (voir la PR).
- 2026-12-04 : E2E. Edge Function `creer-une-lecon-personnelle` déployée sur `savanturier-dev` (procédure du journal de #27). `@issue-186` 16/16 ; périmètre `@issue-186|@issue-39|@issue-34` sur `telephone` : 97 passés, 1 instable (#34, délai de chargement du suivi, vert au rejeu). #38 exclu : ses scénarios sont encore `@wip` sans steps.
- 2026-12-04 : non-régression complète lancée (3871 cas, tablette + telephone) puis arrêtée : environ 10 h au rythme mesuré (107 passés, 0 échec à l'arrêt). Décision de l'orchestrateur : on s'en tient au périmètre de la story (décision 0020) ; la non-régression complète groupée tous les 3 merges (décision 0045) reste à organiser, signalée au PO comme dette d'outillage (durée de la suite E2E).
