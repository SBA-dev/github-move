import { type KeyboardEvent, useCallback, useRef } from "react";
import {
  type Defi,
  defisDuParcours,
  type DefiReleve,
  etatDuDefi,
  type GrandDefi,
  type LeconDesClassesDAvant,
  type LeconDuParcours,
  type LeconReussieDUneClasseAuDessus,
  matiereOuverteDuParcours,
  matieresDuParcours,
  type Parcours,
  parcoursDeLaMatiere,
} from "@domain/apprentissage";
import type { CodeDeMatiere, Matiere, Niveau } from "@domain/catalogue";
import type { ProfilEnCours } from "@domain/famille";
import type { Univers } from "@domain/motivation";
import {
  annonceDeLaLecon,
  annonceDeLaLeconDesClassesDAvant,
  annonceDeLaLeconDUneClasseAuDessus, AUCUNE_LECON_POUR_LA_CLASSE, compteurDuParcours, libelleDeLOnglet,
  SOUS_TITRE_DU_PARCOURS, titreDesLeconsDejaReussies,
} from "./textes-du-parcours.ts";
import { habillageDeLaMatiere, PictogrammeDeMatiere } from "../matieres/index.ts";
import { DessinDuParcours } from "./DessinDuParcours.tsx";
import { BoutonDeLecon } from "./BoutonDeLecon.tsx";
import { RepereDuDefi } from "./RepereDuDefi.tsx";
import { EtatDeLaLecon } from "./EtatDeLaLecon.tsx";
import { SectionDesClassesDAvant } from "./SectionDesClassesDAvant.tsx";
import { niveauDuProfil } from "./niveau-du-profil.ts";
import { type LecturesDuParcours, useLecturesDuParcours } from "./useLecturesDuParcours.ts";
import type { ProchainesLeconsConnues } from "./useProchainesLeconsConnues.ts";
import { useLeconDeLaDerniereSeance } from "../accueil/useEntreesDuJour.ts";

type Props = {
  readonly profil: ProfilEnCours;
  readonly univers: Univers;
  /** La dernière matière choisie pendant l'utilisation en cours. */
  readonly matiereChoisie: CodeDeMatiere | undefined;
  readonly onChoisirLaMatiere: (matiere: CodeDeMatiere) => void;
  /** Les matières dont l'enfant a déplié les leçons des classes d'avant pendant l'utilisation en cours. */
  readonly classesDAvantDeplieesPour: ReadonlySet<CodeDeMatiere>;
  readonly onBasculerLesClassesDAvant: (matiere: CodeDeMatiere) => void;
  readonly onOuvrirLaLecon: (leconId: string) => void;
  /** La prochaine leçon vue la dernière fois dans chaque matière : d'où le personnage guide marche, si elle a avancé. */
  readonly prochainesLeconsConnues: ProchainesLeconsConnues;
  readonly onMemoriserLaProchaineLecon: (matiere: CodeDeMatiere, leconId: string | undefined) => void;
  /** L'enfant choisit de relever un défi ouvert. */
  readonly onReleverLeDefi: (defi: Defi | GrandDefi) => void;
};

