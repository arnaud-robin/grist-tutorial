// The town hall of the final exam (PRD §4, part 6): requests from the
// website, the phone, e-mail and social networks, typed in one table as
// they came. The learner builds the tool from it. Finders are tolerant:
// any reasonable structure is accepted (an Agents table or not, other
// names, a Bool or a Choice for urgency…).
import type { EtatDepart } from '@fg/exercices/types';
import type { InspectionDoc, Table, Colonne, Vue } from '@fg/grist/inspection';
import { tableContenant, colonnesRefVers, norm, colonneContenant } from '@fg/exercices/tolerant';

export const SERVICES = ['Voirie', 'État civil', 'Urbanisme'] as const;

export const DEMANDES = [
  // Objet, Demandeur, Canal, Service, Urgent, Reçue le
  ['Nid-de-poule rue des Lilas', 'Mme Leroy', 'Site', 'Voirie', 'oui', '2026-11-02'],
  ["Demande d'acte de naissance", 'M. Garnier', 'Mail', 'État civil', 'non', '2026-11-03'],
  ['Où en est mon permis de construire ?', 'M. Faure', 'Téléphone', 'Urbanisme', 'non', '2026-11-03'],
  ["Lampadaire en panne place de l'Église", 'Mme Roux', 'Réseaux sociaux', 'Voirie', 'oui', '2026-11-04'],
  ['Inscription sur les listes électorales', 'Mme Blanc', 'Site', 'État civil', 'non', '2026-11-05'],
  ['Déclaration préalable pour une clôture', 'M. Girard', 'Mail', 'Urbanisme', 'non', '2026-11-06'],
  ['Arbre tombé sur la chaussée', 'M. Bonnet', 'Téléphone', 'Voirie', 'oui', '2026-11-06'],
  ['Copie du livret de famille', 'Mme Lambert', 'Site', 'État civil', 'non', '2026-11-07'],
] as const;

/** The agents given in the instructions, one per service. */
export const AGENTS = [
  { nom: 'Sophie Marchand', email: 'sophie.marchand@mairie-exemple.fr', service: 'Voirie' },
  { nom: 'Karim Benali', email: 'karim.benali@mairie-exemple.fr', service: 'État civil' },
  { nom: 'Julie Perrin', email: 'julie.perrin@mairie-exemple.fr', service: 'Urbanisme' },
] as const;
export const SECRETAIRE = { nom: 'Anne Dumas (secrétaire de mairie)', email: 'anne.dumas@mairie-exemple.fr' };

export const MAIRIE_DEPART: EtatDepart = {
  id: 'mairie-depart',
  tables: [{
    id: 'Demandes',
    cols: [{ id: 'Objet' }, { id: 'Demandeur' }, { id: 'Canal' }, { id: 'Service' }, { id: 'Urgent' }, { id: 'Recue_le', label: 'Reçue le', type: 'Date' }],
    lignes: DEMANDES.map((d) => [...d]),
  }],
  page: 'Demandes',
};

// ---------- Finders ----------

/** The requests table: the one holding the requests' subjects. */
export const demandes = (doc: InspectionDoc): Table | undefined =>
  tableContenant(doc, [DEMANDES[0][0], DEMANDES[3][0]]);

/** The services table: holds the three service names, and is not the requests table. */
export const services = (doc: InspectionDoc): Table | undefined => {
  const d = demandes(doc);
  const candidates = doc.tables().filter((t) => t.id !== d?.id && SERVICES.every((s) => t.colonnes.some((c) => !c.typeBase.startsWith('Ref') && doc.lignes(t.id).some((r) => norm(r[c.id]) === norm(s)))));
  // The one the requests point to, else the smallest (an Agents table may also hold the names).
  const reference = (t: Table) => (d && colonnesRefVers(doc, d.id, t.id).length ? 0 : 1);
  return candidates.sort((a, b) => reference(a) - reference(b) || doc.lignes(a.id).length - doc.lignes(b.id).length)[0];
};

