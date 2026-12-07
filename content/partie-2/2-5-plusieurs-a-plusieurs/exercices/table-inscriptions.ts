import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko, egal, norm } from '@fg/exercices/tolerant';
import { adherents, sports, colPrenom } from '@etats/relais-sportif';
import { DEPART_INSCRIPTIONS, INSCRIPTIONS_ATTENDUES, SPORT_2, inscriptions, autresTables, paires, membre, idOu, afficherDansRef } from '@etats/partie-1-2';

type Ins = NonNullable<ReturnType<typeof inscriptions>>;

/** The (first name, sport) pairs of the registrations table. */
function lire(doc: InspectionDoc, ins: Ins) {
  const a = adherents(doc)!, s = sports(doc)!, p = colPrenom(doc)!;
  return paires(doc, ins, (id) => String(doc.valeur(a.id, id, p.id) ?? ''), (id) => String(doc.valeur(s.id, id, s.colonnes[0].id) ?? ''));
}
const cle = (prenom: string, sport: string) => `${norm(prenom)}|${norm(sport)}`;
const manquantes = (doc: InspectionDoc, ins: Ins) => {
  const vus = new Set(lire(doc, ins).liste.map((x) => cle(x.prenom, x.sport)));
  return INSCRIPTIONS_ATTENDUES.filter(([p, s]) => !vus.has(cle(p, s)));
};

/** A new table that holds the members' names or sports as text (no references). */
const tableEnTexte = (doc: InspectionDoc) => autresTables(doc).find((t) => {
  const rows = doc.lignes(t.id);
  return t.colonnes.some((c) => !c.typeBase.startsWith('Ref') && rows.some((r) => ['Marie', 'Martin', 'Judo', 'Yoga'].some((v) => egal(r[c.id], v))));
});

export default {
  id: 'table-inscriptions',
  type: 'refonte',
  depart: DEPART_INSCRIPTIONS,
  criteres: [
    {
      id: 'table-liaison',
      lien: 'la-table-de-liaison',
      verifier: ({ doc }) => {
        if (inscriptions(doc)) return ok();
        const t = tableEnTexte(doc);
        return t ? ko('texte', { table: t.id }) : ko();
      },
    },
    {
      id: 'complete',
      lien: 'la-table-de-liaison',
      verifier: ({ doc }) => {
        const ins = inscriptions(doc);
        if (!ins) return ko('absente');
        const m = manquantes(doc, ins);
        return m.length ? ko('defaut', { n: m.length, total: INSCRIPTIONS_ATTENDUES.length, exemple: `${m[0][0]} au ${m[0][1].toLowerCase()}` }) : ok();
      },
    },
    {
      id: 'sans-doublon',
      lien: 'la-table-de-liaison',
      verifier: ({ doc }) => {
        const ins = inscriptions(doc);
        if (!ins) return ko('absente');
        const { liste, vides } = lire(doc, ins);
        if (vides) return ko('vide', { n: vides });
        const vus = new Set<string>();
        for (const x of liste) {
          const k = cle(x.prenom, x.sport);
          if (vus.has(k)) return ko('defaut', { exemple: `${x.prenom} au ${x.sport.toLowerCase()}` });
          vus.add(k);
        }
        const incomplete = liste.find((x) => !x.prenom || !x.sport);
        return incomplete ? ko('incomplete', { qui: incomplete.prenom || incomplete.sport }) : ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'texte-pas-ref',
      detecter: ({ doc }) => !inscriptions(doc) && !!tableEnTexte(doc),
      simuler: () => [
        ['AddTable', 'Inscriptions', [{ id: 'Adherent', type: 'Text', isFormula: false }, { id: 'Sport', type: 'Text', isFormula: false }]],
        ['BulkAddRecord', 'Inscriptions', INSCRIPTIONS_ATTENDUES.map(() => null), { Adherent: INSCRIPTIONS_ATTENDUES.map((x) => x[0]), Sport: INSCRIPTIONS_ATTENDUES.map((x) => x[1]) }],
      ],
      depuisDepart: true,
    },
    {
      id: 'oubli-sport-2',
      detecter: ({ doc }) => {
        const ins = inscriptions(doc);
        if (!ins) return false;
        const m = manquantes(doc, ins);
        return m.length > 0 && m.every(([p, s]) => SPORT_2[p] === s);
      },
      simuler: (doc) => {
        const ins = inscriptions(doc)!;
        const ids = lire(doc, ins).liste.filter((x) => SPORT_2[x.prenom] === x.sport).map((x) => x.r.id);
        return [['BulkRemoveRecord', ins.t.id, ids]];
      },
    },
    {
      id: 'doublon',
      detecter: ({ doc }) => {
        const ins = inscriptions(doc);
        if (!ins) return false;
        const k = lire(doc, ins).liste.map((x) => cle(x.prenom, x.sport));
        return new Set(k).size < k.length;
      },
      simuler: (doc) => {
        const ins = inscriptions(doc)!, r = lire(doc, ins).liste[0].r;
        return [['AddRecord', ins.t.id, null, { [ins.adh.id]: r[ins.adh.id], [ins.sport.id]: r[ins.sport.id] }]];
      },
    },
  ],
  solution: [
    { id: 'creer-table', cible: 'bouton-nouveau' },
    {
      id: 'colonnes-ref',
      cible: 'type-colonne',
      actions: (doc) => [
        ['AddTable', 'Inscriptions', [
          { id: 'Adherent', type: `Ref:${adherents(doc)!.id}`, isFormula: false },
          { id: 'Sport', type: `Ref:${sports(doc)!.id}`, isFormula: false },
        ]],
        ['ModifyColumn', 'Inscriptions', 'Adherent', { label: 'Adhérent', untieColIdFromLabel: true }],
      ],
      fait: (doc) => !!inscriptions(doc),
    },
    {
      id: 'affichage',
      actions: (doc) => {
        const ins = inscriptions(doc)!;
        return [...afficherDansRef(doc, ins.t.id, ins.adh.id, colPrenom(doc)!.id), ...afficherDansRef(doc, ins.t.id, ins.sport.id, sports(doc)!.colonnes[0].id)];
      },
      fait: (doc) => { const ins = inscriptions(doc); return !!ins && !!ins.adh.colonneAffichee; },
    },
    {
      id: 'remplir',
      actions: (doc) => {
        const ins = inscriptions(doc)!, a = adherents(doc)!, s = sports(doc)!;
        const l = INSCRIPTIONS_ATTENDUES;
        return [['BulkAddRecord', ins.t.id, l.map(() => null), {
          [ins.adh.id]: l.map(([p]) => membre(doc, p)!.id),
          [ins.sport.id]: l.map(([, sp]) => idOu(doc, s.id, s.colonnes[0].id, sp)),
        }]];
      },
      fait: (doc) => { const ins = inscriptions(doc); return !!ins && !manquantes(doc, ins).length; },
    },
  ],
} satisfies ExerciceCode;
