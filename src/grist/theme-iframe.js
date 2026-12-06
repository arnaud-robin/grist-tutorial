// Prepended to grist-static's latest.js by the build. Inside the Grist iframe
// (and only there), « prefers-color-scheme » answers with the course's theme
// (Paramètres d'affichage) instead of the system's, and follows its changes:
// Grist then switches between its light and dark themes with the site.
(function () {
  try {
    if (window.parent === window) return;
    var theme = window.parent.__fgTheme;
    if (!theme) return;
    var natif = window.matchMedia.bind(window);
    // One subscription per document; only queries someone listens to are kept.
    var ecoutees = [];
    theme.abonner(window, function () { ecoutees.slice().forEach(function (m) { m._notifier(); }); });
    window.matchMedia = function (q) {
      if (!/prefers-color-scheme/.test(q)) return natif(q);
      var sombre = /dark/.test(q);
      var abonnes = [];
      var onchange = null;
      var suivre = function () { if (ecoutees.indexOf(mql) < 0) ecoutees.push(mql); };
      var mql = {
        media: q,
        get matches() { return theme.sombre() === sombre; },
        get onchange() { return onchange; },
        set onchange(f) { onchange = f; if (f) suivre(); },
        addEventListener: function (t, f) { if (t === 'change') { abonnes.push(f); suivre(); } },
        removeEventListener: function (t, f) { abonnes = abonnes.filter(function (x) { return x !== f; }); },
        addListener: function (f) { abonnes.push(f); suivre(); },
        removeListener: function (f) { abonnes = abonnes.filter(function (x) { return x !== f; }); },
        dispatchEvent: function () { return true; },
        _notifier: function () {
          var e = { matches: mql.matches, media: q };
          abonnes.forEach(function (f) { f(e); });
          if (onchange) onchange(e);
        },
      };
      return mql;
    };
  } catch (e) { /* another origin: Grist follows the system */ }
})();
