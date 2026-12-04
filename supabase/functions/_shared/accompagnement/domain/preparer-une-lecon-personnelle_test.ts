import { assertEquals, assertNotEquals, assertThrows } from "@std/assert";
import {
  type CodeDeMatiere,
  lireLecon,
  Niveau,
  type SectionDuProgramme,
  toutesLesMatieres,
} from "../../catalogue/domain/index.ts";
import { sectionDeTest } from "../test_utils/sections-de-test.ts";
import {
  AucuneSectionDuProgramme,
  LeconDeMathsImpossibleAPreparer,
  LeconImpossibleAPreparer,
  TexteTropCourt,
} from "./erreurs.ts";
import { LeconPersonnelle } from "./lecon-personnelle.ts";
import { leconDuTexte } from "./generateurs-locaux.ts";
import { reconnaitreLaForme } from "./forme-du-texte.ts";
import { leconEnBrut } from "./lecon-en-brut.ts";
import { ORDRE_DES_LECONS_PERSONNELLES, preparerUneLeconPersonnelle } from "./preparer-une-lecon-personnelle.ts";
import { TexteDuParent } from "./texte-du-parent.ts";
import { validerLaLeconPersonnelle } from "./valider-la-lecon-personnelle.ts";

const LISTE_DE_MOTS = "chaton, maison, poisson, garçon";
const LISTE_DE_VERBES = "chanter, finir, prendre, manger";
const POESIE = [
  "Le vent souffle sur la colline",
  "La lune brille dans la nuit",
  "Les étoiles dansent et filent",
  "Le jour revient avec le bruit",
].join("\n");
const TEXTE_DOCUMENTAIRE = [
  "Les abeilles construisent des ruches.",
  "Les abeilles fabriquent du miel.",
  "Une reine pond beaucoup d'oeufs.",
  "Les ouvrières butinent les fleurs.",
  "Le miel nourrit toute la colonie.",
  "Ainsi, la ruche vit tout l'été.",
].join(" ");
const TEXTE_SUR_UN_METIER =
  "Le pompier travaille à la caserne. Il part vite quand on l'appelle, il éteint les incendies et il aide les gens en danger toute la journée.";

function laMatiere(code: CodeDeMatiere) {
  return toutesLesMatieres().find((matiere) => matiere.code === code)!;
}

const CE1 = Niveau.de("CE1");
const CE2 = Niveau.de("CE2");
const CP = Niveau.de("CP");

const sectionDeFrancaisDuCE1 = sectionDeTest({ id: "francais-ce1", niveaux: ["CE1"] });

function demande(texte: string, niveau: Niveau = CE1) {
  return { texte, niveau };
}

Deno.test("un texte trop court ne permet pas de préparer une leçon personnelle", () => {
  assertThrows(() => preparerUneLeconPersonnelle(demande("ab"), [sectionDeFrancaisDuCE1]), TexteTropCourt);
});

Deno.test("la leçon préparée d'une liste de mots est la dictée du générateur de sa forme", () => {
  const texte = TexteDuParent.de(LISTE_DE_MOTS);
  const { contenu } = leconDuTexte(texte, reconnaitreLaForme(texte));

  const { lecon } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS), [sectionDeFrancaisDuCE1]);

  assertEquals(lecon.titre, contenu.titre);
  assertEquals(lecon.etapes, contenu.etapes);
  assertEquals(lecon.exercices, contenu.exercices);
});

Deno.test("la leçon préparée garde le niveau demandé", () => {
  const sections = [sectionDeTest({ niveaux: ["CE1", "CE2"] })];

  const { lecon } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS, CE2), sections);

  assertEquals(lecon.niveau, CE2);
});

Deno.test("la leçon préparée garde la matière demandée", () => {
  const sections = [sectionDeTest({ matiere: "histoire", niveaux: ["CE1"] })];

  const { lecon } = preparerUneLeconPersonnelle(
    { texte: LISTE_DE_MOTS, niveau: CE1, matiere: laMatiere("histoire") },
    sections,
  );

  assertEquals(lecon.matiere, laMatiere("histoire"));
});

