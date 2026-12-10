# Contribuer au cours

Ce guide s'adresse aux formateurs qui écrivent les chapitres et aux développeurs qui écrivent les vérifications. Le chapitre pilote [2.4 Les références](content/partie-2/2-4-references/) sert de modèle : partez de lui.

## Le ton

Vouvoiement chaleureux, phrases courtes, exemples tirés de l'administration (mairie, préfecture, association). Un terme technique est défini à sa première apparition, et lié au glossaire avec `[[terme]]`. Le fil rouge des parties 1 à 5 est l'association Le Relais Sportif.

## Écrire un chapitre

1. Ajoutez ou retrouvez le chapitre dans `content/programme.yaml` (son `id` donne le nom du dossier).
2. Créez `content/partie-N/<id>/index.md`. Le chapitre passe de « prévu » à « publié » dès que ce fichier existe.

```markdown
---
titre: Les références
objectifs:
  - relier deux tables avec une colonne de type Référence
duree: 40
prerequis: [2-3-types]
bacASable: bac-2-5        # le document du Grist en direct (un état de content/etats/)
---

## Un titre de section          (chaque ## entre dans le sommaire et la recherche)

Du texte, avec un [[terme du glossaire]].
```

### Quand Grist s'affiche-t-il ?

Le panneau Grist, à droite, s'ouvre avec le chapitre seulement si le lecteur s'en sert en lisant : le chapitre a un `bacASable` ou un bloc `:::essayez`. Sinon (un chapitre de notions, comme 1.2), le cours occupe toute la largeur ; Grist apparaît quand on commence un exercice dans Grist, et repart quand on le ferme. Les exercices Repérage et Modélisation, qui n'ont pas besoin de Grist, se déplient directement dans le cours, à la place de leur carte. Un exercice réussi propose « Continuer le cours » : il se referme et le lecteur reprend juste après.

Les blocs disponibles :

| Bloc | Effet |
|---|---|
| `:::retenir Titre` … `:::` | À retenir (repris dans la fiche du chapitre) |
| `:::attention Titre` … `:::` | Piège fréquent |
| `:::pourquoi Titre` … `:::` | Une comparaison, le pourquoi |
| `:::plus-loin Titre` … `:::` | Pour aller plus loin |
| `:::essayez <id>` … `:::` | Une manipulation dans le Grist en direct, vérifiée sans note (voir `essayez.ts`) |
| `::exercice{<id>}` | Un exercice (voir plus bas) |
| `::quiz` | Le quiz du chapitre (`quiz.yaml`) |
| `::capture{<id> alt="…"}` | Une capture d'écran générée (voir `captures.ts`) |
| `::animation{<id> alt="…"}` | Une animation : la démonstration d'un exercice, enregistrée |
| `::repere{cible="<nom>" texte="…"}` | Un bouton qui montre un élément dans le Grist en direct |
| ` ```formule ` | Une formule, avec un bouton Copier |
| ` ```schema ` | Un schéma de tables |

Les noms d'éléments (`cible`, `repere`) sont ceux de [src/grist/selecteurs.ts](src/grist/selecteurs.ts).

## Le quiz

`quiz.yaml` : une liste de questions, chacune avec ses options. Chaque option a une explication, la bonne comme les mauvaises : l'apprenant apprend aussi de ses erreurs.

```yaml
- question: Le cours de judo passe du mardi au jeudi. Que faut-il modifier ?
  options:
    - texte: L'horaire du judo, une seule fois, dans la table Sports.
      correct: true
      explication: L'horaire n'est saisi qu'à un seul endroit.
    - texte: L'horaire sur la ligne de chacun des 4 judokas.
      explication: C'est ce qu'il faudrait faire si l'horaire était recopié.
```

## Les exercices

Un exercice a deux fichiers dans `exercices/`, liés par leurs identifiants :

- **`<id>.yaml`, le texte (formateurs)** : titre, type, consigne, le libellé de chaque critère et ses messages d'échec, les messages des erreurs fréquentes, 3 indices (une piste, où aller, la solution détaillée), les légendes de la démonstration, le message de réussite.
- **`<id>.ts`, le code (développeurs)** : le document de départ, les critères, les mutations, les détecteurs d'erreurs fréquentes et la solution.

La construction refuse un critère sans libellé, une erreur sans message, une étape sans légende, et l'inverse.

### Les messages d'échec disent ce qui a été trouvé

Un critère renvoie `ko('cle', { variables })`, et le YAML associe à chaque clé un message :

```yaml
criteres:
  colonne-ref:
    libelle: La colonne Sport des adhérents est une référence vers la table Sports
    echec:
      defaut: Je ne trouve pas de colonne de type Référence vers Sports.
      texte: "J'ai trouvé la table {table}, mais sa colonne {colonne} est encore de type {type}."
```

### Tolérance

On vérifie le résultat, jamais le chemin. Trouvez les tables et les colonnes par leur contenu (`tableContenant`, `colonneContenant`, `colonnesRefVers` dans [src/exercices/tolerant.ts](src/exercices/tolerant.ts)), pas par leur nom : l'apprenant a le droit d'appeler sa table « Adhérents », « adherents » ou « Membres ». Les trouveurs partagés d'un fil rouge vont dans `content/etats/`.

### Mutations

Une valeur juste peut avoir été tapée à la main. Une **mutation** modifie le document, vérifie que le résultat suit, puis annule tout sans toucher à l'historique de l'apprenant :

