import { assertEquals } from "@std/assert";
import {
  boutonPrincipalDeLaFin,
  cartesDeLaFin,
  premierTempsDeLaFin,
  type RecompensesDeLaSeance,
  tempsSuivant,
} from "./trois-temps-de-la-fin.ts";

const aucuneRecompense: RecompensesDeLaSeance = {
  matiereReussie: false,
  objet: false,
  tenue: false,
  episode: false,
  badge: false,
  queteAccomplie: false,
  defiOuvert: false,
};

const toutesLesRecompenses: RecompensesDeLaSeance = {
  matiereReussie: true,
  objet: true,
  tenue: true,
  episode: true,
  badge: true,
  queteAccomplie: true,
  defiOuvert: true,
};

Deno.test("Sans récompense, la fin n'a aucune carte", () => {
  assertEquals(cartesDeLaFin(aucuneRecompense), []);
});

Deno.test("Les cartes suivent un ordre fixe : matière, cabane, tenue, épisode, badge, quête, défi (décision 219.1)", () => {
  assertEquals(cartesDeLaFin(toutesLesRecompenses), ["matiere", "cabane", "tenue", "episode", "badge", "quete", "defi"]);
});

Deno.test("Seules les récompenses de la séance ont leur carte, dans l'ordre fixe", () => {
  assertEquals(cartesDeLaFin({ ...aucuneRecompense, queteAccomplie: true, objet: true }), ["cabane", "quete"]);
});

Deno.test("La fin commence par les étoiles quand la séance en montre", () => {
  assertEquals(premierTempsDeLaFin(true, ["cabane"]), { temps: "etoiles" });
});

Deno.test("Sans étoiles ni score à montrer, la fin commence par la première carte", () => {
  assertEquals(premierTempsDeLaFin(false, ["episode", "quete"]), { temps: "recompenses", carte: "episode" });
});

Deno.test("Sans étoiles ni récompense, la fin commence par la suite", () => {
  assertEquals(premierTempsDeLaFin(false, []), { temps: "suite" });
});

Deno.test("« Suite » passe des étoiles à la première carte", () => {
  assertEquals(tempsSuivant({ temps: "etoiles" }, ["cabane", "episode"]), { temps: "recompenses", carte: "cabane" });
});

Deno.test("« Suite » passe des étoiles à la suite quand la séance n'a rien fait gagner d'autre", () => {
  assertEquals(tempsSuivant({ temps: "etoiles" }, []), { temps: "suite" });
});

Deno.test("« Suite » passe d'une carte à la suivante", () => {
  assertEquals(tempsSuivant({ temps: "recompenses", carte: "cabane" }, ["cabane", "episode"]), { temps: "recompenses", carte: "episode" });
});

Deno.test("« Suite » passe de la dernière carte à la suite", () => {
  assertEquals(tempsSuivant({ temps: "recompenses", carte: "episode" }, ["cabane", "episode"]), { temps: "suite" });
});

Deno.test("Une carte arrivée en retard après la carte montrée vient à son tour", () => {
  assertEquals(tempsSuivant({ temps: "recompenses", carte: "cabane" }, ["cabane", "badge"]), { temps: "recompenses", carte: "badge" });
});

Deno.test("Une carte arrivée en retard avant la carte montrée ne fait pas revenir en arrière", () => {
  assertEquals(tempsSuivant({ temps: "recompenses", carte: "episode" }, ["cabane", "episode", "quete"]), { temps: "recompenses", carte: "quete" });
});

Deno.test("La suite est le dernier temps : elle y reste", () => {
  assertEquals(tempsSuivant({ temps: "suite" }, ["cabane"]), { temps: "suite" });
});

Deno.test("Le bouton principal est « Leçon suivante » quand la fin en propose une", () => {
  assertEquals(boutonPrincipalDeLaFin({ suiteConnue: true, leconSuivante: true }), "lecon-suivante");
});

Deno.test("Sans leçon suivante, le bouton principal est « Toutes les leçons » (décision 219.4)", () => {
  assertEquals(boutonPrincipalDeLaFin({ suiteConnue: true, leconSuivante: false }), "toutes-les-lecons");
});

Deno.test("Quand la suite n'est pas connue, le bouton principal est « Accueil » (décision 219.4)", () => {
  assertEquals(boutonPrincipalDeLaFin({ suiteConnue: false, leconSuivante: false }), "accueil");
});
