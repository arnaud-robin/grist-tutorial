// The final exam (PRD §4 part 6, §9): the town hall's requests. Steps are
// checked loosely (any reasonable structure), then scenarios play the life
// of the town hall on a copy of the document.
import type { ExerciceCode, Contexte } from '@fg/exercices/types';
import type { InspectionDoc, Vue } from '@fg/grist/inspection';
import type { ConfigAcces } from '@fg/exercices/acces';
import { lignesLisibles } from '@fg/exercices/acces';
import { ok, ko, norm, aujourdhui, egal } from '@fg/exercices/tolerant';
import { convertirEnRef, formulesEnDur } from '@fg/exercices/actions';
import { Manque } from '@fg/exercices/scenarios';
import {
  MAIRIE_DEPART, SERVICES, AGENTS, SECRETAIRE, demandes, services, colObjet, colService, serviceDe, colUrgence, valeurUrgente,
  colStatut, valeurTraitee, commentaires, vuesDe, vuesPrioritaires, vuesParService,
} from '@etats/mairie';

const UTILISATEURS = [
  ...AGENTS.map((a) => ({ email: a.email, nom: `${a.nom} (${a.service})`, acces: 'editors' as const })),
  { email: SECRETAIRE.email, nom: SECRETAIRE.nom, acces: 'owners' as const },
];

// ---------- Automatic values of a new request ----------

/** Adds a request the way a user would, with only a subject and a service. */
function nouvelleDemande(doc: InspectionDoc, objet: string, urgente: boolean): any[] {
  const d = demandes(doc), o = colObjet(doc), s = colService(doc), sv = services(doc);
  if (!d || !o) throw new Manque('structure');
  const champs: Record<string, any> = { [o.id]: objet };
  if (s && sv) champs[s.id] = doc.lignes(sv.id).find((r) => sv.colonnes.some((c) => norm(r[c.id]) === norm('Voirie')))?.id ?? 0;
  const u = colUrgence(doc);
  if (urgente) { if (!u) throw new Manque('urgence'); champs[u.id] = valeurUrgente(u); }
  return ['AddRecord', d.id, null, champs];
}

const estAujourdhui = (v: any) => typeof v === 'number' && (Math.abs(v - aujourdhui()) < 86400 * 1.01);

/** What is missing on a new row: its number, its reception date, its "Nouveau" status. */
function valeursAuto(doc: InspectionDoc, id: number): { ok: true } | { ok: false; cle: string; vars?: Record<string, any> } {
  const d = demandes(doc)!;
  const lignes = doc.lignes(d.id);
  const ligne = lignes.find((r) => r.id === id);
  if (!ligne) return { ok: false, cle: 'structure' };
  const autres = lignes.filter((r) => r.id !== id);
  const st = colStatut(doc), s = colService(doc), o = colObjet(doc), u = colUrgence(doc);
  const ignorees = new Set([st?.id, s?.id, o?.id, u?.id]);
  const vide = (v: any) => v === null || v === undefined || v === '' || v === 0 || (Array.isArray(v) && v[0] === 'E');
  // A number: a column filled on the new row, different from every other row.
  const numero = d.colonnes.find((c) => !ignorees.has(c.id) && !/^Date/.test(c.typeBase) && c.typeBase !== 'Bool'
    && !vide(ligne[c.id]) && autres.every((r) => !vide(r[c.id]) && !egal(r[c.id], ligne[c.id])));
  if (!numero) return { ok: false, cle: 'numero' };
  const dates = d.colonnes.filter((c) => /^Date/.test(c.typeBase));
  const date = dates.find((c) => estAujourdhui(ligne[c.id]));
  if (!date) return { ok: false, cle: 'date' };
  if (date.estFormule) return { ok: false, cle: 'date-formule', vars: { colonne: date.label || date.id } };
  if (!st) return { ok: false, cle: 'pas-statut' };
  if (norm(ligne[st.id]) !== 'nouveau') return { ok: false, cle: 'statut', vars: { valeur: String(ligne[st.id] ?? '') || 'vide' } };
  if (st.estFormule) return { ok: false, cle: 'statut-formule' };
  return { ok: true };
}

// ---------- Widgets ----------

