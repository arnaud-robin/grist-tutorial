import type { ExerciceCode } from '@fg/exercices/types';
import { ok, ko, egal, norm, typeFr } from '@fg/exercices/tolerant';
import { convertirEnRef } from '@fg/exercices/actions';
import { RELAIS_SPORT_TEXTE, adherents, sports, colRefSport, membres, SPORT_DE } from '@etats/relais-sportif';

/** The members' sport column, whatever its type: the column holding "Judo" and "Tennis". */
const colSportQuelconque = (doc: Parameters<typeof adherents>[0]) => {
  const a = adherents(doc);
  if (!a) return undefined;
  return colRefSport(doc) ?? a.colonnes.find((c) => norm(c.id) === 'sport' || norm(c.label) === 'sport')
    ?? a.colonnes.find((c) => doc.lignes(a.id).some((r) => egal(doc.affiche(a.id, r.id, c.id), 'Judo')));
};

export default {
  id: 'relier-sport',
  type: 'pas-a-pas',
  depart: RELAIS_SPORT_TEXTE,
  criteres: [
    {
      id: 'colonne-ref',
      lien: 'transformer-une-colonne-de-texte-en-reference',
      verifier: ({ doc }) => {
        const a = adherents(doc);
        if (!a) return ko();
        if (colRefSport(doc)) return ok();
        const c = colSportQuelconque(doc);
        if (c?.typeBase === 'Ref') return ko('mauvaise-table', { colonne: c.label || c.id, cible: c.cible ?? '?' });
        return c ? ko('texte', { table: a.id, colonne: c.label || c.id, type: typeFr(c.type) }) : ko();
      },
    },
    {
      id: 'affiche-nom',
      lien: 'la-colonne-d-affichage',
      verifier: ({ doc }) => {
        const a = adherents(doc), c = colRefSport(doc);
        if (!a || !c) return ko('defaut', { affiche: '?' });
        const premier = doc.lignes(a.id)[0];
        const affiche = premier ? doc.affiche(a.id, premier.id, c.id) : '';
        const s = sports(doc)!;
        return c.colonneAffichee && norm(c.colonneAffichee) === norm(s.colonnes[0].id) ? ok() : ko('defaut', { affiche: String(affiche) });
      },
    },
    {
      id: 'aucune-perte',
      lien: 'transformer-une-colonne-de-texte-en-reference',
      verifier: ({ doc }) => {
        if (!colRefSport(doc)) return ko('defaut', { n: '?', prenom: '?' });
        const s = sports(doc)!, c = colRefSport(doc)!, nom = s.colonnes[0].id;
        const mauvais = membres(doc).filter(({ r, prenom }) => {
          const id = r[c.id];
          return prenom in SPORT_DE && (typeof id !== 'number' || !id || !egal(doc.valeur(s.id, id, nom), SPORT_DE[prenom]));
        });
        return mauvais.length ? ko('defaut', { n: mauvais.length, prenom: mauvais[0].prenom }) : ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'texte-pas-ref',
      detecter: ({ doc }) => { const c = colSportQuelconque(doc); return !!c && !c.typeBase.startsWith('Ref'); },
      simuler: () => [],
      depuisDepart: true,
    },
    {
      id: 'affiche-identifiant',
      detecter: ({ doc }) => { const c = colRefSport(doc); return !!c && !c.colonneAffichee; },
      simuler: (doc) => {
        const a = adherents(doc)!, c = colRefSport(doc)!;
        return [['ModifyColumn', a.id, c.id, { visibleCol: 0 }], ['SetDisplayFormula', a.id, null, c.ref, '']];
      },
    },
    {
      id: 'valeurs-perdues',
      detecter: ({ doc }) => {
        const a = adherents(doc), c = colRefSport(doc);
        return !!a && !!c && doc.lignes(a.id).some((r) => typeof r[c.id] !== 'number' || !r[c.id]);
      },
      simuler: (doc) => {
        const a = adherents(doc)!, c = colRefSport(doc)!;
        const r = doc.lignes(a.id);
        return [['BulkUpdateRecord', a.id, [r[1].id, r[7].id], { [c.id]: [0, 'Tenis'] }]];
      },
    },
  ],
  solution: [
    { id: 'choisir-colonne', cible: 'colonne:Sport' },
    { id: 'ouvrir-panneau', cible: 'ouvrir-panneau-creation' },
    {
      id: 'convertir',
      cible: 'type-colonne',
      actions: (doc) => convertirEnRef(doc, adherents(doc)!.id, colSportQuelconque(doc)!.id, sports(doc)!.id, sports(doc)!.colonnes[0].id),
      fait: (doc) => !!colRefSport(doc),
    },
  ],
} satisfies ExerciceCode;

