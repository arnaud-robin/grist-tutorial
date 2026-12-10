# Formation Grist

Un cours en ligne gratuit et autonome pour apprendre Grist, en français, avec des exercices vérifiés dans un vrai Grist qui tourne dans le navigateur ([grist-static](https://github.com/gristlabs/grist-static)). Le site est entièrement statique : aucun compte, aucun serveur, aucune donnée envoyée. Il suit le [Système de design de l'État](https://www.systeme-de-design.gouv.fr/) (DSFR).

Le besoin et les choix sont décrits dans [le PRD](PRD%20—%20Formation%20Grist%20en%20ligne.md), et les décisions des prototypes dans [prototypes/DECISIONS.md](prototypes/DECISIONS.md).

## Démarrer

```sh
npm ci --ignore-scripts        # le script d'installation du DSFR échoue sans ses sources
npx playwright install chromium
npm run build                  # construit out/site (et copie grist-static la première fois)
npm run serve                  # http://localhost:8000/
```

| Commande | Effet |
|---|---|
| `npm run dev` | Reconstruit le site à chaque modification de `content/` ou `src/` |
| `npm test` | Les 5 tests de chaque exercice, les scénarios de l'examen, les sélecteurs, chaque page, les liens et l'accessibilité (axe-core). `-- --exercice=<id>` pour un seul exercice, `-- --sans-a11y`, `-- --headed` |
| `npm run captures` | Régénère les captures d'écran et les animations (`captures/`), puis relancez `npm run build`. `-- --id=<capture>` pour une seule |
| `npm run typecheck` | Vérifie les types (TypeScript) |
| `npm run ci` | Tout ce que fait l'intégration continue |

## Organisation

```
content/                 le cours, écrit par les formateurs (voir CONTRIBUER.md)
  programme.yaml         les 6 parties, leurs chapitres, TP et l'examen
  partie-N/<chapitre>/   index.md, quiz.yaml, faq.yaml, exercices/, essayez.ts, captures.ts
  etats/                 les documents de départ (le Relais Sportif, la mairie) et leurs « trouveurs »
  glossaire.yaml, aide-memoire.md, pages/
src/
  grist/                 le panneau grist-static, la lecture du document, les sélecteurs, les repères
  exercices/             le moteur : critères, mutations, erreurs fréquentes, scénarios, évaluation des règles d'accès
  site/                  l'application : routeur, atelier, quiz, progression, examen, attestation
  speedrun/              le moteur des défis chrono, repris de grist-speedrun
scripts/                 construction, compilation du contenu, captures
tests/                   les tests (Playwright)
prototypes/              les prototypes J0 et leurs décisions
```

Le contenu est compilé par `scripts/contenu.mjs` dans `src/generated/` (à ne pas modifier) ; la construction vérifie que chaque texte d'exercice a son code et inversement.

## Publier sur GitHub Pages

Le site est entièrement statique et n'utilise que des chemins relatifs : il fonctionne à la racine d'un domaine comme dans un sous-dossier (`https://<organisation>.github.io/<dépôt>/`).

1. Poussez le dépôt sur GitHub.
2. Dans **Settings › Pages**, choisissez **Source : GitHub Actions**.
3. Chaque push sur `main` lance l'intégration continue (`.github/workflows/ci.yml`) : si les tests passent, les captures sont régénérées et le site est publié.

Le service worker met en cache ce qui a été chargé une fois : le cours se relit hors ligne.

## Monter de version grist-static

La version est épinglée dans `package.json`. Après une montée de version : `npm run build -- --clean && npm test && npm run captures`. Si un élément de l'interface a changé, seul `src/grist/selecteurs.ts` est à mettre à jour ; les tests disent quel nom ne trouve plus son élément.

## Licence

[MIT](LICENSE).
