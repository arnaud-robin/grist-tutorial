// Run by the build: the text (YAML) and the code (TypeScript) of the
// exercises are linked by identifiers only. Every criterion, frequent
// error, solution step and scenario of the code needs its text, and the
// other way round; every "Essayez" block needs its check.
import '../src/generated/registre';
import { CODES } from '../src/exercices/registre';
import { ESSAYEZ, CAPTURES, CAPTURES_CHAPITRES, CAPTURES_SERVEUR } from '../src/generated/registre';
import { ETATS } from '../src/exercices/registre';
import contenu from '../src/generated/contenu.json';
import { SELECTEURS } from '../src/grist/selecteurs';

const erreurs: string[] = [];
const textes: Record<string, any> = (contenu as any).exercices;
const cles = (o: any) => Object.keys(o ?? {});
const selecteurConnu = (s?: string) => !s || s.split(':')[0] in SELECTEURS;

for (const [id, t] of Object.entries(textes)) {
  const code = CODES.get(id);
  const sansGrist = ['reperage', 'modelisation', 'chrono'].includes(t.type);
  if (!code) { if (!sansGrist) erreurs.push(`${id} : pas de fichier ${id}.ts`); continue; }
  if (code.type !== t.type) erreurs.push(`${id} : type « ${t.type} » dans le YAML, « ${code.type} » dans le code`);
  const crit = code.criteres.map((c) => c.id);
  for (const c of crit) if (!t.criteres[c]) erreurs.push(`${id} : le critère « ${c} » n'a pas de libellé dans le YAML`);
  for (const c of cles(t.criteres)) if (!crit.includes(c)) erreurs.push(`${id} : le critère « ${c} » du YAML n'existe pas dans le code`);
  for (const e of code.erreurs ?? []) if (!t.erreurs?.[e.id]) erreurs.push(`${id} : l'erreur fréquente « ${e.id} » n'a pas de message`);
  for (const e of cles(t.erreurs)) if (!(code.erreurs ?? []).some((x) => x.id === e)) erreurs.push(`${id} : l'erreur « ${e} » du YAML n'a pas de détecteur`);
  for (const s of code.solution) {
    if (!t.etapes?.[s.id]) erreurs.push(`${id} : l'étape « ${s.id} » n'a pas de légende`);
    if (!selecteurConnu(s.cible)) erreurs.push(`${id} : étape « ${s.id} », sélecteur inconnu ${s.cible}`);
  }
  for (const s of code.scenarios ?? []) if (!t.scenarios?.[s.id]) erreurs.push(`${id} : le scénario « ${s.id} » n'a pas de libellé`);
  if (!selecteurConnu(t.repere)) erreurs.push(`${id} : repère inconnu ${t.repere}`);
  if (!['examen', 'chrono'].includes(t.type) && (code.erreurs ?? []).length < 1 && !['reperage', 'modelisation'].includes(t.type)) {
    console.warn(`  avertissement : ${id} n'a aucune erreur fréquente (le PRD en demande 3 ou 4)`);
  }
}
for (const id of CODES.keys()) if (!textes[id]) erreurs.push(`${id}.ts n'a pas de fichier ${id}.yaml`);

for (const p of (contenu as any).parties) for (const c of p.items) {
  if (c.bacASable && !ETATS.has(c.bacASable)) erreurs.push(`${c.id} : état « ${c.bacASable} » (bacASable) inconnu`);
  for (const e of c.essayez ?? []) {
    if (!ESSAYEZ[e]) erreurs.push(`${c.id} : le bloc Essayez « ${e} » n'a pas de vérification dans essayez.ts`);
    else if (!selecteurConnu(ESSAYEZ[e].repere)) erreurs.push(`${c.id} : Essayez « ${e} », repère inconnu`);
  }
}

for (const [chap, ids] of Object.entries(CAPTURES_CHAPITRES)) for (const ca of ids) if (!CAPTURES[ca] && !CAPTURES_SERVEUR.includes(ca)) erreurs.push(`${chap} : la capture « ${ca} » n'est pas décrite dans captures.ts ni captures-serveur.cjs`);
for (const [ca, d] of Object.entries(CAPTURES)) {
  for (const s of [...(d.clics ?? []), ...(d.reperes ?? []).map((r) => r.cible), d.cadre]) if (!selecteurConnu(s)) erreurs.push(`capture ${ca} : sélecteur inconnu ${s}`);
  if (d.etat && !ETATS.has(d.etat)) erreurs.push(`capture ${ca} : état inconnu ${d.etat}`);
  if (d.exercice && !CODES.has(d.exercice)) erreurs.push(`capture ${ca} : exercice inconnu ${d.exercice}`);
  if (d.animation && !d.exercice) erreurs.push(`capture ${ca} : une animation rejoue un exercice, il manque « exercice »`);
}

if (erreurs.length) {
  for (const e of erreurs) console.error('  erreur :', e);
  (globalThis as any).process.exit(1);
}
console.log(`Registre : ${CODES.size} exercice(s) vérifié(s), textes et code concordent`);
