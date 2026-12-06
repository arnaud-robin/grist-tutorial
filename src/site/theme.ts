// Light or dark theme. The DSFR keeps the reader's choice (Paramètres
// d'affichage, in the footer: light, dark or system) and sets
// data-fr-theme on <html>. The Grist iframe reads it through
// window.__fgTheme (see src/grist/theme-iframe.js) and follows its changes.

const sombre = () => document.documentElement.getAttribute('data-fr-theme') === 'dark';
const abonnes = new Set<{ win: Window; f: () => void }>();

(window as any).__fgTheme = {
  sombre,
  abonner(win: Window, f: () => void) { abonnes.add({ win, f }); },
};

let avant = sombre();
new MutationObserver(() => {
  const s = sombre();
  if (s === avant) return;
  avant = s;
  for (const a of [...abonnes]) {
    // Listeners of a document that was replaced are forgotten.
    if (a.win.closed || !a.win.frameElement?.isConnected) { abonnes.delete(a); continue; }
    try { a.f(); } catch (e) { console.error(e); }
  }
}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-fr-theme'] });
