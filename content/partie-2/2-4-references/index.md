---
titre: Les références
objectifs:
  - relier deux tables avec une colonne de type Référence
  - choisir ce que la référence affiche
  - afficher le tarif ou l'horaire d'un sport sans rien recopier
duree: 40
prerequis: [2-3-types]
bacASable: bac-2-5
---

## Recopier, c'est se tromper

Au Relais Sportif, la table des adhérents a une colonne Sport. Pour l'instant, on y tape le nom du sport à la main : « Judo », « Tennis »…

Cela semble pratique. Mais imaginez que le cours de judo passe du mardi au jeudi. Si l'horaire était recopié sur la ligne de chaque judoka, il faudrait le corriger quatre fois, sans en oublier. Et une faute de frappe (« Judô », « judo ») suffit pour qu'un adhérent disparaisse des comptes du judo.

Une information ne doit être saisie **qu'à un seul endroit**. L'horaire du judo est dans la table Sports, et seulement là. Chaque adhérent, lui, **pointe** vers la bonne ligne de la table Sports. C'est le rôle d'une [[référence]].

:::pourquoi C'est comme un numéro de dossier
Dans un service, on n'écrit pas toute la fiche d'un usager sur chaque courrier : on note son numéro de dossier. Pour tout savoir, on ouvre le dossier. Une référence fonctionne de la même façon : la ligne de l'adhérent garde un lien vers la ligne du sport, et Grist va chercher le reste.
:::

## Le type Référence

Une colonne de type **Référence** contient, dans chaque cellule, un lien vers une ligne d'une autre table. Elle s'affiche comme du texte (« Judo »), mais Grist sait qu'il s'agit de *la* ligne Judo de la table Sports.

Pour le voir, cliquez sur une cellule de la colonne, puis ouvrez le [[panneau de création]] à droite de Grist. L'onglet **Colonne** indique son **type de colonne**.

:::essayez ref-panneau
Dans Grist, à droite, cliquez sur une cellule de la colonne **Sport** de la table Adherents, puis ouvrez le panneau de création avec l'icône en haut à droite de Grist. Regardez le type de la colonne : c'est une **Référence** vers la table Sports.
:::

::capture{type-reference alt="Le panneau de création ouvert sur la colonne Sport : le type de colonne est Référence, les données viennent de la table Sports et la colonne montrée est Nom."}

Trois réglages définissent une référence :

- **Type de colonne** : Référence ;
- **Données de la table** : la table vers laquelle on pointe, ici Sports ;
- **Montrer la colonne** : ce que la cellule affiche, ici le Nom du sport.

## Transformer une colonne de texte en référence

Vous n'avez pas besoin de tout ressaisir. Si la colonne Sport contient déjà des noms de sports, Grist peut la transformer : il retrouve, pour chaque cellule, la ligne de Sports qui porte le même nom.

1. Cliquez sur une cellule de la colonne Sport.
2. Dans le panneau de création, onglet **Colonne**, changez le **type de colonne** en **Référence**.
3. Vérifiez que **Données de la table** indique Sports et **Montrer la colonne** indique Nom.
4. Cliquez sur **Appliquer**.

::animation{relier-sport-demo alt="Animation : un clic sur la colonne Sport, le panneau de création s'ouvre, le type de colonne passe de Texte à Référence vers la table Sports ; les noms de sports deviennent des liens."}

:::attention Les valeurs en rouge
Si une cellule contenait un nom qui n'existe pas dans Sports (une faute de frappe, par exemple), Grist l'affiche en rouge après la conversion. Corrigez-la en choisissant le bon sport dans la liste.
:::

::exercice{relier-sport}

## La colonne d'affichage

Une référence pointe vers une ligne entière, pas vers une seule valeur. La [[colonne d'affichage]] décide seulement de ce qu'on voit dans la cellule. Si vous choisissez Horaire, la cellule affichera « Mardi 18h », mais elle pointera toujours vers la même ligne Judo.

Choisissez une colonne qui permet de reconnaître la ligne sans hésiter : un nom, un numéro de dossier. Si la cellule affiche un simple numéro, c'est que la colonne d'affichage est réglée sur « Row ID », l'identifiant interne de la ligne.

## Les champs rapportés

Une fois la référence en place, vous pouvez afficher dans la table Adherents n'importe quelle information du sport, sans la recopier : c'est un [[champ rapporté]].

Le plus simple : cliquez sur le **+** à droite des en-têtes de colonnes, choisissez **Champ rapporté**, puis **Sport**, puis la colonne voulue (Tarif, par exemple). Grist crée une colonne avec une [[formule]] :

```formule
$Sport.Tarif
---
`$Sport` : la référence de la ligne, c'est-à-dire la ligne du sport de cet adhérent
`.Tarif` : la colonne Tarif de cette ligne
```

Si le tarif du judo change dans la table Sports, la colonne se met à jour chez tous les judokas, sans rien faire.

::exercice{afficher-tarif}

:::essayez changer-tarif
Le club augmente le judo : dans la page **Sports**, changez le tarif du judo (120) en 130. Revenez ensuite à la page **Adherents** : le tarif de Marie, Léa, Emma et Chloé a suivi.
:::

À vous maintenant, sans pas à pas : affichez l'horaire du cours de chaque adhérent.

::exercice{afficher-horaire}

## À retenir

:::retenir
- Une information n'est saisie qu'à un seul endroit ; les autres tables y font **référence**.
- Une colonne **Référence** pointe vers une ligne d'une autre table. **Montrer la colonne** ne change que ce qui s'affiche.
- On transforme une colonne de texte en référence en changeant son type : Grist retrouve les lignes par leur nom.
- Un **champ rapporté** (`$Sport.Tarif`) affiche une information de la ligne liée et suit ses changements.
:::

::quiz