```ts
{
  id: 'suit-sport',
  mutation: ({ doc }) => [[['UpdateRecord', 'Sports', judo, { Tarif: 135 }]]],
  verifier: ({ doc }) => (tousLesJudokasA(135) ? ok() : ko()),
}
```

### Les 5 tests obligatoires

`npm test` les joue pour chaque exercice :

1. la solution, rejouée depuis le départ, remplit tous les critères ;
2. le document de départ ne les remplit pas ;
3. chaque erreur fréquente, simulée (`simuler`), déclenche son propre message ;
4. une variante de la solution avec d'autres noms est acceptée (`tests.variante`, par défaut : tout renommer) ;
5. une solution « tapée à la main » est refusée par les mutations (`tests.enDur`, par défaut : les formules deviennent des valeurs).

Pour l'examen, les scénarios sont aussi testés : la solution les réussit tous, le document de départ échoue aux obligatoires.

## Les captures d'écran

On ne fait jamais de capture à la main. `captures.ts` décrit chaque capture du chapitre, et `npm run captures` la génère avec la version épinglée de Grist :

```ts
export default {
  'type-reference': {
    etat: 'bac-2-5',                                         // document de départ
    clics: ['cellule:Sport@0', 'ouvrir-panneau-creation'],   // éléments cliqués, dans l'ordre
    reperes: [{ cible: 'type-colonne', texte: 'Type de colonne : Référence', cote: 'gauche' }],
    cadre: 'panneau-creation',                               // zone gardée
    hauteurMax: 560,
  },
  'relier-sport-demo': { exercice: 'relier-sport', animation: 'solution' },
} satisfies Record<string, CaptureDef>;
```

Chaque capture a un texte alternatif (`alt`) dans le chapitre. L'intégration continue échoue si une capture ne peut plus être produite.

### Captures dans un vrai Grist

Ce que grist-static ne sait pas faire (le partage) se capture dans un vrai Grist, lancé avec Docker à une version épinglée (`scripts/captures/serveur.cjs`). Le document est celui du cours : l'état de départ (`etat`, voir `content/etats`) est chargé dans grist-static, exporté en fichier `.grist` puis importé dans le vrai Grist, partagé avec Marc et Karim.

Le chapitre décrit ces captures dans `captures-serveur.cjs` :

```js
'regle-table-profs': {
  etat: 'bac-5',                       // document de départ
  actions: [...],                      // actions Grist envoyées ensuite (ex. les règles d'accès)
  chemin: '/p/acl',                    // page ouverte (par défaut : la première page)
  etapes: async (page) => { ... },     // clics Playwright
  reperes: [{ cible: '.test-rule-table', texte: '…', cote: 'droite' }],  // sélecteurs CSS ou Playwright
  masquer: ['.test-rule-table'],       // éléments cachés sur l'image
  cadre: '.test-rule-table', marge: 16, hauteurMax: 300,
},
```

```sh
npm run captures:serveur                       # démarre Grist dans Docker, capture, l'arrête
npm run captures:serveur -- --id=acces-public  # une seule
FG_DEBUG=1 npm run captures:serveur            # en cas d'échec, captures/<id>.echec.png
```

Il faut Docker. En CI, c'est une étape à part : on y voit le temps qu'elle prend.

### Les règles d'accès dans grist-static

Les exercices de règles d'accès (chapitre 5.2, TP 5, examen) utilisent le vrai écran de Grist, **Outils › Permissions avancées**. Les règles sont enregistrées dans le document (`_grist_ACLRules`, `_grist_ACLResources`) ; `src/exercices/acces-doc.ts` les lit pour le correcteur, et les y écrit pour les états de départ, les corrigés et « Montrez-moi ». Le correcteur les évalue sur les personnes du club (`src/exercices/acces.ts`), comme Grist : un attribut utilisateur sans ligne est vrai (`user.Prof.id` vaut 0).

Pour cela, le build corrige le code de grist-static (`scripts/patch-grist.mjs`) : l'utilisatrice du navigateur est Claire Dumont, propriétaire ; la session a un identifiant (sans lui, l'écran des règles ne s'ouvre pas) ; enregistrer des règles rouvre le document tel qu'il est. Si grist-static change de version et qu'un correctif ne s'applique plus, le build s'arrête.

« Voir en tant que » est celui de Grist. L'exercice donne au panneau les personnes du club (`panneau.personnes`), que Grist propose dans son menu ; choisir une personne rouvre le document avec elle (`panneau.voirEnTantQue(email)`), et le moteur de règles de Grist filtre lui-même les données. Pendant ce temps, le correcteur attend.

### Les vues personnalisées

La galerie des vues personnalisées (chapitre 5.4) est celle de l'instance de l'État : le build copie `src/grist/widget-list.json` à côté de Grist, et `scripts/patch-grist.mjs` y fait pointer grist-static. C'est une copie de [widget-list.json](https://gristgouv.github.io/widgets-config/widget-list.json) ; pour la mettre à jour :

```sh
curl -s https://gristgouv.github.io/widgets-config/widget-list.json | python3 -m json.tool --no-ensure-ascii --indent 2 > src/grist/widget-list.json
```

Les widgets eux-mêmes sont chargés depuis leur adresse (gristgouv.github.io, des CDN) : ils ont besoin du réseau, et ne marchent pas hors ligne. Les vérifications, elles, ne lisent que le document : la vue, son widget, son niveau d'accès et ses colonnes (`options.customView` de la vue, voir `content/etats/partie-5-vues.ts`).

## Avant d'envoyer

```sh
npm run typecheck && npm run build && npm test
```
