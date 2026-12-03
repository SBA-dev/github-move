export type SituationDeReecouter = {
  readonly figee: boolean;
  readonly presentationEnCours: boolean;
  readonly personnageGuideReagit: boolean;
  readonly nature: string | undefined;
};

const NATURES_QUI_SE_REECOUTENT = ["consigne", "introduction"];

export const reecouterEstActif = (situation: SituationDeReecouter): boolean => {
  if (situation.figee) return false;
  const laQuestionSeLit = situation.presentationEnCours && !situation.personnageGuideReagit &&
    !NATURES_QUI_SE_REECOUTENT.includes(situation.nature ?? "");
  return !laQuestionSeLit;
};