const visibleDans = (doc: InspectionDoc, v: Vue, id: number, selection?: number) => doc.lignesVisibles(v, selection).some((r) => r.id === id);

/** A page shows the requests of one service: a filtered widget, or one following a list of services. */
function surLaPageDuService(doc: InspectionDoc, id: number): boolean {
  const { filtrees, liees } = vuesParService(doc);
  const s = colService(doc)!;
  const d = demandes(doc)!;
  const sid = doc.valeur(d.id, id, s.id);
  // Filtered: shows this request and no request of another service.
  if (filtrees.some((v) => visibleDans(doc, v, id) && doc.lignesVisibles(v).every((r) => r[s.id] === sid))) return true;
  return liees.some((v) => visibleDans(doc, v, id, sid));
}

function vueCommentaires(doc: InspectionDoc): Vue | undefined {
  const d = demandes(doc), c = commentaires(doc);
  if (!d || !c) return undefined;
  return vuesDe(doc, c).find((v) => v.liaison && doc.vue(v.liaison.source)?.table === d.id && v.liaison.colonneCible);
}

// ---------- Access rules ----------

function verifierAcces(ctx: Contexte) {
  const { doc, acces } = ctx;
  const d = demandes(doc);
  if (!d || !colService(doc)) return ko('structure');
  if (!acces.ressources.some((r) => norm(r.table) === norm(d.id) && r.regles.some((g) => /rec/.test(g.condition)))) return ko('aucune-regle');
  for (const a of AGENTS) {
    const u = UTILISATEURS.find((x) => x.email === a.email)!;
    let lues: number[];
    try { lues = lignesLisibles(doc, acces, u, d.id).map((r) => r.id); }
    catch (e: any) { return ko('formule', { erreur: e.message }); }
    const autre = lues.find((id) => norm(serviceDe(doc, id)) !== norm(a.service));
    if (autre) return ko('voit-autre', { agent: a.nom, service: a.service, autre: serviceDe(doc, autre) || 'sans service' });
    const siennes = doc.lignes(d.id).filter((r) => norm(serviceDe(doc, r.id)) === norm(a.service)).map((r) => r.id);
    if (siennes.some((id) => !lues.includes(id))) return ko('ne-voit-pas', { agent: a.nom, service: a.service });
  }
  return ok();
}

// ---------- The solution (used by the tests and to check the exam can be passed) ----------

const choix = (l: string[]) => JSON.stringify({ choices: l });
const vueNeuve = (doc: InspectionDoc, table: string) => vuesDe(doc, doc.table(table)).sort((a, b) => b.ref - a.ref)[0];
const ref = (doc: InspectionDoc, t: string, c: string) => doc.colonne(t, c)!.ref;
const nommerPage = (v: Vue, nom: string) => ['UpdateRecord', '_grist_Views', v.page, { name: nom }];

const ACCES_SOLUTION: ConfigAcces = {
  attributs: [{ nom: 'Agent', table: 'Agents', colonne: 'Email' }],
  ressources: [{
    table: 'Demandes', colonnes: '*', regles: [
      { condition: 'user.Access == OWNER', permissions: { R: 'autoriser', U: 'autoriser', C: 'autoriser', D: 'autoriser' } },
      { condition: 'rec.Service != user.Agent.Service', permissions: { R: 'refuser', U: 'refuser', D: 'refuser' } },
    ],
  }],
};