Deno.test("un texte sur le métier de pompier, sans matière, donne une leçon d'EMC en CE2 quand une section d'EMC couvre le CE2", () => {
  const sections = [
    sectionDeTest({ id: "francais-ce2", niveaux: ["CE2"] }),
    sectionDeTest({ id: "emc-ce2", matiere: "emc", niveaux: ["CE2"] }),
  ];

  const { lecon } = preparerUneLeconPersonnelle(demande(TEXTE_SUR_UN_METIER, CE2), sections);

  assertEquals(lecon.matiere, laMatiere("emc"));
});

Deno.test("un texte sur le métier de pompier, sans matière, donne une leçon de français en CP quand aucune section d'EMC ne couvre le CP", () => {
  const sections = [
    sectionDeTest({ id: "francais-cp", niveaux: ["CP"] }),
    sectionDeTest({ id: "emc-ce2", matiere: "emc", niveaux: ["CE2"] }),
  ];

  const { lecon } = preparerUneLeconPersonnelle(demande(TEXTE_SUR_UN_METIER, CP), sections);

  assertEquals(lecon.matiere, laMatiere("francais"));
});

Deno.test("sans matière, un texte qui ne parle pas d'un métier donne une leçon de français", () => {
  const sections = [
    sectionDeTest({ id: "francais-ce2", niveaux: ["CE2"] }),
    sectionDeTest({ id: "emc-ce2", matiere: "emc", niveaux: ["CE2"] }),
  ];

  const { lecon } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS, CE2), sections);

  assertEquals(lecon.matiere, laMatiere("francais"));
});

Deno.test("la leçon préparée cite la section du programme retenue", () => {
  const sections = [
    sectionDeTest({ id: "autre-section", niveaux: ["CE2"] }),
    sectionDeTest({ id: "francais-ce1", niveaux: ["CE1"] }),
  ];

  const { lecon, section } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS), sections);

  assertEquals(section.id, "francais-ce1");
  assertEquals(lecon.programme.section, "francais-ce1");
});

Deno.test("la citation de la leçon préparée est la phrase de la section qui contient un mot indice de la forme", () => {
  const section = sectionDeTest({
    niveaux: ["CE1"],
    extrait:
      "Le programme décrit des attentes très générales pour la classe. Les élèves apprennent à encoder les mots en dictée avec soin.",
  });

  const { lecon } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS), [section]);

  assertEquals(lecon.programme.citation, "Les élèves apprennent à encoder les mots en dictée avec soin.");
});

Deno.test("la citation de la leçon préparée est la phrase de la section qui contient un mot du texte du parent", () => {
  const section = sectionDeTest({
    niveaux: ["CE1"],
    extrait:
      "Le programme décrit des attentes très générales pour la classe. Les élèves observent les abeilles et leur ruche.",
  });

  const { lecon } = preparerUneLeconPersonnelle(demande(TEXTE_DOCUMENTAIRE), [section]);

  assertEquals(lecon.programme.citation, "Les élèves observent les abeilles et leur ruche.");
});

Deno.test("la leçon préparée n'a ni compétence ni passage du guide fondamental", () => {
  const { lecon } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS), [sectionDeFrancaisDuCE1]);

  assertEquals(lecon.competence, undefined);
  assertEquals(lecon.guide, undefined);
});

Deno.test("la leçon préparée a l'ordre fixe des leçons personnelles", () => {
  const { lecon } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS), [sectionDeFrancaisDuCE1]);

  assertEquals(lecon.ordre, ORDRE_DES_LECONS_PERSONNELLES);
});

Deno.test("la même demande avec les mêmes sections donne la même leçon préparée", () => {
  const sections: SectionDuProgramme[] = [sectionDeFrancaisDuCE1];

  const premiere = preparerUneLeconPersonnelle(demande(TEXTE_DOCUMENTAIRE), sections);
  const seconde = preparerUneLeconPersonnelle(demande(TEXTE_DOCUMENTAIRE), sections);

  assertEquals(seconde, premiere);
});

Deno.test("la leçon préparée garde la forme et les mots écartés du texte", () => {
  const { forme, ecartes } = preparerUneLeconPersonnelle(
    demande("chaton, anticonstitutionnellement, maison, zoo@, poisson"),
    [sectionDeFrancaisDuCE1],
  );

  assertEquals(forme, "listeDeMots");
  assertNotEquals(ecartes.length, 0);
});