export const colObjet = (doc: InspectionDoc) => { const d = demandes(doc); return d && colonneContenant(doc, d.id, [DEMANDES[0][0]]); };

/** The requests' reference to the services. */
export const colService = (doc: InspectionDoc): Colonne | undefined => {
  const d = demandes(doc), s = services(doc);
  return d && s ? colonnesRefVers(doc, d.id, s.id)[0] : undefined;
};

/** The service of each request, by subject, as the learner's document says it. */
export const serviceDe = (doc: InspectionDoc, rowId: number): string => {
  const d = demandes(doc)!, c = colService(doc);
  return c ? String(doc.affiche(d.id, rowId, c.id) ?? '') : '';
};

/** The urgency column: a Bool, or a Choice / Text whose name or values speak of urgency or priority. */
export const colUrgence = (doc: InspectionDoc): Colonne | undefined => {
  const d = demandes(doc);
  if (!d) return undefined;
  const parNom = (c: Colonne) => /urgen|prio/.test(norm(c.label || c.id));
  return d.colonnes.find((c) => parNom(c) && c.typeBase === 'Bool')
    ?? d.colonnes.find((c) => parNom(c) && !c.estFormule)
    ?? d.colonnes.find((c) => c.typeBase === 'Choice' && c.choix.some((x) => /urgen|haute|elevee|prioritaire/.test(norm(x))));
};

/** The value marking a request urgent in that column. */
export const valeurUrgente = (c: Colonne): any => {
  if (c.typeBase === 'Bool') return true;
  if (c.typeBase === 'Int' || c.typeBase === 'Numeric') return 1;
  return c.choix.find((x) => /urgen|haute|elevee|prioritaire|^oui$/.test(norm(x))) ?? 'oui';
};

/** The status column: a Choice or Text column offering or holding "Nouveau". */
export const colStatut = (doc: InspectionDoc): Colonne | undefined => {
  const d = demandes(doc);
  if (!d) return undefined;
  return d.colonnes.find((c) => c.choix.some((x) => norm(x) === 'nouveau'))
    ?? d.colonnes.find((c) => /statut|etat/.test(norm(c.label || c.id)) && !c.estFormule);
};

/** The "done" status offered by the status column. */
export const valeurTraitee = (c: Colonne): string =>
  c.choix.find((x) => /^trait|^termin|^clos|^ferm|^resolu|^repondu/.test(norm(x))) ?? 'Traitée';

/** The comments table: a table with a reference to the requests (not the services or agents). */
export const commentaires = (doc: InspectionDoc): Table | undefined => {
  const d = demandes(doc);
  if (!d) return undefined;
  return doc.tables().find((t) => t.id !== d.id && colonnesRefVers(doc, t.id, d.id).length > 0);
};

/** Page widgets on a table. */
export const vuesDe = (doc: InspectionDoc, t?: Table): Vue[] => (t ? doc.vues().filter((v) => v.table === t.id) : []);

/** Priority requests: a widget on the requests, filtered on urgency (or named so), not on the service. */
export const vuesPrioritaires = (doc: InspectionDoc): Vue[] => {
  const d = demandes(doc), u = colUrgence(doc), s = colService(doc);
  return vuesDe(doc, d).filter((v) => v.type !== 'formulaire' && v.filtres.length > 0 && !v.filtres.every((f) => f.colonne === s?.id)
    && (v.filtres.some((f) => f.colonne === u?.id) || /prio|urgen/.test(norm(v.titre + v.pageNom))));
};

/** Requests per service: widgets filtered on the service, or following a services widget. */
export const vuesParService = (doc: InspectionDoc): { filtrees: Vue[]; liees: Vue[] } => {
  const d = demandes(doc), s = colService(doc), sv = services(doc);
  const vs = vuesDe(doc, d).filter((v) => v.type !== 'formulaire');
  return {
    filtrees: vs.filter((v) => v.filtres.some((f) => f.colonne === s?.id)),
    liees: vs.filter((v) => v.liaison && doc.vue(v.liaison.source)?.table === sv?.id && v.liaison.colonneCible === s?.id),
  };
};