/** L'écran « Mon parcours » : les leçons du niveau de l'enfant, matière par matière. Il n'affiche que ce que le domaine calcule. */
export function MonParcours(
  {
    profil,
    univers,
    matiereChoisie,
    onChoisirLaMatiere,
    classesDAvantDeplieesPour,
    onBasculerLesClassesDAvant,
    onOuvrirLaLecon,
    prochainesLeconsConnues,
    onMemoriserLaProchaineLecon,
    onReleverLeDefi,
  }: Props,
) {
  const lectures = useLecturesDuParcours(profil.id);
  const derniere = useLeconDeLaDerniereSeance(profil.id);
  const niveau = niveauDuProfil(profil.niveau);
  const luesToutes = lectures !== undefined && derniere !== undefined;
  return (
    <section className="mon-parcours" aria-labelledby="titre-de-mon-parcours">
      <h2 id="titre-de-mon-parcours">Mon parcours</h2>
      <p className="sous-titre-du-parcours etiquette-sur-le-decor" data-testid="sous-titre-du-parcours">{SOUS_TITRE_DU_PARCOURS}</p>
      {!luesToutes && <p role="status" className="etiquette-sur-le-decor">Chargement du parcours…</p>}
      {luesToutes && niveau === undefined && <p className="etiquette-sur-le-decor">{AUCUNE_LECON_POUR_LA_CLASSE}</p>}
      {luesToutes && niveau !== undefined && (
        <ParcoursDuNiveau
          univers={univers}
          lectures={lectures}
          niveau={niveau}
          leconDeLaDerniereSeance={derniere.lecon}
          matiereChoisie={matiereChoisie}
          onChoisirLaMatiere={onChoisirLaMatiere}
          classesDAvantDeplieesPour={classesDAvantDeplieesPour}
          onBasculerLesClassesDAvant={onBasculerLesClassesDAvant}
          onOuvrirLaLecon={onOuvrirLaLecon}
          prochainesLeconsConnues={prochainesLeconsConnues}
          onMemoriserLaProchaineLecon={onMemoriserLaProchaineLecon}
          onReleverLeDefi={onReleverLeDefi}
        />
      )}
    </section>
  );
}

type PropsDuNiveau = Omit<Props, "profil"> & {
  readonly lectures: LecturesDuParcours;
  readonly niveau: Niveau;
  /** Pour ouvrir, sans matière choisie, la matière de la leçon du jour (celle du bouton « Jouer » de l'accueil). */
  readonly leconDeLaDerniereSeance: string | undefined;
};

function ParcoursDuNiveau(
  {
    univers,
    lectures,
    niveau,
    leconDeLaDerniereSeance,
    matiereChoisie,
    onChoisirLaMatiere,
    classesDAvantDeplieesPour,
    onBasculerLesClassesDAvant,
    onOuvrirLaLecon,
    prochainesLeconsConnues,
    onMemoriserLaProchaineLecon,
    onReleverLeDefi,
  }: PropsDuNiveau,
) {
  const entrees = { ...lectures, niveau };
  const matieres = matieresDuParcours(entrees);
  const matiereDeLaDerniereSeance = lectures.lecons.find((lecon) => lecon.id === leconDeLaDerniereSeance)?.matiere.code;
  const ouverte = matiereOuverteDuParcours({ parcours: entrees, matiereDeLaDerniereSeance }, matiereChoisie);
  const codeDeLaMatiere = ouverte?.code;
  const memoriser = useCallback(
    (leconId: string | undefined) => {
      if (codeDeLaMatiere !== undefined) onMemoriserLaProchaineLecon(codeDeLaMatiere, leconId);
    },
    [onMemoriserLaProchaineLecon, codeDeLaMatiere],
  );
  if (!ouverte) return <p className="etiquette-sur-le-decor">{AUCUNE_LECON_POUR_LA_CLASSE}</p>;
  const parcours = parcoursDeLaMatiere(entrees, ouverte);
  return (
    <>
      <OngletsDesMatieres matieres={matieres} ouverte={ouverte.code} onChoisir={onChoisirLaMatiere} />
      <div role="tabpanel" id="parcours-de-la-matiere" aria-labelledby={`onglet-${ouverte.code}`} className="parcours-de-la-matiere">
        <h3 className="titre-du-parcours" data-testid="titre-du-parcours"><PictogrammeDeMatiere matiere={ouverte.code} />{ouverte.libelle} · {niveau.valeur}</h3>
        <LeconsDuParcours
          key={ouverte.code}
          parcours={parcours}
          defis={defisDuParcours(parcours, ouverte, niveau)}
          defisReleves={lectures.defisReleves}
          univers={univers}
          prochaineLeconConnue={prochainesLeconsConnues.get(ouverte.code)}
          onMemoriserLaProchaineLecon={memoriser}
          onOuvrirLaLecon={onOuvrirLaLecon}
          onReleverLeDefi={onReleverLeDefi}
        />
        <BlocsDesLeconsDejaReussies lecons={parcours.leconsReussiesDesClassesAuDessus} onOuvrirLaLecon={onOuvrirLaLecon} />
        <LeconsDesClassesDAvant
          lecons={parcours.leconsDesClassesDAvant}
          deplie={classesDAvantDeplieesPour.has(ouverte.code)}
          onBasculer={() => onBasculerLesClassesDAvant(ouverte.code)}
          onOuvrirLaLecon={onOuvrirLaLecon}
        />
      </div>
    </>
  );
}