for (
  const [forme, texte] of [
    ["liste de mots", LISTE_DE_MOTS],
    ["liste de verbes", LISTE_DE_VERBES],
    ["poésie", POESIE],
    ["texte documentaire", TEXTE_DOCUMENTAIRE],
  ] as const
) {
  Deno.test(`la leçon préparée d'une ${forme}, une fois enregistrée, est relue par le Catalogue`, () => {
    const { lecon } = preparerUneLeconPersonnelle(demande(texte), [sectionDeFrancaisDuCE1]);

    const relue = lireLecon(leconEnBrut(lecon, "perso-1"));

    assertEquals(relue.titre, lecon.titre);
    assertEquals(relue.exercices.length, lecon.exercices.length);
  });
}

Deno.test("une matière sans section du programme pour la classe empêche de préparer la leçon", () => {
  const sections = [sectionDeTest({ matiere: "histoire", niveaux: ["CE1"] })];

  assertThrows(
    () =>
      preparerUneLeconPersonnelle(
        { texte: LISTE_DE_MOTS, niveau: CE2, matiere: laMatiere("histoire") },
        sections,
      ),
    AucuneSectionDuProgramme,
  );
});

function preparerPuisCreer(texte: string) {
  const sections = [sectionDeFrancaisDuCE1];
  const preparee = preparerUneLeconPersonnelle(demande(texte), sections);
  LeconPersonnelle.creer({
    id: "abc123",
    profil: "profil-de-lina",
    texte: TexteDuParent.de(texte),
    preparee,
    sections,
    maintenant: new Date("2026-10-25T10:00:00Z"),
  });
  return preparee;
}

function motsEnvolesDe(texte: string): readonly string[] {
  const trous = preparerPuisCreer(texte).lecon.exercices.find((exercice) => exercice.type === "trous");
  assertEquals(trous?.titre, "Les mots envolés");
  return trous?.type === "trous" ? trous.motsAttendus : [];
}

function assertAucunMotAttenduParasite(mots: readonly string[]) {
  assertEquals(mots.filter((mot) => mot === "…" || /[\[\]]/.test(mot)), []);
}

Deno.test("un texte du parent avec « […] » donne une leçon valide dont les mots envolés sont de vrais mots", () => {
  const mots = motsEnvolesDe(
    "Les abeilles construisent des ruches […] Les abeilles fabriquent du miel. Une reine pond beaucoup d'oeufs.",
  );

  assertAucunMotAttenduParasite(mots);
});

Deno.test("un texte du parent avec un « ] » seul donne une leçon valide dont les mots envolés sont de vrais mots", () => {
  const mots = motsEnvolesDe(
    "Les abeilles construisent des ruches ] Les abeilles fabriquent du miel. Une reine pond beaucoup d'oeufs.",
  );

  assertAucunMotAttenduParasite(mots);
});

Deno.test("un texte du parent avec un « [ » seul donne une leçon valide dont les mots envolés sont de vrais mots", () => {
  const mots = motsEnvolesDe(
    "Les abeilles construisent des ruches [ Les abeilles fabriquent du miel. Une reine pond beaucoup d'oeufs.",
  );

  assertAucunMotAttenduParasite(mots);
});

const TEXTES_PIEGEUX = [
  "[…] Les abeilles construisent des ruches. [abeilles] fabriquent du miel. Une reine pond beaucoup d'oeufs.",
  "Les abeilles construisent des ruches.\n\n\nLes abeilles fabriquent du miel.\r\nUne reine pond beaucoup d'oeufs.",
  "L’abeille construit l’énorme ruche. L’ouvrière butine l’immense jardin. L’apiculteur récolte l’excellent miel.",
  "2024\n1999\n3000",
  "!!! ??? ... ,,, ;;;",
  "- ' - '",
  "[[abeilles]] ]construisent[ des [ruches]]",
  "chaton ] maison [ poisson […] garçon",
];

Deno.test("les textes piégeux se préparent puis se créent sans leçon invalide, ou donnent une erreur de préparation attendue", () => {
  for (const texte of TEXTES_PIEGEUX) {
    try {
      preparerPuisCreer(texte);
    } catch (erreur) {
      const attendue = erreur instanceof TexteTropCourt || erreur instanceof LeconImpossibleAPreparer ||
        erreur instanceof AucuneSectionDuProgramme;
      if (!attendue) throw new Error(`Texte ${JSON.stringify(texte)} : ${erreur}`);
    }
  }
});