export default {
  id: 'examen-mairie',
  type: 'examen',
  depart: MAIRIE_DEPART,
  acces: { utilisateurs: UTILISATEURS },
  criteres: [
    {
      id: 'structure',
      verifier: ({ doc }) => {
        const d = demandes(doc);
        if (!d) return ko('pas-demandes');
        const sv = services(doc);
        if (!sv) return ko('pas-services');
        const s = colService(doc);
        if (!s) return ko('pas-ref', { table: d.id, services: sv.id });
        const perdues = doc.lignes(d.id).filter((r) => !r[s.id]).length;
        return perdues > 1 ? ko('non-relies', { n: perdues }) : ok();
      },
    },
    {
      id: 'valeurs-auto',
      mutation: ({ doc }) => [[nouvelleDemande(doc, 'Test du correcteur', false)]],
      verifier: ({ doc }) => {
        const d = demandes(doc);
        if (!d) return ko('structure');
        const id = Math.max(...doc.lignes(d.id).map((r) => r.id));
        const r = valeursAuto(doc, id);
        return r.ok ? ok() : ko(r.cle, r.vars);
      },
    },
    {
      id: 'vues',
      verifier: ({ doc }) => {
        const d = demandes(doc);
        if (!d) return ko('structure');
        if (!vuesPrioritaires(doc).length) return ko('prioritaires');
        if (!vuesDe(doc, d).some((v) => v.type === 'fiche' || v.type === 'fiches')) return ko('fiche');
        const { filtrees, liees } = vuesParService(doc);
        if (!liees.length && new Set(filtrees.map((v) => JSON.stringify(v.filtres))).size < SERVICES.length) return ko('services');
        return ok();
      },
    },
    {
      id: 'commentaires',
      verifier: ({ doc }) => {
        const c = commentaires(doc);
        if (!c) return ko('pas-table');
        if (!vuesDe(doc, c).length) return ko('pas-vue', { table: c.id });
        return vueCommentaires(doc) ? ok() : ko('pas-liee', { table: c.id });
      },
    },
    {
      id: 'formulaire',
      verifier: ({ doc }) => {
        const d = demandes(doc);
        const f = doc.formulaires().find((x) => x.vue.table === d?.id);
        if (!f) return ko('pas-formulaire');
        const manque = [colObjet(doc), colService(doc)].filter((c) => c && !f.champs.some((x) => x.colonne === c.id)).map((c) => c!.label || c!.id);
        return manque.length ? ko('champs', { manque: manque.join(', ') }) : ok();
      },
    },
    { id: 'acces', verifier: (ctx) => {
      if (!ctx.acces.attributs.length) return ko('pas-attribut');
      return verifierAcces(ctx).ok ? ok() : ko('pas-regle');
    } },
  ],
  erreurs: [
    {
      id: 'service-texte',
      detecter: ({ doc }) => {
        const d = demandes(doc);
        return !!d && !!services(doc) && !colService(doc) && d.colonnes.some((c) => /service/.test(norm(c.label || c.id)) && !c.typeBase.startsWith('Ref'));
      },
      simuler: (doc) => [['ModifyColumn', demandes(doc)!.id, colService(doc)!.id, { type: 'Text' }]],
    },
    {
      id: 'statut-formule',
      detecter: ({ doc }) => !!colStatut(doc)?.estFormule,
      simuler: (doc) => [['ModifyColumn', demandes(doc)!.id, colStatut(doc)!.id, { isFormula: true, formula: '"Nouveau"' }]],
    },
    {
      id: 'date-formule',
      detecter: ({ doc }) => !!demandes(doc)?.colonnes.some((c) => /^Date/.test(c.typeBase) && c.estFormule && /TODAY|NOW/i.test(c.formule)),
      simuler: (doc) => [['ModifyColumn', demandes(doc)!.id, 'Recue_le', { isFormula: true, formula: 'TODAY()' }]],
    },
  ],
  scenarios: [
    {
      id: 'arrivee',
      obligatoire: true,
      // A user submits the form: from outside, like grist-static's form would.
      horsHistorique: true,
      jouer: ({ doc }) => [[nouvelleDemande(doc, "Fuite d'eau devant l'école", true)]],
      verifier: ({ doc }, m) => {
        const d = demandes(doc)!;
        const res = m['arrivee:res'];
        const id = (Array.isArray(res) ? res[0] : res?.retValues?.[0]) ?? Math.max(...doc.lignes(d.id).map((r) => r.id));
        m.id = id;
        const r = valeursAuto(doc, id);
        return r.ok ? ok() : ko(r.cle, r.vars);
      },
    },
    {
      id: 'repartie',
      obligatoire: true,
      jouer: () => [],
      verifier: ({ doc }, m) => {
        if (!vuesPrioritaires(doc).some((v) => visibleDans(doc, v, m.id))) return ko('pas-prioritaire');
        return surLaPageDuService(doc, m.id) ? ok() : ko('pas-service');
      },
    },
    {
      id: 'traitee',
      obligatoire: true,
      jouer: ({ doc }, m) => {
        const st = colStatut(doc);
        if (!st) throw new Manque('pas-statut');
        if (st.typeBase === 'Choice' && !st.choix.some((x) => x === valeurTraitee(st))) throw new Manque('pas-traitee');
        return [[['UpdateRecord', demandes(doc)!.id, m.id, { [st.id]: valeurTraitee(st) }]]];
      },
      verifier: ({ doc }, m) => {
        const encore = vuesPrioritaires(doc).find((v) => visibleDans(doc, v, m.id));
        return encore ? ko('reste', { vue: encore.titre || encore.pageNom }) : ok();
      },
    },
    {
      id: 'commentaire',
      obligatoire: true,
      jouer: ({ doc }, m) => {
        const c = commentaires(doc), d = demandes(doc)!;
        if (!c) throw new Manque('pas-table');
        const lien = c.colonnes.find((x) => x.typeBase === 'Ref' && norm(x.cible) === norm(d.id))!;
        const texte = c.colonnes.find((x) => x.typeBase === 'Text' && !x.estFormule);
        return [[['AddRecord', c.id, null, { [lien.id]: m.id, ...(texte ? { [texte.id]: 'Le service technique passe demain matin.' } : {}) }]]];
      },
      verifier: ({ doc }, m) => {
        const v = vueCommentaires(doc);
        if (!v) return ko('pas-liee');
        const res = m['commentaire:res'];
        const c = commentaires(doc)!;
        const id = (Array.isArray(res) ? res[0] : res?.retValues?.[0]) ?? Math.max(...doc.lignes(c.id).map((r) => r.id));
        const d = demandes(doc)!;
        const autre = doc.lignes(d.id).find((r) => r.id !== m.id)!.id;
        if (!visibleDans(doc, v, id, m.id)) return ko('absent');
        return visibleDans(doc, v, id, autre) ? ko('partout') : ok();
      },
    },
    { id: 'cloisonnement', obligatoire: false, jouer: () => [], verifier: (ctx) => verifierAcces(ctx) },
  ],
  solution: [
    { id: 'table-services', actions: [
      ['AddTable', 'Services', [{ id: 'Nom', type: 'Text', isFormula: false }]],
      ['BulkAddRecord', 'Services', [null, null, null], { Nom: [...SERVICES] }],
    ] },
    { id: 'relier-services', actions: (doc) => convertirEnRef(doc, 'Demandes', 'Service', 'Services', 'Nom') },
    { id: 'urgence', actions: (doc) => {
      const rows = doc.lignes('Demandes');
      return [
        ['ModifyColumn', 'Demandes', 'Urgent', { type: 'Bool' }],
        ['BulkUpdateRecord', 'Demandes', rows.map((r) => r.id), { Urgent: rows.map((r) => r.Urgent === true || norm(r.Urgent) === 'oui') }],
      ];
    } },
    { id: 'statut', actions: (doc) => {
      const ids = doc.lignes('Demandes').map((r) => r.id);
      return [
        ['AddColumn', 'Demandes', 'Statut', { type: 'Choice', isFormula: false, formula: '"Nouveau"', widgetOptions: choix(['Nouveau', 'En cours', 'Traitée']) }],
        ['BulkUpdateRecord', 'Demandes', ids, { Statut: ids.map(() => 'Nouveau') }],
      ];
    } },
    { id: 'numero', actions: [['AddColumn', 'Demandes', 'Numero', { type: 'Text', isFormula: true, formula: '"D-%03d" % $id' }], ['ModifyColumn', 'Demandes', 'Numero', { label: 'N°', untieColIdFromLabel: true }]] },
    { id: 'date-auto', actions: [['ModifyColumn', 'Demandes', 'Recue_le', { formula: 'TODAY()', isFormula: false }]] },
    { id: 'table-agents', actions: (doc) => {
      const sid = (n: string) => doc.lignes('Services').find((r) => r.Nom === n)!.id;
      return [
        ['AddTable', 'Agents', [{ id: 'Nom', type: 'Text', isFormula: false }, { id: 'Email', type: 'Text', isFormula: false }, { id: 'Service', type: 'Ref:Services', isFormula: false }]],
        ['BulkAddRecord', 'Agents', AGENTS.map(() => null), { Nom: AGENTS.map((a) => a.nom), Email: AGENTS.map((a) => a.email), Service: AGENTS.map((a) => sid(a.service)) }],
      ];
    } },
    { id: 'table-commentaires', actions: [
      ['AddTable', 'Commentaires', [
        { id: 'Demande', type: 'Ref:Demandes', isFormula: false },
        { id: 'Texte', type: 'Text', isFormula: false },
        { id: 'Date', type: 'Date', isFormula: false, formula: 'TODAY()' },
      ]],
    ] },
    { id: 'page-prioritaires', actions: (doc) => [['CreateViewSection', doc.table('Demandes')!.ref, 0, 'record', null, null]] },
    { id: 'filtres-prioritaires', actions: (doc) => {
      const v = vueNeuve(doc, 'Demandes');
      return [
        nommerPage(v, 'Demandes prioritaires'),
        ['AddRecord', '_grist_Filters', null, { viewSectionRef: v.ref, colRef: ref(doc, 'Demandes', 'Urgent'), filter: JSON.stringify({ included: [true] }), pinned: true }],
        ['AddRecord', '_grist_Filters', null, { viewSectionRef: v.ref, colRef: ref(doc, 'Demandes', 'Statut'), filter: JSON.stringify({ excluded: ['Traitée'] }), pinned: true }],
      ];
    } },
    { id: 'page-demande', actions: (doc) => [['CreateViewSection', doc.table('Demandes')!.ref, 0, 'record', null, null]] },
    { id: 'fiche-demande', actions: (doc) => [['CreateViewSection', doc.table('Demandes')!.ref, vueNeuve(doc, 'Demandes').page, 'single', null, null]] },
    { id: 'vue-commentaires', actions: (doc) => [['CreateViewSection', doc.table('Commentaires')!.ref, vueNeuve(doc, 'Demandes').page, 'record', null, null]] },
    { id: 'lier-demande', actions: (doc) => {
      const page = vueNeuve(doc, 'Demandes').page;
      const surPage = doc.vues().filter((v) => v.page === page);
      const tableau = surPage.find((v) => v.table === 'Demandes' && v.type === 'table')!;
      const fiche = surPage.find((v) => v.type === 'fiche')!;
      const com = surPage.find((v) => v.table === 'Commentaires')!;
      return [
        nommerPage(tableau, 'Demande'),
        ['UpdateRecord', '_grist_Views_section', fiche.ref, { linkSrcSectionRef: tableau.ref }],
        ['UpdateRecord', '_grist_Views_section', com.ref, { linkSrcSectionRef: tableau.ref, linkTargetColRef: ref(doc, 'Commentaires', 'Demande') }],
      ];
    } },
    { id: 'page-services', actions: (doc) => [['CreateViewSection', doc.table('Services')!.ref, 0, 'record', null, null]] },
    { id: 'demandes-du-service', actions: (doc) => [['CreateViewSection', doc.table('Demandes')!.ref, vueNeuve(doc, 'Services').page, 'record', null, null]] },
    { id: 'lier-service', actions: (doc) => {
      const sv = vueNeuve(doc, 'Services');
      const dv = doc.vues().find((v) => v.page === sv.page && v.table === 'Demandes')!;
      return [nommerPage(sv, 'Par service'), ['UpdateRecord', '_grist_Views_section', dv.ref, { linkSrcSectionRef: sv.ref, linkTargetColRef: ref(doc, 'Demandes', 'Service') }]];
    } },
    { id: 'formulaire', actions: (doc) => [['CreateViewSection', doc.table('Demandes')!.ref, 0, 'form', null, null]] },
    { id: 'regles-acces', acces: () => structuredClone(ACCES_SOLUTION) },
  ],
  tests: {
    // Other names, but the ones the access rules use.
    variante: (doc) => [
      ['RenameColumn', demandes(doc)!.id, 'Objet', 'Sujet'],
      ['RenameColumn', demandes(doc)!.id, 'Numero', 'No_demande'],
      ['RenameTable', 'Commentaires', 'Notes_de_suivi'],
    ],
    // Typed by hand: no formula, no automatic value.
    enDur: (doc) => [
      ...doc.tables().flatMap((t) => t.colonnes.filter((c) => c.formuleInit).map((c) => ['ModifyColumn', t.id, c.id, { formula: '' }])),
      ...formulesEnDur(doc),
    ],
  },
} satisfies ExerciceCode;

