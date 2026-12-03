import { assertEquals } from "@std/assert";
import { reecouterEstActif, type SituationDeReecouter } from "./reecouter-actif.ts";

const pendantLaPresentation: SituationDeReecouter = {
  figee: false,
  presentationEnCours: true,
  personnageGuideReagit: false,
  nature: "question",
};

Deno.test("« Réécouter » est inactif pendant la lecture de la question (79.12)", () => {
  assertEquals(reecouterEstActif({ ...pendantLaPresentation, nature: "question" }), false);
});

Deno.test("« Réécouter » est inactif pendant la félicitation dite entre deux questions (183.14)", () => {
  assertEquals(
    reecouterEstActif({ figee: true, presentationEnCours: false, personnageGuideReagit: true, nature: "felicitation" }),
    false,
  );
});

Deno.test("« Réécouter » est inactif quand la question est figée", () => {
  assertEquals(
    reecouterEstActif({ ...pendantLaPresentation, figee: true, presentationEnCours: false, nature: "consigne" }),
    false,
  );
});

Deno.test("« Réécouter » reste actif pendant la première lecture d'un texte (129.4)", () => {
  assertEquals(reecouterEstActif({ ...pendantLaPresentation, nature: "introduction" }), true);
});

Deno.test("« Réécouter » reste actif pendant la consigne", () => {
  assertEquals(reecouterEstActif({ ...pendantLaPresentation, nature: "consigne" }), true);
});

Deno.test("« Réécouter » est actif une fois la présentation finie", () => {
  assertEquals(reecouterEstActif({ ...pendantLaPresentation, presentationEnCours: false, nature: "question" }), true);
});