Deno.test("une leçon avec un type d'exercice que les générateurs ne produisent pas ne peut pas être mise en brut", () => {
  const { lecon } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS), [sectionDeFrancaisDuCE1]);
  const avecCalcul = { ...lecon, exercices: [{ type: "calcul" as const, operations: [{ q: "1 + 1", r: 2 }] }] };

  assertThrows(
    () => leconEnBrut(avecCalcul, "perso-1"),
    Error,
    "Le type d'exercice « calcul » n'est pas pris en charge dans une leçon personnelle.",
  );
});

const TEXTE_SUR_LA_NUMERATION =
  "Chiffres et nombres, Classe des mille, Centaines de mille, Dizaines de mille, Unités de mille";
const sectionDeMathsDuCM1 = sectionDeTest({ id: "maths-cm1", matiere: "maths", niveaux: ["CM1"] });
const CM1 = Niveau.de("CM1");

Deno.test("en maths, un texte sur la numération donne une leçon sans aucune dictée", () => {
  const { lecon, forme } = preparerUneLeconPersonnelle(
    { texte: TEXTE_SUR_LA_NUMERATION, niveau: CM1, matiere: laMatiere("maths") },
    [sectionDeMathsDuCM1],
  );

  assertEquals(forme, "texteSurLaNumeration");
  assertEquals(lecon.matiere, laMatiere("maths"));
  assertEquals(lecon.exercices.some((exercice) => exercice.type === "dictee"), false);
  assertEquals(lecon.exercices.map((exercice) => exercice.type), ["classer", "bulles"]);
});

Deno.test("la leçon de numération prépare ses exercices pour le niveau de la demande", () => {
  const { lecon } = preparerUneLeconPersonnelle(
    { texte: TEXTE_SUR_LA_NUMERATION, niveau: CM1, matiere: laMatiere("maths") },
    [sectionDeMathsDuCM1],
  );

  const classement = lecon.exercices[0];
  assertEquals(classement.type === "classer" && classement.groupes.length, 6);
});

Deno.test("en maths, un texte qui ne parle pas de numération est impossible à préparer", () => {
  assertThrows(
    () =>
      preparerUneLeconPersonnelle(
        { texte: LISTE_DE_MOTS, niveau: CM1, matiere: laMatiere("maths") },
        [sectionDeMathsDuCM1],
      ),
    LeconDeMathsImpossibleAPreparer,
  );
});

Deno.test("sans matière, un texte sur la numération donne une leçon de maths", () => {
  const { lecon, forme } = preparerUneLeconPersonnelle(
    { texte: TEXTE_SUR_LA_NUMERATION, niveau: CM1 },
    [sectionDeTest({ id: "francais-cm1", niveaux: ["CM1"] }), sectionDeMathsDuCM1],
  );

  assertEquals(forme, "texteSurLaNumeration");
  assertEquals(lecon.matiere, laMatiere("maths"));
});

Deno.test("avec une autre matière choisie, une liste de mots reste une dictée comme avant", () => {
  const { lecon, forme } = preparerUneLeconPersonnelle(
    { texte: LISTE_DE_MOTS, niveau: CE1, matiere: laMatiere("francais") },
    [sectionDeFrancaisDuCE1],
  );

  assertEquals(forme, "listeDeMots");
  assertEquals(lecon.exercices.map((exercice) => exercice.type), ["dictee"]);
});

Deno.test("la préparation d'une leçon de numération est déterministe", () => {
  const demandeDeNumeration = { texte: TEXTE_SUR_LA_NUMERATION, niveau: CM1, matiere: laMatiere("maths") };

  assertEquals(
    preparerUneLeconPersonnelle(demandeDeNumeration, [sectionDeMathsDuCM1]),
    preparerUneLeconPersonnelle(demandeDeNumeration, [sectionDeMathsDuCM1]),
  );
});

