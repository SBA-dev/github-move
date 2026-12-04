import { assertEquals, assertInstanceOf, assertRejects } from "@std/assert";
import { type Matiere, matiereDeCode, Niveau } from "../../catalogue/domain/index.ts";
import {
  AucuneSectionDuProgramme,
  ExercicesPossiblesChanges,
  ParentNonRattache,
  TexteTropCourt,
} from "../domain/erreurs.ts";
import { leconEnBrut } from "../domain/lecon-en-brut.ts";
import type { LeconPersonnelle } from "../domain/lecon-personnelle.ts";
import { preparerUneLeconPersonnelle } from "../domain/preparer-une-lecon-personnelle.ts";
import { generateurIdFixe } from "../test_utils/generateur-id-fixe.ts";
import { LeconsPersonnellesEnMemoire } from "../test_utils/lecons-personnelles-en-memoire.ts";
import { RattachementsEnMemoire } from "../test_utils/rattachements-en-memoire.ts";
import { sectionDeTest } from "../test_utils/sections-de-test.ts";
import { SectionsDuProgrammeEnMemoire } from "../test_utils/sections-du-programme-en-memoire.ts";
import { CreerUneLeconPersonnelle } from "./creer-une-lecon-personnelle.ts";

const PARENT = "parent-de-lina";
const PROFIL = "profil-de-lina";
const TEXTE = "chaton, maison, poisson, garçon";
const TEXTE_DE_NUMERATION = "chiffre des dizaines, chiffre des unités";
const MAINTENANT = new Date("2026-10-25T10:00:00Z");

function monter(sections = [sectionDeTest({ id: "francais-ce1", niveaux: ["CE1"] })]) {
  const lecons = new LeconsPersonnellesEnMemoire();
  const cas = new CreerUneLeconPersonnelle(
    new RattachementsEnMemoire([PARENT, PROFIL]),
    new SectionsDuProgrammeEnMemoire(sections),
    lecons,
    generateurIdFixe("abc123"),
  );
  return { cas, lecons };
}

type Choix = { rang: number; type: string }[];

const demande = (
  changement: { parent?: string; texte?: string; matiere?: Matiere; exercicesChoisis?: Choix } = {},
) => ({
  parent: PARENT,
  profil: PROFIL,
  texte: TEXTE,
  niveau: Niveau.de("CE1"),
  ...changement,
});

Deno.test("un parent non rattaché au profil ne peut pas créer de leçon personnelle et rien n'est enregistré", async () => {
  const { cas, lecons } = monter();

  await assertRejects(() => cas.executer(demande({ parent: "parent-inconnu" }), MAINTENANT), ParentNonRattache);

  assertEquals(lecons.toutes(), []);
});

Deno.test("créer une leçon personnelle enregistre la leçon préparée avec le texte du parent et rend la leçon et l'événement", async () => {
  const { cas, lecons } = monter();

  const { leconPersonnelle, evenement } = await cas.executer(demande(), MAINTENANT);

  assertEquals(leconPersonnelle.lecon.id, "perso-abc123");
  assertEquals(evenement.type, "LeconPersonnelleCreee");
  assertEquals(await lecons.parId("perso-abc123"), leconPersonnelle);
  assertEquals(leconPersonnelle.texte.valeur, TEXTE);
});

Deno.test("un texte trop court est refusé par la préparation et rien n'est enregistré", async () => {
  const { cas, lecons } = monter();

  const erreur = await assertRejects(() => cas.executer(demande({ texte: "a" }), MAINTENANT));

  assertInstanceOf(erreur, TexteTropCourt);
  assertEquals(lecons.toutes(), []);
});

Deno.test("sans section du programme pour la classe, la leçon n'est pas enregistrée", async () => {
  const { cas, lecons } = monter([]);

  await assertRejects(() => cas.executer(demande(), MAINTENANT), AucuneSectionDuProgramme);

  assertEquals(lecons.toutes(), []);
});

const SECTIONS_FRANCAIS_ET_SCIENCES = [
  sectionDeTest({ id: "francais-ce1", niveaux: ["CE1"] }),
  sectionDeTest({ id: "sciences-ce1", matiere: "sciences", niveaux: ["CE1"] }),
];

Deno.test("le parent peut choisir la matière de la leçon personnelle : elle se retrouve dans la leçon et dans sa section du programme", async () => {
  const { cas } = monter(SECTIONS_FRANCAIS_ET_SCIENCES);

  const { leconPersonnelle } = await cas.executer(demande({ matiere: matiereDeCode("sciences") }), MAINTENANT);

  assertEquals(
    [leconPersonnelle.lecon.matiere.code, leconPersonnelle.lecon.programme.section],
    ["sciences", "sciences-ce1"],
  );
});

Deno.test("une matière sans section du programme pour la classe est refusée et rien n'est enregistré", async () => {
  const { cas, lecons } = monter();

  await assertRejects(
    () => cas.executer(demande({ matiere: matiereDeCode("maths"), texte: TEXTE_DE_NUMERATION }), MAINTENANT),
    AucuneSectionDuProgramme,
  );

  assertEquals(lecons.toutes(), []);
});

