import type { ExerciceCode } from '@fg/exercices/types';
import type { InspectionDoc } from '@fg/grist/inspection';
import { ok, ko, egal, typeFr, colonnesRefVers } from '@fg/exercices/tolerant';
import { adherents, sports, colRefSport, membres, SPORT_DE } from '@etats/relais-sportif';
import { DEPART_DEUXIEME_SPORT, SPORT_2, colSport2, membre, idOu, afficherDansRef, montrerColonnes } from '@etats/partie-1-2';

const nom = (c: { id: string; label: string }) => c.label || c.id;

/** A column of the members, other than the references, that holds a second sport typed as text or chosen. */
function colTexteSport2(doc: InspectionDoc) {
  const a = adherents(doc);
  if (!a) return undefined;
  const marie = membre(doc, 'Marie');
  return a.colonnes.find((c) => !c.estFormule && !c.typeBase.startsWith('Ref') && marie && egal(doc.affiche(a.id, marie.id, c.id), 'Yoga'));
}

/** Members whose main sport is no longer their sport. */
const premiersChanges = (doc: InspectionDoc) => {
  const a = adherents(doc)!, c = colRefSport(doc)!;
  return membres(doc).filter(({ r, prenom }) => prenom in SPORT_DE && !egal(doc.affiche(a.id, r.id, c.id), SPORT_DE[prenom]));
};

export default {
  id: 'deuxieme-sport',
  type: 'a-vous',
  depart: DEPART_DEUXIEME_SPORT,
  criteres: [
    {
      id: 'colonne-ref',
      lien: 'une-colonne-sport-2',
      verifier: ({ doc }) => {
        if (colSport2(doc)) return ok();
        const a = adherents(doc), s = sports(doc);
        const liste = a && s ? colonnesRefVers(doc, a.id, s.id, true)[0] : undefined;
        if (liste) return ko('liste', { colonne: nom(liste) });
        const t = colTexteSport2(doc);
        return t ? ko('texte', { colonne: nom(t), type: typeFr(t.type) }) : ko();
      },
    },
    {
      id: 'sports-2',
      lien: 'une-colonne-sport-2',
      verifier: ({ doc }) => {
        const c = colSport2(doc), a = adherents(doc);
        if (!c || !a) return ko('absente');
        for (const [prenom, sport] of Object.entries(SPORT_2)) {
          const r = membre(doc, prenom);
          const v = r ? doc.affiche(a.id, r.id, c.id) : undefined;
          if (!egal(v, sport)) return ko('defaut', { prenom, sport, trouve: v ? String(v) : 'rien' });
        }
        return ok();
      },
    },
    {
      id: 'premier-sport',
      lien: 'une-colonne-sport-2',
      verifier: ({ doc }) => {
        if (!colRefSport(doc)) return ko('defaut', { prenom: '?', sport: '?' });
        const p = premiersChanges(doc);
        return p.length ? ko('defaut', { prenom: p[0].prenom, sport: SPORT_DE[p[0].prenom] }) : ok();
      },
    },
  ],
  erreurs: [
    {
      id: 'sport2-texte',
      detecter: ({ doc }) => !colSport2(doc) && !!colTexteSport2(doc),
      simuler: (doc) => {
        const a = adherents(doc)!;
        return [['AddColumn', a.id, 'Sport_2', { isFormula: false, type: 'Text' }],
          ...Object.entries(SPORT_2).map(([p, s]) => ['UpdateRecord', a.id, membre(doc, p)!.id, { Sport_2: s }])];
      },
      depuisDepart: true,
    },
    {
      id: 'premier-ecrase',
      detecter: ({ doc }) => !!colRefSport(doc) && premiersChanges(doc).some((m) => m.prenom in SPORT_2),
      simuler: (doc) => {
        const a = adherents(doc)!, s = sports(doc)!, c = colRefSport(doc)!;
        return [['UpdateRecord', a.id, membre(doc, 'Marie')!.id, { [c.id]: idOu(doc, s.id, s.colonnes[0].id, 'Yoga') }]];
      },
    },
    {
      id: 'sport2-inverse',
      detecter: ({ doc }) => {
        const c = colSport2(doc), a = adherents(doc), r = membre(doc, 'Marie');
        return !!c && !!a && !!r && egal(doc.affiche(a.id, r.id, c.id), SPORT_DE.Marie);
      },
      simuler: (doc) => {
        const a = adherents(doc)!, s = sports(doc)!, c = colSport2(doc)!;
        return [['UpdateRecord', a.id, membre(doc, 'Marie')!.id, { [c.id]: idOu(doc, s.id, s.colonnes[0].id, 'Judo') }]];
      },
    },
  ],
  solution: [
    { id: 'ajouter-colonne', cible: 'ajout-colonne' },
    {
      id: 'type-ref',
      cible: 'type-colonne',
      actions: (doc) => [
        ['AddColumn', adherents(doc)!.id, 'Sport_2', { isFormula: false, type: `Ref:${sports(doc)!.id}` }],
        ['ModifyColumn', adherents(doc)!.id, 'Sport_2', { label: 'Sport 2' }],
      ],
      fait: (doc) => !!colSport2(doc),
    },
    {
      id: 'affichage',
      actions: (doc) => [...afficherDansRef(doc, adherents(doc)!.id, colSport2(doc)!.id, sports(doc)!.colonnes[0].id), ...montrerColonnes(doc, adherents(doc)!.id)],
      fait: (doc) => !!colSport2(doc)?.colonneAffichee,
    },
    {
      id: 'saisir',
      cible: 'colonne:Sport 2',
      actions: (doc) => {
        const a = adherents(doc)!, s = sports(doc)!, c = colSport2(doc)!;
        return Object.entries(SPORT_2).map(([p, sp]) => ['UpdateRecord', a.id, membre(doc, p)!.id, { [c.id]: idOu(doc, s.id, s.colonnes[0].id, sp) }]);
      },
      fait: (doc) => { const c = colSport2(doc), a = adherents(doc); return !!c && !!a && Object.entries(SPORT_2).every(([p, sp]) => egal(doc.affiche(a.id, membre(doc, p)!.id, c.id), sp)); },
    },
  ],
} satisfies ExerciceCode;