const DEMANDES_PAR_FORME = [
  ["liste de mots", demande(LISTE_DE_MOTS), [sectionDeFrancaisDuCE1]],
  ["liste de verbes", demande(LISTE_DE_VERBES), [sectionDeFrancaisDuCE1]],
  ["poésie", demande(POESIE), [sectionDeFrancaisDuCE1]],
  ["texte documentaire", demande(TEXTE_DOCUMENTAIRE), [sectionDeFrancaisDuCE1]],
  ["texte sur un métier", demande(TEXTE_SUR_UN_METIER), [sectionDeFrancaisDuCE1]],
  [
    "texte sur la numération",
    { texte: TEXTE_SUR_LA_NUMERATION, niveau: CM1, matiere: laMatiere("maths") },
    [sectionDeMathsDuCM1],
  ],
] as const;

Deno.test("la leçon préparée d'une poésie garde « mémoriser » pour seul exercice, les autres sont complémentaires", () => {
  const { lecon, exercicesPossibles } = preparerUneLeconPersonnelle(demande(POESIE), [sectionDeFrancaisDuCE1]);

  assertEquals(lecon.exercices.map((exercice) => exercice.type), ["memoriser"]);
  assertEquals(exercicesPossibles.map((possible) => possible.exercice.type), ["memoriser", "trous", "ordre"]);
});

Deno.test("la leçon préparée d'une liste de mots garde la dictée pour seul exercice, « Mon texte » est complémentaire", () => {
  const { lecon, exercicesPossibles } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS), [
    sectionDeFrancaisDuCE1,
  ]);

  assertEquals(lecon.exercices.map((exercice) => exercice.type), ["dictee"]);
  assertEquals(exercicesPossibles.map((possible) => possible.principal), [true, false]);
});

Deno.test("la leçon préparée d'un texte sur la numération garde ses deux exercices, sans « Mon texte »", () => {
  const { lecon, exercicesPossibles } = preparerUneLeconPersonnelle(
    { texte: TEXTE_SUR_LA_NUMERATION, niveau: CM1, matiere: laMatiere("maths") },
    [sectionDeMathsDuCM1],
  );

  assertEquals(lecon.exercices.map((exercice) => exercice.type), ["classer", "bulles"]);
  assertEquals(exercicesPossibles.map((possible) => possible.exercice.type), ["classer", "bulles"]);
});

for (const [nom, uneDemande, sections] of DEMANDES_PAR_FORME) {
  Deno.test(`les exercices de la leçon préparée de la forme « ${nom} » sont ses exercices possibles principaux`, () => {
    const { lecon, exercicesPossibles } = preparerUneLeconPersonnelle(uneDemande, [...sections]);

    assertEquals(
      lecon.exercices,
      exercicesPossibles.filter((possible) => possible.principal).map((possible) => possible.exercice),
    );
  });

  Deno.test(`chaque exercice possible de la forme « ${nom} » suffit à faire une leçon personnelle valide`, () => {
    const preparee = preparerUneLeconPersonnelle(uneDemande, [...sections]);

    for (const possible of preparee.exercicesPossibles) {
      const seul = { ...preparee, lecon: { ...preparee.lecon, exercices: [possible.exercice] } };

      validerLaLeconPersonnelle(seul, "perso-1", [...sections]);
    }
  });
}

Deno.test("en maths, aucun exercice possible n'est une dictée, une conjugaison ni un exercice à mémoriser", () => {
  const { exercicesPossibles } = preparerUneLeconPersonnelle(
    { texte: TEXTE_SUR_LA_NUMERATION, niveau: CM1, matiere: laMatiere("maths") },
    [sectionDeMathsDuCM1],
  );

  const interdits = exercicesPossibles
    .map((possible) => possible.exercice.type)
    .filter((type) => ["dictee", "conjugaison", "memoriser"].includes(type));
  assertEquals(interdits, []);
});

Deno.test("la leçon préparée donne à chaque exercice possible son rang et son exemple de question", () => {
  const { exercicesPossibles } = preparerUneLeconPersonnelle(demande(LISTE_DE_MOTS), [sectionDeFrancaisDuCE1]);

  assertEquals(
    exercicesPossibles.map(({ rang, exempleDeQuestion }) => ({ rang, exempleDeQuestion })),
    [{ rang: 0, exempleDeQuestion: "chaton" }, { rang: 1, exempleDeQuestion: "chaton" }],
  );
});
