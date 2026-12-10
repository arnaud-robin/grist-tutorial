---
titre: Première formule
objectifs:
  - écrire une formule qui commence par = et utilise des colonnes avec $
  - comprendre qu'une seule formule calcule toute la colonne
  - faire des opérations (+, -, *, /) sur les valeurs d'une ligne
duree: 30
prerequis: [2-4-references]
bacASable: p3-tarif
---

## Une formule plutôt qu'une calculette

Au Relais Sportif, le bureau fixe deux choses pour chaque sport : le **prix d'une séance** et le **nombre de séances** dans l'année. Le tarif annuel s'en déduit : 4 € × 30 séances = 120 € pour le judo.

Dans un tableur, on ferait le calcul de tête ou à la calculette, puis on taperait 120. Le jour où le prix de la séance change, il faut refaire le calcul, sans se tromper, pour chaque sport. C'est exactement le genre de recopie qui finit en erreur.

Dans Grist, on écrit plutôt une [[formule]] : on décrit **comment** calculer, une seule fois, et Grist fait le calcul pour chaque ligne. Si une donnée change, le résultat se met à jour tout seul.

Vous avez déjà rencontré une formule au chapitre précédent : le champ rapporté `$Sport.Tarif`. Ce chapitre vous apprend à écrire les vôtres.

:::pourquoi Comme le barème d'une prestation
Un service social ne recalcule pas chaque aide à la main : il applique un barème. Une formule est un barème écrit une fois, que Grist applique à chaque ligne.
:::

## Écrire une formule

Une formule commence toujours par le signe **=**. Ensuite, on désigne les colonnes de la ligne avec un **$** devant leur nom.

```formule
$Prix_seance * $Seances
---
`$Prix_seance` : la valeur de la colonne « Prix d'une séance » sur cette ligne
`*` : multiplié par
`$Seances` : la valeur de la colonne « Séances par an » sur cette même ligne
```

Le nom après le `$` est l'**identifiant** de la colonne : son nom sans espace ni apostrophe. Vous le voyez dans le [[panneau de création]], sous le libellé de la colonne. Pas besoin de le retenir : dès que vous tapez `$`, Grist propose la liste des colonnes.

Pour écrire la formule :

1. Ajoutez une colonne avec le **+** à droite des en-têtes, puis **Ajouter une colonne**. Donnez-lui un nom, par exemple Tarif.
2. Cliquez sur une cellule de cette colonne et tapez `=` : l'**éditeur de formule** s'ouvre.
3. Tapez la formule, puis `Entrée` pour valider.

::capture{editeur-formule alt="Une cellule de la nouvelle colonne Tarif de la table Sports, en cours de modification : l'éditeur de formule affiche $Prix_seance * $Seances, avec le petit signe = vert qui indique une formule."}

Pendant que l'éditeur est ouvert, les en-têtes affichent les identifiants des colonnes (`$Places`, `$Tarif`) : ce sont ces noms qu'on écrit dans la formule.

:::attention Sans le signe =, ce n'est pas une formule
Si vous tapez `$Prix_seance * $Seances` sans le `=` au début, Grist enregistre ce texte tel quel dans la cellule. Effacez-le et recommencez en tapant d'abord `=`.
:::

::exercice{colonne-tarif}

## Une seule formule pour toute la colonne

Vous avez écrit la formule dans une seule cellule, et pourtant toute la colonne s'est remplie. Dans Grist, une formule n'appartient pas à une cellule : elle appartient à **la colonne entière**. Chaque ligne applique la même formule à ses propres valeurs.

C'est une grande différence avec le tableur. Pas de formule à recopier vers le bas, pas de ligne oubliée, pas de cellule modifiée par erreur au milieu de la colonne. Une nouvelle ligne reçoit la formule automatiquement.

Une colonne qui contient une formule s'appelle une [[colonne de formule]]. Ses cellules ne se modifient pas à la main : pour changer le résultat, on change la formule, ou les données dont elle dépend. Les autres colonnes, où l'on tape les valeurs, sont des [[colonnes de données|colonne de données]]. Le panneau de création indique la nature de chaque colonne : **Colonne formule** ou **Colonne de données**.

::capture{formule-tarif alt="La table Sports avec la colonne Tarif calculée (120, 150, 90, 100). Le panneau de création, onglet Colonne, indique « Colonne formule » et affiche la formule $Prix_seance * $Seances."}

Pour modifier une formule, cliquez sur une cellule de la colonne et appuyez sur `Entrée`, ou modifiez-la dans le panneau de création.

## Les opérations

Les formules de Grist sont écrites en **Python**, un langage de programmation très répandu. Rassurez-vous : pour commencer, il suffit de connaître les opérations du collège.

| Pour… | Écrivez | Exemple |
|---|---|---|
| additionner | `+` | `$Tarif + 15` (avec la licence) |
| soustraire | `-` | `$Places - 2` |
| multiplier | `*` | `$Prix_seance * $Seances` |
| diviser | `/` | `$Tarif / 10` (sur 10 mois) |
| regrouper | `( )` | `($Tarif + 15) / 10` |

Les nombres s'écrivent avec un **point** pour les décimales : `4.5`, et non `4,5`.

:::essayez places-ouvertes
Le club garde 2 places de chaque cours pour les séances d'essai. Dans la page **Sports**, ajoutez une colonne « Places ouvertes » avec la formule `$Places - 2`.
:::

:::plus-loin Les suggestions de l'éditeur
Quand vous tapez dans l'éditeur, Grist propose les colonnes et les fonctions qui commencent par ces lettres. Choisissez avec les flèches et `Tab`. Vous évitez ainsi les fautes de frappe dans les noms.
:::

## Le défi

Quatre formules à écrire, au clavier, sur un inventaire de fournitures. La première fois, prenez votre temps : il n'y a pas de chronomètre.

::exercice{defi-formules}

## À retenir

:::retenir
- Une formule commence par **=** ; une colonne de la ligne s'écrit avec un **$** : `$Prix_seance`.
- **Une seule formule** calcule toute la colonne, pour chaque ligne, et se met à jour quand les données changent.
- Une [[colonne de formule]] ne se modifie pas à la main ; on y change la formule.
- Les opérations : `+`, `-`, `*`, `/` et les parenthèses, avec un point pour les décimales.
:::

::quiz