Deno.test("la leçon enregistrée, hors identifiant, est celle que prépare la préparation pour la même demande", async () => {
  const sections = SECTIONS_FRANCAIS_ET_SCIENCES;
  const { cas } = monter(sections);
  const matiere = matiereDeCode("sciences");

  const { leconPersonnelle } = await cas.executer(demande({ matiere }), MAINTENANT);

  const preparee = preparerUneLeconPersonnelle(
    { texte: TEXTE, niveau: Niveau.de("CE1"), matiere },
    sections,
  );
  assertEquals(
    leconEnBrut(leconPersonnelle.lecon, "x"),
    leconEnBrut(preparee.lecon, "x"),
  );
});

Deno.test("une leçon de maths sur la numération s'enregistre : ses exercices sont classer puis bulles, comme dans la préparation", async () => {
  const sections = [sectionDeTest({ id: "maths-ce1", matiere: "maths", niveaux: ["CE1"] })];
  const { cas, lecons } = monter(sections);
  const matiere = matiereDeCode("maths");

  const { leconPersonnelle } = await cas.executer(demande({ matiere, texte: TEXTE_DE_NUMERATION }), MAINTENANT);

  const preparee = preparerUneLeconPersonnelle(
    { texte: TEXTE_DE_NUMERATION, niveau: Niveau.de("CE1"), matiere },
    sections,
  );
  assertEquals(leconPersonnelle.lecon.exercices.map((exercice) => exercice.type), ["classer", "bulles"]);
  assertEquals(leconEnBrut(leconPersonnelle.lecon, "x"), leconEnBrut(preparee.lecon, "x"));
  assertEquals(lecons.toutes().length, 1);
});

const TEXTE_DOCUMENTAIRE = [
  "Les abeilles construisent des ruches.",
  "Les abeilles fabriquent du miel.",
  "Une reine pond beaucoup d'oeufs.",
  "Les ouvrières butinent les fleurs.",
  "Le miel nourrit toute la colonie.",
  "Ainsi, la ruche vit tout l'été.",
].join(" ");

// Exercices possibles attendus pour ce texte : rang 0 trous, rang 1 ordre, rang 2 memoriser.
const typesEnregistres = (leconPersonnelle: LeconPersonnelle) =>
  leconPersonnelle.lecon.exercices.map(({ type }) => type);

Deno.test("seuls les exercices choisis par le parent sont enregistrés, dans l'ordre des exercices possibles", async () => {
  const { cas, lecons } = monter();
  const exercicesChoisis = [{ rang: 2, type: "memoriser" }, { rang: 0, type: "trous" }];

  const { leconPersonnelle } = await cas.executer(
    demande({ texte: TEXTE_DOCUMENTAIRE, exercicesChoisis }),
    MAINTENANT,
  );

  assertEquals(typesEnregistres(leconPersonnelle), ["trous", "memoriser"]);
  assertEquals(await lecons.parId("perso-abc123"), leconPersonnelle);
});

Deno.test("sans exercices choisis, les exercices principaux sont enregistrés", async () => {
  const { cas } = monter();

  const { leconPersonnelle } = await cas.executer(demande({ texte: TEXTE_DOCUMENTAIRE }), MAINTENANT);

  assertEquals(typesEnregistres(leconPersonnelle), ["trous", "ordre"]);
});

Deno.test("des exercices choisis qui ne correspondent plus aux exercices possibles sont refusés et rien n'est enregistré", async () => {
  const { cas, lecons } = monter();
  const exercicesChoisis = [{ rang: 0, type: "ordre" }];

  await assertRejects(
    () => cas.executer(demande({ texte: TEXTE_DOCUMENTAIRE, exercicesChoisis }), MAINTENANT),
    ExercicesPossiblesChanges,
  );

  assertEquals(lecons.toutes(), []);
});

Deno.test("en maths, choisir une dictée est refusé et rien n'est enregistré", async () => {
  const sections = [sectionDeTest({ id: "maths-ce1", matiere: "maths", niveaux: ["CE1"] })];
  const { cas, lecons } = monter(sections);
  const exercicesChoisis = [{ rang: 0, type: "dictee" }];

  await assertRejects(
    () =>
      cas.executer(
        demande({ matiere: matiereDeCode("maths"), texte: TEXTE_DE_NUMERATION, exercicesChoisis }),
        MAINTENANT,
      ),
    ExercicesPossiblesChanges,
  );

  assertEquals(lecons.toutes(), []);
});

Deno.test("l'événement ne contient pas les exercices, choisis ou non", async () => {
  const { cas } = monter();

  const { evenement } = await cas.executer(
    demande({ texte: TEXTE_DOCUMENTAIRE, exercicesChoisis: [{ rang: 1, type: "ordre" }] }),
    MAINTENANT,
  );

  assertEquals(evenement, {
    type: "LeconPersonnelleCreee",
    lecon: "perso-abc123",
    profil: PROFIL,
    matiere: "francais",
    niveau: "CE1",
    creeeLe: MAINTENANT,
  });
});
