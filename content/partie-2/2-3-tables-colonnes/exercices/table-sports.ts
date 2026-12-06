import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc, Table } from '@fg/grist/inspection';
import { ok, ko, egal } from '@fg/exercices/tolerant';
import { NOUVEAU_DOCUMENT, tableSports, colonnesSports, nomParDefaut, NOMS_SPORTS, type ColSport } from '@etats/partie-1-2';

/** The two sports to type, column by column. */
const LIGNES: Record<string, Record<ColSport, string | number>> = {
  Judo: { nom: 'Judo', tarif: 120, horaire: 'Mardi 18h', places: 20 },
  Tennis: { nom: 'Tennis', tarif: 150, horaire: 'Mercredi 17h', places: 12 },
};

/** The table being built: the one holding Judo and Tennis, else the only table of the document. */
const table = (doc: InspectionDoc): Table | undefined => tableSports(doc) ?? (doc.tables().length === 1 ? doc.tables()[0] : undefined);
const estTableParDefaut = (t: Table) => /^Table\d*$/i.test(t.id);
const ligneVide = (doc: InspectionDoc, t: Table) => doc.lignes(t.id).some((r) => t.colonnes.every((c) => !r[c.id]));
const nomCol = (c: { id: string; label: string }) => c.label || c.id;

/** For a sport's row, the first value that is not in the column of its name. */
function valeurDecalee(doc: InspectionDoc, t: Table) {
  const cols = colonnesSports(t);
  for (const [sport, attendu] of Object.entries(LIGNES)) {
    const r = doc.lignes(t.id).find((x) => t.colonnes.some((c) => egal(x[c.id], sport)));
    if (!r) continue;
    for (const k of ['tarif', 'horaire', 'places'] as ColSport[]) {
      const c = cols[k];
      if (c && !egal(r[c.id], attendu[k])) return { sport, colonne: nomCol(c), attendu: String(attendu[k]), trouve: r[c.id] == null || r[c.id] === '' ? 'rien' : String(r[c.id]) };
    }
  }
  return undefined;
}

export default {
  id: 'table-sports',
  type: 'pas-a-pas',
  depart: NOUVEAU_DOCUMENT,
  criteres: [
    {
      id: 'table-renommee',
      lien: 'renommer-une-table',
      verifier: ({ doc }) => {
        const t = table(doc);
        if (!t) return ko('absente');
        return estTableParDefaut(t) ? ko('defaut', { table: t.id }) : ok();
      },
    },
    {
      id: 'colonnes',
      lien: 'ajouter-et-renommer-des-colonnes',
      verifier: ({ doc }) => {
        const t = table(doc);
        if (!t) return ko('absente');
        const defaut = t.colonnes.find(nomParDefaut);
        const cols = colonnesSports(t);
        const manque = (Object.keys(NOMS_SPORTS) as ColSport[]).find((k) => !cols[k]);
        if (manque) return ko('manque', { nom: NOMS_SPORTS[manque].libelle, defaut: defaut ? ` (la colonne ${defaut.id} porte encore son nom par défaut)` : '' });
        return defaut ? ko('par-defaut', { colonne: defaut.id }) : ok();
      },
    },
    {
      id: 'donnees',
      lien: 'ajouter-et-renommer-des-colonnes',
      verifier: ({ doc }) => {
        const t = table(doc);
        if (!t) return ko('absente');
        const cols = colonnesSports(t);
        if (!cols.nom) return ko('absente');
        const rows = doc.lignes(t.id);
        for (const sport of Object.keys(LIGNES)) if (!rows.some((r) => egal(r[cols.nom!.id], sport))) return ko('sport', { sport });
        const d = valeurDecalee(doc, t);
        return d ? ko('valeur', d) : ok();
      },
    },
    {
      id: 'deux-lignes',
      lien: 'ajouter-et-renommer-des-colonnes',
      verifier: ({ doc }) => {
        const t = table(doc);
        if (!t) return ko('defaut', { n: 0 });
        const n = doc.lignes(t.id).length;
        return n === 2 ? ok() : ko('defaut', { n });
      },
    },
  ],
  erreurs: [
    {
      id: 'table-pas-renommee',
      detecter: ({ doc }) => { const t = tableSports(doc); return !!t && estTableParDefaut(t); },
      simuler: (doc) => [['RenameTable', tableSports(doc)!.id, 'Table1']],
    },
    {
      id: 'valeurs-decalees',
      detecter: ({ doc }) => { const t = tableSports(doc); return !!t && !!valeurDecalee(doc, t) && !ligneVide(doc, t); },
      simuler: (doc) => {
        const t = tableSports(doc)!, cols = colonnesSports(t);
        const judo = doc.lignes(t.id).find((r) => egal(r[cols.nom!.id], 'Judo'))!;
        return [['UpdateRecord', t.id, judo.id, { [cols.tarif!.id]: 'Mardi 18h', [cols.horaire!.id]: 120 }]];
      },
    },
    {
      id: 'ligne-vide',
      detecter: ({ doc }) => { const t = tableSports(doc); return !!t && ligneVide(doc, t); },
      simuler: (doc) => [['AddRecord', tableSports(doc)!.id, null, {}]],
    },
    {
      id: 'colonne-par-defaut',
      detecter: ({ doc }) => { const t = tableSports(doc); return !!t && t.colonnes.some(nomParDefaut); },
      simuler: (doc) => [['AddColumn', tableSports(doc)!.id, 'D', {}]],
    },
  ],
  solution: [
    {
      id: 'renommer-table',
      cible: 'titre-vue',
      actions: (doc) => [['RenameTable', table(doc)!.id, 'Sports']],
      fait: (doc) => { const t = table(doc); return !!t && !estTableParDefaut(t); },
    },
    {
      id: 'renommer-colonnes',
      cible: 'colonne:A',
      actions: (doc) => {
        const t = table(doc)!.id;
        return [
          ['RenameColumn', t, 'A', 'Nom'], ['ModifyColumn', t, 'Nom', { isFormula: false, type: 'Text' }],
          ['RenameColumn', t, 'B', 'Tarif'], ['ModifyColumn', t, 'Tarif', { isFormula: false, type: 'Numeric' }],
          ['RenameColumn', t, 'C', 'Horaire'], ['ModifyColumn', t, 'Horaire', { isFormula: false, type: 'Text' }],
        ];
      },
      fait: (doc) => { const t = table(doc); return !!t && !t.colonnes.some(nomParDefaut); },
    },
    {
      id: 'ajouter-places',
      cible: 'ajout-colonne',
      actions: (doc) => [['AddColumn', table(doc)!.id, 'Places', { isFormula: false, type: 'Int' }]],
      fait: (doc) => !!colonnesSports(table(doc)).places,
    },
    {
      id: 'saisir',
      cible: 'cellule:Nom@0',
      actions: (doc) => {
        const t = table(doc)!.id;
        const l = Object.values(LIGNES);
        return [['BulkAddRecord', t, l.map(() => null), { Nom: l.map((x) => x.nom), Tarif: l.map((x) => x.tarif), Horaire: l.map((x) => x.horaire), Places: l.map((x) => x.places) }]];
      },
      fait: (doc) => !!tableSports(doc),
    },
  ],
} satisfies ExerciceCode;
