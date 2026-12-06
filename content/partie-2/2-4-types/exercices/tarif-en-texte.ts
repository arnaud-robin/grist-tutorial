import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko, egal, typeFr } from '@fg/exercices/tolerant';
import { SPORTS, sports } from '@etats/relais-sportif';
import { TARIF_TEXTE, colTarif } from '@etats/partie-1-2';

const TARIF: Record<string, number> = Object.fromEntries(SPORTS.map((s) => [s[0], s[1]]));
const nom = (c: { id: string; label: string }) => c.label || c.id;

/** The sports rows with their name and tariff value. */
function tarifs(doc: InspectionDoc) {
  const s = sports(doc)!, c = colTarif(doc)!, n = s.colonnes[0].id;
  return doc.lignes(s.id).map((r) => ({ r, sport: String(r[n]), v: r[c.id] }));
}
const numerique = (doc: InspectionDoc) => ['Numeric', 'Int'].includes(colTarif(doc)?.typeBase ?? '');

export default {
  id: 'tarif-en-texte',
  type: 'debogage',
  depart: TARIF_TEXTE,
  criteres: [
    {
      id: 'tarif-numerique',
      lien: 'numerique-et-entier',
      verifier: ({ doc }) => {
        const c = colTarif(doc);
        if (!c) return ko('absente');
        return numerique(doc) ? ok() : ko('defaut', { colonne: nom(c), type: typeFr(c.type) });
      },
    },
    {
      id: 'tarif-valeurs',
      lien: 'convertir-une-colonne',
      verifier: ({ doc }) => {
        if (!colTarif(doc) || !numerique(doc)) return ko('pas-numerique');
        const t = tarifs(doc);
        const texte = t.find((x) => typeof x.v === 'string');
        if (texte) return ko('texte', { sport: texte.sport, valeur: texte.v });
        const faux = t.find((x) => x.sport in TARIF && !egal(x.v, TARIF[x.sport]));
        return faux ? ko('faux', { sport: faux.sport, valeur: String(faux.v), attendu: TARIF[faux.sport] }) : ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'encore-texte',
      detecter: ({ doc }) => colTarif(doc)?.typeBase === 'Text',
      simuler: () => [],
      depuisDepart: true,
    },
    {
      id: 'cellules-rouges',
      detecter: ({ doc }) => numerique(doc) && tarifs(doc).some((x) => typeof x.v === 'string'),
      simuler: (doc) => [['UpdateRecord', sports(doc)!.id, tarifs(doc)[0].r.id, { [colTarif(doc)!.id]: '120 €' }]],
    },
    {
      id: 'virgule',
      detecter: ({ doc }) => numerique(doc) && tarifs(doc).some((x) => x.sport in TARIF && egal(x.v, TARIF[x.sport] * 100)),
      simuler: (doc) => {
        const tennis = tarifs(doc).find((x) => x.sport === 'Tennis')!;
        return [['UpdateRecord', sports(doc)!.id, tennis.r.id, { [colTarif(doc)!.id]: 15000 }]];
      },
    },
  ],
  solution: [
    { id: 'choisir-tarif', cible: 'colonne:Tarif' },
    {
      id: 'convertir',
      cible: 'type-colonne',
      actions: (doc) => [['ModifyColumn', sports(doc)!.id, colTarif(doc)!.id, { type: 'Numeric' }]],
      fait: (doc) => numerique(doc),
    },
    {
      id: 'corriger',
      actions: (doc) => {
        const t = tarifs(doc);
        return [['BulkUpdateRecord', sports(doc)!.id, t.map((x) => x.r.id), { [colTarif(doc)!.id]: t.map((x) => TARIF[x.sport]) }]];
      },
      fait: (doc) => numerique(doc) && tarifs(doc).every((x) => egal(x.v, TARIF[x.sport]) && typeof x.v === 'number'),
    },
  ],
} satisfies ExerciceCode;