type PropsDesOnglets = {
  readonly matieres: readonly Matiere[];
  readonly ouverte: CodeDeMatiere;
  readonly onChoisir: (matiere: CodeDeMatiere) => void;
};

function OngletsDesMatieres({ matieres, ouverte, onChoisir }: PropsDesOnglets) {
  const onglets = useRef(new Map<CodeDeMatiere, HTMLButtonElement>());
  const choisir = (matiere: Matiere | undefined) => {
    if (!matiere) return;
    onChoisir(matiere.code);
    onglets.current.get(matiere.code)?.focus();
  };
  const surUneTouche = (evenement: KeyboardEvent) => {
    const indexDeLaMatiere = matieres.findIndex((matiere) => matiere.code === ouverte);
    const voisine = { ArrowRight: 1, ArrowLeft: -1 }[evenement.key];
    if (voisine !== undefined) choisir(matieres[(indexDeLaMatiere + voisine + matieres.length) % matieres.length]);
    else if (evenement.key === "Home") choisir(matieres[0]);
    else if (evenement.key === "End") choisir(matieres[matieres.length - 1]);
    else return;
    evenement.preventDefault();
  };
  return (
    <div role="tablist" aria-label="Matières" className="onglets-des-matieres" onKeyDown={surUneTouche}>
      {matieres.map((matiere) => (
        <button
          key={matiere.code}
          type="button"
          role="tab"
          id={`onglet-${matiere.code}`}
          data-matiere={matiere.code}
          style={habillageDeLaMatiere(matiere.code)}
          aria-selected={matiere.code === ouverte}
          aria-controls="parcours-de-la-matiere"
          tabIndex={matiere.code === ouverte ? 0 : -1}
          ref={(onglet) => {
            if (onglet) onglets.current.set(matiere.code, onglet);
            else onglets.current.delete(matiere.code);
          }}
          onClick={() => onChoisir(matiere.code)}
        >
          <PictogrammeDeMatiere matiere={matiere.code} />
          {libelleDeLOnglet(matiere.code)}
        </button>
      ))}
    </div>
  );
}

type PropsDesLecons = {
  readonly parcours: Parcours;
  readonly defis: readonly (Defi | GrandDefi)[];
  readonly defisReleves: readonly DefiReleve[];
  readonly univers: Univers;
  readonly prochaineLeconConnue: string | undefined;
  readonly onMemoriserLaProchaineLecon: (leconId: string | undefined) => void;
  readonly onOuvrirLaLecon: (leconId: string) => void;
  readonly onReleverLeDefi: (defi: Defi | GrandDefi) => void;
};

function LeconsDuParcours(
  { parcours, defis, defisReleves, univers, prochaineLeconConnue, onMemoriserLaProchaineLecon, onOuvrirLaLecon, onReleverLeDefi }: PropsDesLecons,
) {
  const defiApres = (lecon: LeconDuParcours) => defis.find((defi) => defi.lecons.at(-1) === lecon.lecon);
  return (
    <>
      <div className="progression-du-parcours">
        <progress value={parcours.nombreDeLeconsReussies} max={parcours.nombreDeLecons} aria-hidden="true" />
        <p data-testid="compteur-du-parcours">{compteurDuParcours(parcours.nombreDeLeconsReussies, parcours.nombreDeLecons)}</p>
      </div>
      <DessinDuParcours
        parcours={parcours}
        univers={univers}
        prochaineLeconConnue={prochaineLeconConnue}
        onMemoriserLaProchaineLecon={onMemoriserLaProchaineLecon}
        renduDeLaLecon={(lecon: LeconDuParcours) => (
          <button
            type="button"
            className="lecon-du-parcours"
            data-testid="lecon-du-parcours"
            data-etat={lecon.etat.genre}
            aria-label={annonceDeLaLecon(lecon)}
            onClick={() => onOuvrirLaLecon(lecon.lecon)}
          >
            <span className="place-de-la-lecon" data-testid="place-de-la-lecon">Leçon {lecon.place}</span>
            <span className="titre-de-la-lecon">{lecon.titre}</span>
            <EtatDeLaLecon etat={lecon.etat} />
          </button>
        )}
        renduApresLaLecon={(lecon: LeconDuParcours) => {
          const defi = defiApres(lecon);
          return defi && <RepereDuDefi defi={defi} etat={etatDuDefi(defi, parcours, defisReleves)} onRelever={onReleverLeDefi} />;
        }}
      />
    </>
  );
}

