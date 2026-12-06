// Light or dark theme. The DSFR keeps the reader's choice (Paramètres
// d'affichage, in the footer: light, dark or system) and sets
// data-fr-theme on <html>. The Grist iframe reads it through
// window.__fgTheme (see src/grist/theme-iframe.js) and follows its changes.

const sombre = () => document.documentElement.getAttribute('data-fr-theme') === 'dark';
const abonnes = new Set<{ win: Window; f: () => void }>();

/**
 * A Grist document that was replaced must be forgotten: holding its listener
 * would keep the whole old iframe (and its Python engine) in memory.
 */
const oublierLesAnciens = () => {
  for (const a of [...abonnes]) if (a.win.closed || !a.win.frameElement?.isConnected) abonnes.delete(a);
};

(window as any).__fgTheme = {
  sombre,
  abonner(win: Window, f: () => void) { oublierLesAnciens(); abonnes.add({ win, f }); },
};

let avant = sombre();
new MutationObserver(() => {
  const s = sombre();
  if (s === avant) return;
  avant = s;
  oublierLesAnciens();
  for (const a of abonnes) { try { a.f(); } catch (e) { console.error(e); } }
}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-fr-theme'] });
