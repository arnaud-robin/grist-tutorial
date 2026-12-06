// TP 2: the whole structure of the club, built from a statement. Checked
// loosely: any table and column names, found by their content.
import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Table, Colonne } from '@fg/grist/inspection';
import type { Action } from '@fg/grist/panneau';
import { ok, ko, egal, typeFr, dateGrist, tableContenant, colonnesRefVers } from '@fg/exercices/tolerant';
import { ajouterFormule, modifierOu } from '@fg/exercices/actions';
import { NOUVEAU_DOCUMENT, colonneAvec, colonneParNom, inscriptions, autresTables, afficherDansRef } from '@etats/partie-1-2';

// ---------- The statement's data ----------

const SPORTS_TP = [['Judo', 120, 'Mardi 18h', 20], ['Tennis', 150, 'Mercredi 17h', 12], ['Yoga', 100, 'Jeudi 19h', 15]] as const;
const ADHERENTS_TP = [
  ['Martin', 'Marie', 'marie.martin@exemple.fr', '2012-03-14', true],
  ['Durand', 'Paul', 'paul.durand@exemple.fr', '2010-11-02', false],
  ['Bernard', 'Léa', 'lea.bernard@exemple.fr', '2013-06-27', true],
  ['Petit', 'Hugo', 'hugo.petit@exemple.fr', '2011-01-09', false],
] as const;
const INSCRIPTIONS_TP = [['Marie', 'Judo', '2026-09-01'], ['Marie', 'Yoga', '2026-09-15'], ['Paul', 'Tennis', '2026-09-01'], ['Léa', 'Judo', '2026-09-08'], ['Hugo', 'Tennis', '2026-09-03']] as const;
const NOUVEAU_TARIF_JUDO = 130;

// ---------- Finders ----------

const tSports = (doc: InspectionDoc) => tableContenant(doc, ['Judo', 'Tennis', 'Yoga']);
const tAdh = (doc: InspectionDoc) => tableContenant(doc, ['Marie', 'Paul', 'Léa']);
const ins = (doc: InspectionDoc) => inscriptions(doc, tAdh(doc), tSports(doc));
const nom = (c: Colonne) => c.label || c.id;
const numerique = (c?: Colonne) => !!c && ['Numeric', 'Int'].includes(c.typeBase);

const colNomSport = (doc: InspectionDoc, s: Table) => colonneAvec(doc, s, ['Judo', 'Yoga'])!;
const colTarifSport = (doc: InspectionDoc, s: Table) => colonneParNom(s, ['tarif', 'prix', 'cotisation', 'montant']) ?? colonneAvec(doc, s, [120, 150, 100]);
const colPlaces = (doc: InspectionDoc, s: Table) => colonneParNom(s, ['places', 'place', 'capacite']) ?? colonneAvec(doc, s, [20, 12, 15]);
const colPrenomTp = (doc: InspectionDoc, a: Table) => colonneAvec(doc, a, ['Marie', 'Léa'])!;
const ressembleDate = (v: any) => ADHERENTS_TP.some((x) => v === dateGrist(x[3]) || egal(v, x[3].split('-').reverse().join('/')));
const colNaissanceTp = (doc: InspectionDoc, a: Table) => a.colonnes.find((c) => doc.lignes(a.id).filter((r) => ressembleDate(r[c.id])).length >= 2);
const colRegleTp = (a: Table) => a.colonnes.find((c) => c.typeBase === 'Bool') ?? colonneParNom(a, ['regle', 'reglee', 'paye', 'payee', 'paiement', 'regl']);

/** First name and sport of a registration row. */
function lire(doc: InspectionDoc) {
  const i = ins(doc)!, a = tAdh(doc)!, s = tSports(doc)!;
  const p = colPrenomTp(doc, a), n = colNomSport(doc, s);
  return doc.lignes(i.t.id).map((r) => ({
    r, prenom: String(doc.valeur(a.id, r[i.adh.id], p.id) ?? ''), sport: String(doc.valeur(s.id, r[i.sport.id], n.id) ?? ''),
  }));
}
const colDateIns = (doc: InspectionDoc) => ins(doc)?.t.colonnes.find((c) => /^Date/.test(c.typeBase));
/** The registrations column that shows the sport's tariff on every row. */
function colTarifIns(doc: InspectionDoc) {
  const i = ins(doc), s = tSports(doc);
  if (!i || !s) return undefined;
  const tarif = colTarifSport(doc, s);
  if (!tarif) return undefined;
  const rows = doc.lignes(i.t.id);
  if (!rows.length) return undefined;
  return i.t.colonnes.find((c) => c.id !== i.adh.id && c.id !== i.sport.id && rows.every((r) => r[i.sport.id] && egal(doc.affiche(i.t.id, r.id, c.id), doc.valeur(s.id, r[i.sport.id], tarif.id))));
}