type PropsDesBlocs = {
  readonly lecons: readonly LeconReussieDUneClasseAuDessus[];
  readonly onOuvrirLaLecon: (leconId: string) => void;
};

function parNiveau(lecons: readonly LeconReussieDUneClasseAuDessus[]): ReadonlyMap<string, LeconReussieDUneClasseAuDessus[]> {
  const groupes = new Map<string, LeconReussieDUneClasseAuDessus[]>();
  for (const lecon of lecons) groupes.set(lecon.niveau.valeur, [...(groupes.get(lecon.niveau.valeur) ?? []), lecon]);
  return groupes;
}

/** Les leçons déjà réussies dans une classe au-dessus : hors compteur, à rejouer si l'enfant le souhaite. */
function BlocsDesLeconsDejaReussies({ lecons, onOuvrirLaLecon }: PropsDesBlocs) {
  return [...parNiveau(lecons)].map(([niveau, duNiveau]) => {
    const idDuTitre = `titre-deja-reussies-${niveau}`;
    return (
      <section key={niveau} className="lecons-deja-reussies" aria-labelledby={idDuTitre}>
        <h4 id={idDuTitre}>{titreDesLeconsDejaReussies(niveau)}</h4>
        <ul className="lecons-du-parcours">
          {duNiveau.map((lecon) => (
            <li key={lecon.lecon}>
              <button
                type="button"
                className="lecon-du-parcours"
                data-testid="lecon-deja-reussie"
                data-etat="reussie"
                aria-label={annonceDeLaLeconDUneClasseAuDessus(lecon)}
                onClick={() => onOuvrirLaLecon(lecon.lecon)}
              >
                <span className="place-de-la-lecon" aria-hidden="true">{lecon.niveau.valeur}</span>
                <span className="titre-de-la-lecon" aria-hidden="true">{lecon.titre}</span>
                <span className="etat-de-la-lecon" aria-hidden="true">
                  <span className="etoiles-de-la-lecon">{"★".repeat(lecon.etoiles?.nombre ?? 0)} ✓</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  });
}

type PropsDesClassesDAvant = {
  readonly lecons: readonly LeconDesClassesDAvant[];
  readonly deplie: boolean;
  readonly onBasculer: () => void;
  readonly onOuvrirLaLecon: (leconId: string) => void;
};

/** Les leçons des niveaux inférieurs : à part, hors compteur, jamais la prochaine leçon. Pas de bloc au CP. */
function LeconsDesClassesDAvant({ lecons, deplie, onBasculer, onOuvrirLaLecon }: PropsDesClassesDAvant) {
  if (lecons.length === 0) return null;
  return (
    <SectionDesClassesDAvant nombre={lecons.length} deplie={deplie} onBasculer={onBasculer}>
      <ul className="lecons-du-parcours">
        {lecons.map((lecon) => (
          <li key={lecon.lecon}>
            <BoutonDeLecon
              titre={lecon.titre}
              repere={lecon.niveau.valeur}
              etat={lecon.etat}
              annonce={annonceDeLaLeconDesClassesDAvant(lecon)}
              testid="lecon-des-classes-d-avant"
              onOuvrir={() => onOuvrirLaLecon(lecon.lecon)}
            />
          </li>
        ))}
      </ul>
    </SectionDesClassesDAvant>
  );
}
