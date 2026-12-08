// Full-text search over the whole course, in the browser (PRD §7): one entry
// per chapter section, accents and case ignored, all words required.
import { CONTENU } from './contenu';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const index = CONTENU.recherche.map((r) => ({ ...r, n: norm(`${r.chapitreTitre} ${r.titre} ${r.texte}`), nt: norm(`${r.chapitreTitre} ${r.titre}`) }));
// Definitions are HTML: the browser turns them into plain text, entities included.
const texte = (h: string) => new DOMParser().parseFromString(h, 'text/html').body.textContent ?? '';
const gloss = CONTENU.glossaire.map((g) => ({ ...g, texte: texte(g.definition) })).map((g) => ({ ...g, n: norm(`${g.terme} ${g.texte}`) }));

export interface Resultat { href: string; titre: string; sousTitre: string; extrait: string }

export function chercher(q: string): Resultat[] {
  // Single digits count: "TP 2" or "2 3" must not lose their number.
  const mots = norm(q).split(/[^a-z0-9$]+/).filter((m) => m.length > 1 || /\d/.test(m));
  if (!mots.length) return [];
  const phrase = norm(q).trim();
  const res: (Resultat & { score: number })[] = [];
  for (const g of gloss) {
    if (mots.every((m) => g.n.includes(m))) {
      res.push({ href: `#/glossaire#${g.cle}`, titre: g.terme, sousTitre: 'Glossaire', extrait: g.texte, score: 100 });
    }
  }
  for (const r of index) {
    if (!mots.every((m) => r.n.includes(m))) continue;
    // The whole query found in a title ("tp 2", "2.3") beats scattered words.
    const score = (r.nt.includes(phrase) ? 1000 : 0) + mots.reduce((s, m) => s + (r.nt.includes(m) ? 10 : 0) + r.n.split(m).length - 1, 0);
    const i = r.n.indexOf(mots[0]);
    const debut = Math.max(0, i - 80);
    const extrait = (debut ? '…' : '') + r.texte.slice(debut, debut + 220) + (r.texte.length > debut + 220 ? '…' : '');
    res.push({ href: `#/chapitre/${r.chapitre}${r.section ? `#${r.section}` : ''}`, titre: r.titre || r.chapitreTitre, sousTitre: r.chapitreTitre, extrait, score });
  }
  return res.sort((a, b) => b.score - a.score).slice(0, 30);
}

export function surligner(texte: string, q: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const mots = norm(q).split(/[^a-z0-9$]+/).filter((m) => m.length > 1);
  const n = norm(texte);
  const marques: [number, number][] = [];
  for (const m of mots) { let i = -1; while ((i = n.indexOf(m, i + 1)) >= 0) marques.push([i, i + m.length]); }
  marques.sort((a, b) => a[0] - b[0]);
  let out = '', pos = 0;
  for (const [a, b] of marques) { if (a < pos) continue; out += esc(texte.slice(pos, a)) + '<mark>' + esc(texte.slice(a, b)) + '</mark>'; pos = b; }
  return out + esc(texte.slice(pos));
}