// ---------- Solution actions (also used to simulate mistakes) ----------

const choix = (o: object) => JSON.stringify(o);
function actionsSports(doc: InspectionDoc): Action[] {
  const t = doc.tables().find((x) => /^Table\d+$/.test(x.id))?.id ?? 'Table1';
  return [
    ['RenameTable', t, 'Sports'],
    ['RenameColumn', 'Sports', 'A', 'Nom'], ['ModifyColumn', 'Sports', 'Nom', { isFormula: false, type: 'Text' }],
    ['RenameColumn', 'Sports', 'B', 'Tarif'], ['ModifyColumn', 'Sports', 'Tarif', { isFormula: false, type: 'Numeric' }],
    ['RenameColumn', 'Sports', 'C', 'Horaire'], ['ModifyColumn', 'Sports', 'Horaire', { isFormula: false, type: 'Text' }],
    ['AddColumn', 'Sports', 'Places', { isFormula: false, type: 'Int' }],
    ['BulkAddRecord', 'Sports', SPORTS_TP.map(() => null), { Nom: SPORTS_TP.map((x) => x[0]), Tarif: SPORTS_TP.map((x) => x[1]), Horaire: SPORTS_TP.map((x) => x[2]), Places: SPORTS_TP.map((x) => x[3]) }],
  ];
}
function actionsAdherents(): Action[] {
  return [
    ['AddTable', 'Adherents', [
      { id: 'Nom', type: 'Text', isFormula: false }, { id: 'Prenom', type: 'Text', isFormula: false }, { id: 'Email', type: 'Text', isFormula: false },
      { id: 'Naissance', type: 'Date', isFormula: false, widgetOptions: choix({ dateFormat: 'DD/MM/YYYY', isCustomDateFormat: true }) },
      { id: 'Regle', type: 'Bool', isFormula: false, widgetOptions: choix({ widget: 'CheckBox' }) },
    ]],
    ['BulkAddRecord', 'Adherents', ADHERENTS_TP.map(() => null), {
      Nom: ADHERENTS_TP.map((x) => x[0]), Prenom: ADHERENTS_TP.map((x) => x[1]), Email: ADHERENTS_TP.map((x) => x[2]),
      Naissance: ADHERENTS_TP.map((x) => dateGrist(x[3])), Regle: ADHERENTS_TP.map((x) => x[4]),
    }],
    ['ModifyColumn', 'Adherents', 'Prenom', { label: 'Prénom', untieColIdFromLabel: true }],
    ['ModifyColumn', 'Adherents', 'Email', { label: 'E-mail', untieColIdFromLabel: true }],
    ['ModifyColumn', 'Adherents', 'Naissance', { label: 'Date de naissance', untieColIdFromLabel: true }],
    ['ModifyColumn', 'Adherents', 'Regle', { label: 'Réglé', untieColIdFromLabel: true }],
  ];
}
const idPrenom = (doc: InspectionDoc, p: string) => { const a = tAdh(doc)!; return doc.lignes(a.id).find((r) => egal(r[colPrenomTp(doc, a).id], p))!.id; };
const idSport = (doc: InspectionDoc, s: string) => { const t = tSports(doc)!; return doc.lignes(t.id).find((r) => egal(r[colNomSport(doc, t).id], s))!.id; };

