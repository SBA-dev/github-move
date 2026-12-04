import { assertEquals } from "@std/assert";
import type { Exercice } from "../../catalogue/domain/index.ts";
import { exempleDeQuestion } from "./exemple-de-question.ts";

Deno.test("l'exemple de question d'une dictée est le premier mot dicté", () => {
  const exercice: Exercice = {
    type: "dictee",
    consigne: "Écoute bien et écris le mot que tu entends.",
    mots: [{ mot: "chaton" }, { mot: "maison" }],
  };

  assertEquals(exempleDeQuestion(exercice), "chaton");
});

Deno.test("l'exemple de question d'un classement est la première étiquette, une flèche et sa maison", () => {
  const exercice: Exercice = {
    type: "classer",
    consigne: "Range chaque verbe dans la maison de son groupe.",
    groupes: [{ id: "1", nom: "1er groupe" }, { id: "2", nom: "2e groupe" }],
    items: [{ texte: "chanter", groupe: "1" }, { texte: "finir", groupe: "2" }],
  };

  assertEquals(exempleDeQuestion(exercice), "chanter → 1er groupe");
});

Deno.test("l'exemple de question d'une conjugaison est la première personne et sa forme", () => {
  const exercice: Exercice = {
    type: "conjugaison",
    consigne: "Conjuguons le verbe chanter au présent.",
    verbe: "chanter",
    temps: "présent",
    formes: [{ pronom: "je", forme: "chante" }, { pronom: "tu", forme: "chantes" }],
    distracteurs: [],
  };

  assertEquals(exempleDeQuestion(exercice), "je chante");
});

Deno.test("l'exemple de question d'un exercice à mémoriser est sa première ligne", () => {
  const exercice: Exercice = { type: "memoriser", titre: "Mon texte", vers: ["chanter", "finir", "prendre"] };

  assertEquals(exempleDeQuestion(exercice), "chanter");
});

Deno.test("l'exemple de question d'un texte à trous est la première phrase avec « … » à la place du mot", () => {
  const exercice: Exercice = {
    type: "trous",
    consigne: "Retrouve les mots qui manquent.",
    segments: [
      { type: "texte", texte: "Les " },
      { type: "trou", motAttendu: "abeilles" },
      { type: "texte", texte: " butinent les fleurs. Une reine pond des oeufs." },
    ],
    motsAttendus: ["abeilles"],
    distracteurs: ["ruches"],
  };

  assertEquals(exempleDeQuestion(exercice), "Les … butinent les fleurs.");
});

Deno.test("l'exemple de question d'un exercice d'ordre dit combien de phrases sont à remettre dans l'ordre", () => {
  const exercice: Exercice = {
    type: "ordre",
    consigne: "Remets les phrases du texte dans l'ordre.",
    elements: ["Il fait beau.", "Les enfants jouent.", "Ils rentrent.", "Le soir tombe.", "Tout le monde dort."],
  };

  assertEquals(exempleDeQuestion(exercice), "5 phrases à remettre dans l'ordre");
});

Deno.test("l'exemple de question d'un exercice de bulles est sa première question", () => {
  const exercice: Exercice = {
    type: "bulles",
    questions: [
      {
        question: "Dans 346 582, quel est le chiffre des dizaines de mille ?",
        choix: ["4", "3", "6"],
        reponse: "4",
      },
    ],
  };

  assertEquals(exempleDeQuestion(exercice), "Dans 346 582, quel est le chiffre des dizaines de mille ?");
});

Deno.test("l'exemple de question d'un texte à trous est la première phrase qui contient un trou", () => {
  const exercice: Exercice = {
    type: "trous",
    consigne: "Retrouve les mots qui manquent.",
    segments: [
      { type: "texte", texte: "Le chat dort. Les " },
      { type: "trou", motAttendu: "abeilles" },
      { type: "texte", texte: " construisent des ruches. " },
      { type: "trou", motAttendu: "reine" },
    ],
    motsAttendus: ["abeilles", "reine"],
    distracteurs: [],
  };

  assertEquals(exempleDeQuestion(exercice), "Les … construisent des ruches.");
});

Deno.test("l'exemple de question d'un texte à trous fait de vers sans ponctuation est le premier vers qui contient un trou", () => {
  const exercice: Exercice = {
    type: "trous",
    consigne: "Retrouve les mots qui manquent.",
    segments: [
      { type: "texte", texte: "Le vent souffle sur la colline\nLa " },
      { type: "trou", motAttendu: "lune" },
      { type: "texte", texte: " brille dans la nuit\nLes étoiles dansent et filent\nLe jour revient avec le " },
      { type: "trou", motAttendu: "bruit" },
    ],
    motsAttendus: ["lune", "bruit"],
    distracteurs: [],
  };

  assertEquals(exempleDeQuestion(exercice), "La … brille dans la nuit");
});
