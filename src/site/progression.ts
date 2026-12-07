// Progress, kept in the browser only (IndexedDB), exported and imported as
// a file (PRD §9). The format already has room for a future verifiable
// certificate (ProConnect, final document, server-side check), out of scope
// for v1.
import type { ConfigAcces } from '../exercices/acces';
import { CONTENU, Partie, publies, items } from './contenu';

export interface ResultatExamen {
  date: string;
  etapes: { id: string; libelle: string; ok: boolean }[];
  scenarios: { id: string; ok: boolean; obligatoire: boolean }[];
  quiz: { score: number; total: number };
  indices: number;
  reussi: boolean;
  score: number;
}

export interface Progression {
  format: 'formation-grist/progression';
  version: 1;
  chapitres: Record<string, { lu?: string }>;
  quiz: Record<string, { meilleur: number; dernier: number; total: number; date: string }>;
  exercices: Record<string, { statut: 'commence' | 'reussi' | 'vu'; indices: number; echecs: number; date: string }>;
  essayez: Record<string, string>;
  examen: { tentatives: ResultatExamen[]; indices: number; indicesVus?: string[] };
  /** The learner's working document (base64 SQLite), to pick up where they left off. */
  travail?: { exercice: string; snapshot: string; acces?: ConfigAcces; date: string };
  attestation?: Attestation;
}

export interface Attestation {
  id: string;
  prenom: string;
  nom: string;
  date: string;
  parties: number[];
  scoreExamen: number;
  /** Future verifiable version (out of scope v1): all null. */
  verification: { statut: 'non-verifiee'; proconnectSub: null; documentFinal: null; empreinte: null; lienVerification: null };
}

const vide = (): Progression => ({ format: 'formation-grist/progression', version: 1, chapitres: {}, quiz: {}, exercices: {}, essayez: {}, examen: { tentatives: [], indices: 0 } });

let etat: Progression = vide();
const listeners = new Set<() => void>();
export const surChangement = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };

// ---------- IndexedDB ----------
const DB = 'formation-grist', STORE = 'etat', CLE = 'progression';
function ouvrir(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function lireDb(): Promise<Progression | undefined> {
  const d = await base();
  return new Promise((res, rej) => {
    const r = d.transaction(STORE).objectStore(STORE).get(CLE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
// One connection, kept open: a write started while the tab closes must not
// wait for the database to open, or it never happens.
let db: IDBDatabase | null = null;
const base = async () => (db ??= await ouvrir());
function ecrire(d: IDBDatabase) {
  try { d.transaction(STORE, 'readwrite').objectStore(STORE).put(etat, CLE); } catch (e) { console.warn('Progression non enregistrée', e); }
}
let ecriture: any = null;
function enregistrer() {
  listeners.forEach((f) => f());
  clearTimeout(ecriture);
  ecriture = setTimeout(() => { ecriture = null; base().then(ecrire, (e) => console.warn('Progression non enregistrée', e)); }, 200);
}
/** Writes a pending change now: the tab is being hidden or closed. */
export function enregistrerMaintenant() {
  if (!ecriture) return;
  clearTimeout(ecriture);
  ecriture = null;
  if (db) ecrire(db); else base().then(ecrire, () => {});
}

export async function charger() {
  try { etat = { ...vide(), ...((await lireDb()) ?? {}) }; } catch (e) { console.warn('IndexedDB indisponible', e); }
}
export const progression = () => etat;
export function maj(f: (p: Progression) => void) { f(etat); enregistrer(); }

// ---------- Export, import, reset ----------
export function exporter(): Blob {
  return new Blob([JSON.stringify({ ...etat, exporteLe: new Date().toISOString() }, null, 1)], { type: 'application/json' });
}
export function importer(texte: string) {
  const p = JSON.parse(texte);
  if (p?.format !== 'formation-grist/progression') throw new Error("Ce fichier n'est pas une progression de la Formation Grist.");
  if (p.version > 1) throw new Error('Ce fichier vient d’une version plus récente du site.');
  delete p.exporteLe;
  etat = { ...vide(), ...p };
  enregistrer();
}
export function reinitialiser() { etat = vide(); enregistrer(); }

// ---------- Rules ----------
export const SEUIL_QUIZ = 0.8;
export const SEUIL_QUIZ_FINAL = 0.7;
export const quizReussi = (id: string) => { const q = etat.quiz[id]; return !!q && q.meilleur / q.total >= SEUIL_QUIZ; };
export const exerciceReussi = (id: string) => etat.exercices[id]?.statut === 'reussi';
export const exerciceFait = (id: string) => ['reussi', 'vu'].includes(etat.exercices[id]?.statut ?? '');

/** A chapter is done when read, its quiz passed and its exercises passed or seen. */
export function itemFait(id: string): boolean {
  const c = items().find((i) => i.id === id);
  if (!c || c.statut !== 'publie') return false;
  if (c.kind === 'examen') return examenReussi();
  if (c.kind === 'tp') return c.exercices.every(exerciceReussi);
  return !!etat.chapitres[id]?.lu && (!c.quiz || quizReussi(id)) && c.exercices.every(exerciceFait);
}

/**
 * A part is validated when all its quizzes are passed at 80 % or more and its
 * TP is passed (a TP seen in its corrected state does not count). Part 1
 * has no TP. Only written chapters count; a part with nothing written yet
 * cannot be validated.
 */
export function partieValidee(p: Partie): boolean {
  const pub = publies(p);
  if (!pub.length) return false;
  const tp = p.items.find((i) => i.kind === 'tp');
  if (tp && tp.statut !== 'publie') return false;
  return pub.every((i) => (i.kind === 'tp' ? i.exercices.every(exerciceReussi) : !i.quiz || quizReussi(i.id)));
}

export function pourcentage(p: Partie): number {
  const pub = publies(p);
  if (!pub.length) return 0;
  return Math.round((100 * pub.filter((i) => itemFait(i.id)).length) / pub.length);
}

/** Preview mode for trainers: every part opens, but no certificate. */
export const apercu = () => { try { return localStorage.getItem('formation-grist-apercu') === '1'; } catch { return false; } };

export const examenDebloque = () => apercu() || CONTENU.parties.filter((p) => p.id <= 5).every(partieValidee);
export const examenReussi = () => etat.examen.tentatives.some((t) => t.reussi);
export const meilleurExamen = () => etat.examen.tentatives.filter((t) => t.reussi).sort((a, b) => b.score - a.score)[0];

export function prochain() {
  return items().find((i) => i.statut === 'publie' && i.kind !== 'examen' && !itemFait(i.id)) ?? items().find((i) => i.kind === 'examen');
}
