// Shared by "afficher-tarif" and "afficher-horaire": a column of the
// members table that shows a field of their sport, through the reference.
import type { ExerciceCode, EtatDepart } from '@fg/exercices/types';
import type { InspectionDoc, Colonne } from '@fg/grist/inspection';
import { ok, ko, egal, estErreur, norm } from '@fg/exercices/tolerant';
import { ajouterFormule, modifierOu } from '@fg/exercices/actions';
import { adherents, sports, colRefSport, membres, SPORT_DE, sportInfo } from '@etats/relais-sportif';

const INDEX = { Tarif: 1, Horaire: 2, Places: 3 } as const;
type Champ = keyof typeof INDEX;

/** Expected value of `champ` for a member, read from the live Sports table (it may have been changed). */
function attendu(doc: InspectionDoc, prenom: string, champ: Champ) {
  const s = sports(doc);
  const nomSport = SPORT_DE[prenom];
  if (!s || !nomSport) return undefined;
  const col = s.colonnes.find((c) => norm(c.id) === norm(champ)) ?? s.colonnes[INDEX[champ]];
  const row = doc.lignes(s.id).find((r) => egal(r[s.colonnes[0].id], nomSport));
  return row ? row[col.id] : sportInfo(nomSport)[INDEX[champ]];
}

/** How many members a column shows `champ` for. */
function score(doc: InspectionDoc, c: Colonne, champ: Champ) {
  const a = adherents(doc)!;
  const m = membres(doc).filter((x) => x.prenom in SPORT_DE);
  return { bons: m.filter(({ r, prenom }) => egal(doc.affiche(a.id, r.id, c.id), attendu(doc, prenom, champ))).length, total: m.length };
}

/** The column that best shows `champ` (the reference column itself excluded). */
export function colonneChamp(doc: InspectionDoc, champ: Champ): { c: Colonne; bons: number; total: number } | undefined {
  const a = adherents(doc);
  if (!a) return undefined;
  const ref = colRefSport(doc);
  let best: { c: Colonne; bons: number; total: number } | undefined;
  for (const c of a.colonnes) {
    if (c.id === ref?.id) continue;
    const s = score(doc, c, champ);
    if (s.bons > 0 && (!best || s.bons > best.bons)) best = { c, ...s };
  }
  return best;
}

/** A new formula column of the members table in error (a misspelled field, say). */
const colonneEnErreur = (doc: InspectionDoc) => {
  const a = adherents(doc);
  return a?.colonnes.find((c) => c.estFormule && doc.lignes(a.id).some((r) => estErreur(r[c.id])));
};

export function exerciceChampRapporte(o: {
  id: string; type: 'pas-a-pas' | 'a-vous'; depart: EtatDepart; champ: Champ; nouvelleValeur: string | number;
  /** Fields already shown at the start (from the previous exercise): not a mistake. */
  dejaLa?: Champ[];
}): ExerciceCode {
  const { champ } = o;
  const autres = (Object.keys(INDEX) as Champ[]).filter((x) => x !== champ && !(o.dejaLa ?? []).includes(x));
  return {
    id: o.id,
    type: o.type,
    depart: o.depart,
    criteres: [
      {
        id: 'colonne',
        lien: 'les-champs-rapportes',
        verifier: ({ doc }) => {
          const b = colonneChamp(doc, champ);
          if (!b) return ko();
          return b.bons === b.total ? ok() : ko('partiel', { colonne: b.c.label || b.c.id, n: b.bons, total: b.total });
        },
      },
      {
        id: 'formule',
        lien: 'les-champs-rapportes',
        verifier: ({ doc }) => {
          const b = colonneChamp(doc, champ);
          if (!b) return ko('absente');
          return b.c.estFormule ? ok() : ko('defaut', { colonne: b.c.label || b.c.id });
        },
      },
      {
        id: 'suit-sport',
        lien: 'les-champs-rapportes',
        // Change the judo's value in Sports: every judoka must follow.
        mutation: ({ doc }) => {
          const s = sports(doc)!;
          const col = s.colonnes.find((c) => norm(c.id) === norm(champ)) ?? s.colonnes[INDEX[champ]];
          return [modifierOu(doc, s.id, s.colonnes[0].id, 'Judo', { [col.id]: o.nouvelleValeur })];
        },
        verifier: ({ doc }) => {
          const b = colonneChamp(doc, champ);
          if (!b) return ko('absente');
          const a = adherents(doc)!;
          const judokas = membres(doc).filter((m) => SPORT_DE[m.prenom] === 'Judo');
          const suivent = judokas.filter(({ r }) => egal(doc.affiche(a.id, r.id, b.c.id), o.nouvelleValeur));
          return suivent.length === judokas.length && judokas.length > 0 ? ok() : ko('defaut', { colonne: b.c.label || b.c.id, n: suivent.length, total: judokas.length });
        },
      },
    ],
    erreurs: [
      {
        id: 'valeurs-tapees',
        detecter: ({ doc }) => { const b = colonneChamp(doc, champ); return !!b && !b.c.estFormule && b.bons === b.total; },
        simuler: (doc) => {
          const a = adherents(doc)!;
          const rows = membres(doc);
          return [['AddColumn', a.id, `${champ}2`, { isFormula: false, type: champ === 'Horaire' ? 'Text' : 'Numeric' }],
            ['BulkUpdateRecord', a.id, rows.map((x) => x.r.id), { [`${champ}2`]: rows.map((x) => attendu(doc, x.prenom, champ)) }],
            ...colonnesDuChamp(doc, champ).map((c) => ['RemoveColumn', a.id, c.id])];
        },
        depuisDepart: true,
      },
      {
        id: 'formule-erreur',
        detecter: ({ doc }) => !colonneChamp(doc, champ) && !!colonneEnErreur(doc),
        simuler: () => [...ajouterFormule('Adherents', 'Essai', `$Sport.${champ}s`)],
        depuisDepart: true,
      },
      {
        id: 'mauvais-champ',
        detecter: ({ doc }) => !colonneChamp(doc, champ) && autres.some((x) => !!colonneChamp(doc, x)?.c.estFormule),
        simuler: () => [...ajouterFormule('Adherents', 'Essai', `$Sport.${autres[0]}`)],
        depuisDepart: true,
      },
    ],
    solution: [
      { id: 'ajout-colonne', cible: 'ajout-colonne' },
      {
        id: 'champ-rapporte',
        actions: (doc) => ajouterFormule(adherents(doc)!.id, champ, `$${colRefSport(doc)!.id}.${champ}`, champ, champ === 'Horaire' ? 'Text' : 'Any'),
        fait: (doc) => !!colonneChamp(doc, champ)?.c.estFormule,
      },
    ],
  };
}

/** Columns already showing `champ` (to remove them when simulating an error). */
function colonnesDuChamp(doc: InspectionDoc, champ: Champ) {
  const b = colonneChamp(doc, champ);
  return b ? [b.c] : [];
}