export default {
  id: 'tp2-relais-sportif',
  type: 'a-vous',
  depart: NOUVEAU_DOCUMENT,
  criteres: [
    {
      id: 'sports',
      lien: 'la-table-des-sports',
      verifier: ({ doc }) => {
        const s = tSports(doc);
        if (!s) return ko();
        if (!colonneAvec(doc, s, ['Mardi 18h', 'Jeudi 19h'])) return ko('horaire');
        const tarif = colTarifSport(doc, s);
        if (!tarif) return ko('tarif-absent');
        if (!numerique(tarif)) return ko('tarif-type', { colonne: nom(tarif), type: typeFr(tarif.type) });
        const places = colPlaces(doc, s);
        if (!places) return ko('places-absent');
        if (!numerique(places)) return ko('places-type', { colonne: nom(places), type: typeFr(places.type) });
        const n = colNomSport(doc, s);
        for (const [sp, t, , pl] of SPORTS_TP) {
          const r = doc.lignes(s.id).find((x) => egal(x[n.id], sp));
          if (!r || !egal(r[tarif.id], t) || !egal(r[places.id], pl)) return ko('valeurs', { sport: sp });
        }
        return ok();
      },
    },
    {
      id: 'adherents',
      lien: 'la-table-des-adherents',
      verifier: ({ doc }) => {
        const a = tAdh(doc);
        if (!a) return ko();
        if (!colonneAvec(doc, a, ['marie.martin@exemple.fr', 'paul.durand@exemple.fr'])) return ko('email');
        const d = colNaissanceTp(doc, a);
        if (!d) return ko('date-absente');
        if (d.typeBase !== 'Date') return ko('date-type', { colonne: nom(d), type: typeFr(d.type) });
        const p = colPrenomTp(doc, a);
        for (const x of ADHERENTS_TP) {
          const r = doc.lignes(a.id).find((l) => egal(l[p.id], x[1]));
          if (!r) return ko('manque', { prenom: x[1] });
          if (r[d.id] !== dateGrist(x[3])) return ko('date-valeur', { prenom: x[1] });
        }
        return ok();
      },
    },
    {
      id: 'regle',
      lien: 'la-table-des-adherents',
      verifier: ({ doc }) => {
        const a = tAdh(doc);
        const c = a && colRegleTp(a);
        if (!a || !c) return ko();
        if (c.typeBase !== 'Bool') return ko('type', { colonne: nom(c), type: typeFr(c.type) });
        const p = colPrenomTp(doc, a);
        const faux = ADHERENTS_TP.find((x) => (doc.lignes(a.id).find((l) => egal(l[p.id], x[1]))?.[c.id] === true) !== x[4]);
        return faux ? ko('valeurs', { prenom: faux[1] }) : ok();
      },
    },
    {
      id: 'liaison',
      lien: 'les-inscriptions',
      verifier: ({ doc }) => {
        const i = ins(doc);
        if (i) return colDateIns(doc) ? ok() : ko('date', { table: i.t.id });
        const a = tAdh(doc), s = tSports(doc);
        if (a && s && colonnesRefVers(doc, a.id, s.id).length) return ko('sport-dans-adherents');
        return autresTables(doc, a, s).some((t) => doc.lignes(t.id).length >= 3) ? ko('texte') : ko();
      },
    },
    {
      id: 'inscriptions-donnees',
      lien: 'les-inscriptions',
      verifier: ({ doc }) => {
        if (!ins(doc)) return ko('absente');
        const l = lire(doc), d = colDateIns(doc);
        for (const [p, s, date] of INSCRIPTIONS_TP) {
          const r = l.find((x) => egal(x.prenom, p) && egal(x.sport, s));
          if (!r) return ko('defaut', { exemple: `${p} au ${s.toLowerCase()}` });
          if (d && r.r[d.id] !== dateGrist(date)) return ko('date', { exemple: `${p} au ${s.toLowerCase()}`, date: date.split('-').reverse().join('/') });
        }
        return l.length === INSCRIPTIONS_TP.length ? ok() : ko('en-trop', { n: l.length, total: INSCRIPTIONS_TP.length });
      },
    },
    {
      id: 'tarif-rapporte',
      lien: 'les-inscriptions',
      verifier: ({ doc }) => {
        const c = colTarifIns(doc);
        if (!c) return ko();
        return c.estFormule ? ok() : ko('tape', { colonne: nom(c) });
      },
    },
    {
      id: 'tarif-suit',
      lien: 'les-inscriptions',
      mutation: ({ doc }) => {
        const s = tSports(doc)!;
        return [modifierOu(doc, s.id, colNomSport(doc, s).id, 'Judo', { [colTarifSport(doc, s)!.id]: NOUVEAU_TARIF_JUDO })];
      },
      verifier: ({ doc }) => {
        const c = colTarifIns(doc), i = ins(doc);
        if (!c || !i) return ko('absente');
        const judo = lire(doc).filter((x) => egal(x.sport, 'Judo'));
        const n = judo.filter((x) => egal(doc.affiche(i.t.id, x.r.id, c.id), NOUVEAU_TARIF_JUDO)).length;
        return n === judo.length && n > 0 ? ok() : ko('defaut', { colonne: nom(c), n, total: judo.length });
      },
    },
  ],
  erreurs: [
    {
      id: 'sport-dans-adherents',
      detecter: ({ doc }) => {
        const a = tAdh(doc), s = tSports(doc);
        if (!a || !s || ins(doc)) return false;
        return colonnesRefVers(doc, a.id, s.id).length > 0 || !!colonneAvec(doc, a, ['Judo']);
      },
      simuler: (doc) => [...actionsSports(doc), ...actionsAdherents(), ['AddColumn', 'Adherents', 'Sport', { isFormula: false, type: 'Ref:Sports' }]],
      depuisDepart: true,
    },
    {
      id: 'tarif-texte',
      detecter: ({ doc }) => { const s = tSports(doc); const t = s && colTarifSport(doc, s); return !!t && t.typeBase === 'Text'; },
      simuler: (doc) => { const s = tSports(doc)!; return [['ModifyColumn', s.id, colTarifSport(doc, s)!.id, { type: 'Text' }]]; },
    },
    {
      id: 'date-texte',
      detecter: ({ doc }) => { const a = tAdh(doc); const d = a && colNaissanceTp(doc, a); return !!d && d.typeBase === 'Text'; },
      simuler: (doc) => {
        const a = tAdh(doc)!, d = colNaissanceTp(doc, a)!;
        const rows = doc.lignes(a.id);
        return [['ModifyColumn', a.id, d.id, { type: 'Text' }], ['BulkUpdateRecord', a.id, rows.map((r) => r.id), { [d.id]: ADHERENTS_TP.map((x) => x[3].split('-').reverse().join('/')) }]];
      },
    },
    {
      id: 'tarif-tape',
      detecter: ({ doc }) => { const c = colTarifIns(doc); return !!c && !c.estFormule; },
      simuler: (doc) => [['ModifyColumn', ins(doc)!.t.id, colTarifIns(doc)!.id, { isFormula: false }]],
    },
  ],
  solution: [
    { id: 'sports', cible: 'titre-vue', actions: actionsSports, fait: (doc) => !!tSports(doc) },
    { id: 'adherents', cible: 'bouton-nouveau', actions: () => actionsAdherents(), fait: (doc) => !!tAdh(doc) },
    {
      id: 'inscriptions',
      cible: 'bouton-nouveau',
      actions: () => [
        ['AddTable', 'Inscriptions', [
          { id: 'Adherent', type: 'Ref:Adherents', isFormula: false },
          { id: 'Sport', type: 'Ref:Sports', isFormula: false },
          { id: 'Date_inscription', type: 'Date', isFormula: false, widgetOptions: choix({ dateFormat: 'DD/MM/YYYY', isCustomDateFormat: true }) },
        ]],
        ['ModifyColumn', 'Inscriptions', 'Adherent', { label: 'Adhérent', untieColIdFromLabel: true }],
        ['ModifyColumn', 'Inscriptions', 'Date_inscription', { label: "Date d'inscription", untieColIdFromLabel: true }],
      ],
      fait: (doc) => !!ins(doc),
    },
    {
      id: 'affichage',
      actions: (doc) => [...afficherDansRef(doc, 'Inscriptions', 'Adherent', 'Prenom'), ...afficherDansRef(doc, 'Inscriptions', 'Sport', 'Nom')],
      fait: (doc) => !!ins(doc)?.adh.colonneAffichee,
    },
    {
      id: 'saisir-inscriptions',
      actions: (doc) => [['BulkAddRecord', ins(doc)!.t.id, INSCRIPTIONS_TP.map(() => null), {
        [ins(doc)!.adh.id]: INSCRIPTIONS_TP.map((x) => idPrenom(doc, x[0])),
        [ins(doc)!.sport.id]: INSCRIPTIONS_TP.map((x) => idSport(doc, x[1])),
        [colDateIns(doc)!.id]: INSCRIPTIONS_TP.map((x) => dateGrist(x[2])),
      }]],
      fait: (doc) => !!ins(doc) && lire(doc).length >= INSCRIPTIONS_TP.length,
    },
    {
      id: 'tarif',
      cible: 'ajout-colonne',
      actions: (doc) => ajouterFormule(ins(doc)!.t.id, 'Tarif', `$${ins(doc)!.sport.id}.${colTarifSport(doc, tSports(doc)!)!.id}`),
      fait: (doc) => !!colTarifIns(doc)?.estFormule,
    },
  ],
} satisfies ExerciceCode;

