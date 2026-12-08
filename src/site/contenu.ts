// The compiled course (src/generated/contenu.json, built from content/).
import data from '../generated/contenu.json';
import { TEXTES } from '../exercices/registre';
import type { ExerciceTexte } from '../exercices/types';

export interface Option { texte: string; correct: boolean; explication: string }
export interface Question { question: string; multiple: boolean; options: Option[] }
export interface Item {
  id: string;
  kind: 'chapitre' | 'tp' | 'examen';
  titre: string;
  partie: number;
  statut: 'publie' | 'brouillon' | 'prevu';
  duree?: number;
  objectifs?: string[];
  prerequis?: string[];
  notions?: string;
  exercicesPrevus?: string;
  html?: string;
  sections?: { id: string; titre: string }[];
  quiz?: Question[];
  faq?: { question: string; reponse: string }[];
  aRetenir: string[];
  exercices: string[];
  essayez: string[];
  bacASable?: string;
}
export interface Partie { id: number; titre: string; resume: string; items: Item[] }
export interface Contenu {
  titre: string;
  parties: Partie[];
  exercices: Record<string, ExerciceTexte & { niveaux?: string[] }>;
  glossaire: { cle: string; terme: string; definition: string; chapitre?: string }[];
  aideMemoire: string;
  pages: Record<string, { titre: string; html: string }>;
  recherche: { chapitre: string; chapitreTitre: string; section: string; titre: string; texte: string }[];
}

export const CONTENU = data as unknown as Contenu;
for (const [id, t] of Object.entries(CONTENU.exercices)) TEXTES.set(id, t);

export const items = () => CONTENU.parties.flatMap((p) => p.items);
export const item = (id: string) => items().find((i) => i.id === id);
export const partie = (n: number) => CONTENU.parties.find((p) => p.id === n);
export const publies = (p?: Partie) => (p ? p.items : items()).filter((i) => i.statut === 'publie');
export const lienItem = (i: Item) => (i.kind === 'examen' ? '#/examen' : `#/chapitre/${i.id}`);
export const numero = (i: Item) => (i.kind === 'tp' ? `TP ${i.partie}` : i.kind === 'examen' ? 'Examen' : i.id.split('-').slice(0, 2).join('.'));
/** Number and title, as shown in links and headings: "2.3 Les types", "TP 2 · Le Relais Sportif". */
export const intitule = (i: Item) => (i.kind === 'examen' ? i.titre : `${numero(i)}${i.kind === 'tp' ? ' · ' : ' '}${i.titre}`);

/** The item before and after, in the recommended order (published ones only). */
export function voisins(id: string) {
  const all = items().filter((i) => i.statut === 'publie' || i.id === id);
  const k = all.findIndex((i) => i.id === id);
  return { avant: all[k - 1], apres: all[k + 1] };
}
