// Keyboard shortcuts are written for Windows in the course (Ctrl, Maj, Alt,
// Suppr, Début, Fin). On a Mac, every text shown by the site is adapted:
// Ctrl → ⌘, Maj → ⇧, Alt → ⌥, Suppr → ⌫, Début / Fin → fn + ← / fn + →.
// A table with a « Mac » column (the aide-mémoire) already gives both.
import { isMac } from '../speedrun/levels';

const MAC: Record<string, string> = { Ctrl: '⌘', Maj: '⇧', Alt: '⌥', Suppr: '⌫', 'Début': 'fn + ←', Fin: 'fn + →' };

/** A text with its shortcuts written for the reader's system. */
export function adapterTexte(s: string): string {
  if (!isMac || !/Ctrl|Maj|Alt|Suppr/.test(s)) return s;
  return s
    .replace(/\bCtrl\b/g, '⌘')
    .replace(/\bSuppr\b/g, '⌫')
    // Maj and Alt only next to a « + », so that ordinary words are left alone.
    .replace(/\b(Maj|Alt)(?=\s*\+)/g, (m) => MAC[m])
    .replace(/(\+\s*)(Maj|Alt)\b/g, (_, a, m) => a + MAC[m]);
}

const ignorer = (n: Node) => {
  const e = n.parentElement;
  if (!e || e.closest('pre, script, style, textarea, [data-raccourcis="tels-quels"]')) return true;
  const t = e.closest('table');
  return !!t && [...t.querySelectorAll('th')].some((th) => th.textContent?.trim() === 'Mac');
};

/** Adapts the shortcuts of every text under a node. */
export function adapterRaccourcis(racine: Node) {
  if (!isMac) return;
  if (racine.nodeType === Node.TEXT_NODE) { adapterNoeud(racine as Text); return; }
  if (!(racine instanceof Element)) return;
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) adapterNoeud(n as Text);
}

function adapterNoeud(n: Text) {
  if (ignorer(n)) return;
  const e = n.parentElement!;
  // A key alone in its code or kbd element: `Début`, `Fin`, `Ctrl`…
  if ((e.tagName === 'CODE' || e.tagName === 'KBD') && MAC[n.data.trim()]) { n.data = MAC[n.data.trim()]; return; }
  const a = adapterTexte(n.data);
  if (a !== n.data) n.data = a;
}

/** Adapts the page now and every text added later (chapters, quizzes, exercise messages). */
export function surveillerRaccourcis(racine: HTMLElement) {
  if (!isMac) return;
  adapterRaccourcis(racine);
  new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach(adapterRaccourcis); })
    .observe(racine, { childList: true, subtree: true });
}
