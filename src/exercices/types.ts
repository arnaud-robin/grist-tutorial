// The model of an exercise (PRD §6 and §10). The code (this file's types,
// written in TypeScript next to each exercise) holds the checks, mutations,
// frequent-error detectors and the solution; the text (YAML next to it,
// written by trainers) holds the instructions, criterion labels, failure
// messages, hints and step captions. Only identifiers link the two.
import type { Action } from '../grist/panneau';
import type { InspectionDoc } from '../grist/inspection';
import type { ConfigAcces, UtilisateurFictif } from './acces';

export type TypeExercice = 'pas-a-pas' | 'a-vous' | 'debogage' | 'refonte' | 'reperage' | 'modelisation' | 'chrono' | 'examen';

/**
 * A check result. `cle` picks a failure message in the YAML (with {vars}
 * filled in), so a check can say what it found: "J'ai trouvé la table
 * {table}, mais pas de colonne qui la relie aux sports."
 */
export type Resultat = { ok: boolean; cle?: string; vars?: Record<string, string | number> };

export interface Contexte {
  doc: InspectionDoc;
  /** Access rules configured in the simulator (chapters 5.2, TP 5, exam). */
  acces: ConfigAcces;
}

export type Actions = Action[] | ((doc: InspectionDoc) => Action[]);

export interface Critere {
  id: string;
  /**
   * Actions the checker applies before checking, then undoes (a mutation:
   * it proves there is a real formula, reference or filter). Several
   * groups are applied in order. Criteria with a mutation run on "Vérifier",
   * or on their own when every other criterion is met.
   */
  mutation?: (ctx: Contexte) => Action[][];
  verifier(ctx: Contexte): Resultat;
  /** Anchor of the course section to reread when it fails. */
  lien?: string;
}

export interface ErreurFrequente {
  id: string;
  detecter(ctx: Contexte): boolean;
  /** For the tests: actions that produce this error from the solution state. */
  simuler: (doc: InspectionDoc) => Action[];
  /** For the tests: start from the start state instead of the solution state. */
  depuisDepart?: boolean;
  /** For the tests of access exercises: changes the simulator's rules to produce this error (applied with `simuler`). */
  simulerAcces?: (c: ConfigAcces, doc: InspectionDoc) => ConfigAcces;
}

export interface Etape {
  id: string;
  /** Named element to point at (src/grist/selecteurs.ts). */
  cible?: string;
  actions?: Actions;
  /** Already done in the learner's document: lets "Montrez-moi" continue from it. */
  fait?: (doc: InspectionDoc) => boolean;
  /** Changes the access rules simulator (access exercises). */
  acces?: (c: ConfigAcces) => ConfigAcces;
}

/** A column of a starting state. `ref: 'Table'` makes a Ref column; values are then matched on the target's first column. */
export interface ColDef {
  id: string;
  label?: string;
  type?: string;
  formule?: string;
  /** A trigger formula on a data column (formule d'initialisation). */
  formuleInit?: string;
  ref?: string;
  refListe?: string;
  /** Column of the target shown by a Ref (default: its first column). */
  affiche?: string;
  choix?: string[];
}
export interface TableDef { id: string; cols: ColDef[]; lignes?: any[][] }

export interface EtatDepart {
  id: string;
  /** Starts from another state, or from an exercise's start plus its solution. */
  base?: string | { apres: string };
  tables?: TableDef[];
  actions?: Actions;
  /** Page to show at the end (default: the first one). */
  page?: string;
}

export interface Scenario {
  id: string;
  obligatoire: boolean;
  /** Actions applied before the checks; the scenarios run one after the other, on the same copy. */
  jouer(ctx: Contexte, memoire: Record<string, any>): Promise<Action[][]> | Action[][];
  verifier(ctx: Contexte, memoire: Record<string, any>): Resultat;
  /** Some scenarios submit through the form (outside the undo history). */
  horsHistorique?: boolean;
  lien?: string;
}

export interface ExerciceCode {
  id: string;
  type: TypeExercice;
  depart?: string | EtatDepart;
  criteres: Critere[];
  erreurs?: ErreurFrequente[];
  solution: Etape[];
  /** Access rules simulator: fictional users, and the starting rules. */
  acces?: { utilisateurs: UtilisateurFictif[]; depart?: ConfigAcces };
  /** Exam: the life of the town hall, played on the learner's document. */
  scenarios?: Scenario[];
  tests?: {
    /** A variant of the solution with other names (test 4). Default: every column renamed. */
    variante?: (doc: InspectionDoc) => Action[];
    /** A "typed by hand" solution, refused by the mutations (test 5). Default: formulas turned into data. */
    enDur?: (doc: InspectionDoc) => Action[];
    /** Access exercises: the simulator's rules of a "hard-coded" solution (test 5), applied with `enDur`. */
    enDurAcces?: (c: ConfigAcces, doc: InspectionDoc) => ConfigAcces;
    /** Access exercises: the simulator's rules of the variant (test 4), applied with `variante`. */
    varianteAcces?: (c: ConfigAcces, doc: InspectionDoc) => ConfigAcces;
  };
}

/** Text side of an exercise (YAML). */
export interface ExerciceTexte {
  id: string;
  titre: string;
  type: TypeExercice;
  chapitre: string;
  duree: number;
  consigne: string; // HTML
  criteres: Record<string, { libelle: string; echec?: Record<string, string> | string; /** Exam: the level 1 hint of this step. */ indice?: string }>;
  erreurs?: Record<string, string>;
  indices: [string, string, string]; // HTML
  /** Named element highlighted with hint 2. */
  repere?: string;
  etapes?: Record<string, string>;
  reussite: string; // HTML
  liens?: { titre: string; href: string }[];
  scenarios?: Record<string, { libelle: string; echec?: Record<string, string> | string; chapitre?: string }>;
  /** Repérage and Modélisation: the data of the exercise (no Grist). */
  donnees?: any;
}
