---
titre: Parcourir les relations
objectifs:
  - aller chercher une information dans la table liée, avec $Référence.colonne
  - retrouver toutes les lignes qui pointent vers une ligne, avec lookupRecords
  - compter et additionner ces lignes, avec len et SUM
duree: 40
prerequis: [3-4-donnee-ou-formule]
bacASable: p3-relations
---

## Remonter une référence : $Sport.Tarif

Au chapitre 2.4, vous avez relié chaque adhérent à son sport par une [[référence]]. Une formule peut suivre ce lien : `$Sport` désigne la ligne du sport de l'adhérent, et un point suivi d'un nom de colonne va lire cette colonne.

```formule
$Sport.Tarif
---
`$Sport` : la ligne de la table Sports vers laquelle pointe l'adhérent
`.Tarif` : la colonne Tarif de cette ligne
```

On peut s'en servir dans un calcul, comme n'importe quelle valeur : `$Sport.Tarif - $Paye` donne ce qu'il reste à payer à un adhérent.

:::essayez reste-du
Dans la table **Adherents**, ajoutez une colonne avec la formule `$Sport.Tarif - $Paye`.
:::

## Le chemin inverse : lookupRecords

L'adhérent connaît son sport. Mais le sport, lui, ne connaît pas ses adhérents : aucune colonne de Sports ne les liste. Pour les retrouver, on cherche dans la table Adherents toutes les lignes dont la colonne Sport pointe vers ce sport. C'est le rôle de [[lookupRecords]] :

```formule
Adherents.lookupRecords(Sport=$id)
---
`Adherents` : la table où chercher, par son nom
`.lookupRecords(…)` : « trouve toutes les lignes qui… »
`Sport=$id` : « … dont la colonne Sport pointe vers cette ligne-ci »
```

`$id` est l'identifiant de la ligne en cours : chaque ligne d'une table a un numéro unique, que Grist gère tout seul. Une colonne Référence contient justement ce numéro : c'est pourquoi on compare `Sport` à `$id`, et non au nom du sport.

Le résultat est une liste de lignes. Seule dans une colonne, Grist l'affiche avec le nom de la table et les numéros des lignes trouvées : pour le judo, les lignes 1, 3, 5 et 7, les quatre judokas.

:::essayez lookup
Dans la page **Sports**, ajoutez une colonne avec la formule `Adherents.lookupRecords(Sport=$id)`.
:::

## Compter et additionner : len et SUM

Une liste de lignes devient utile quand on la compte ou qu'on l'additionne :

| Pour… | Écrivez |
|---|---|
| compter les adhérents du sport | `len(Adherents.lookupRecords(Sport=$id))` |
| additionner leurs paiements | `SUM(Adherents.lookupRecords(Sport=$id).Paye)` |
| ne garder qu'une condition | `len(Adherents.lookupRecords(Sport=$id, Paye=0))` |

`.Paye` après la liste donne la liste des montants payés, que `SUM` additionne. Et une fois le nombre d'adhérents calculé dans une colonne, d'autres formules peuvent l'utiliser : `$Places - $Nb_adherents`.

:::attention Oublier la condition
`Adherents.lookupRecords()` sans condition renvoie toute la table : chaque sport afficherait le nombre total d'adhérents.
:::

::exercice{comptes-par-sport}

## Une seule ligne : lookupOne

Pour retrouver **une** ligne précise, utilisez `lookupOne` : `Sports.lookupOne(Nom="Judo")` donne la ligne du judo, et `Sports.lookupOne(Nom="Judo").Places` son nombre de places. Si aucune ligne ne correspond, le résultat est vide, sans erreur.

## Les listes de références

Une colonne de type **Référence multiple** (chapitre 2.5) contient déjà une liste de lignes. Les mêmes outils s'y appliquent : si la colonne Sports d'un adhérent liste ses sports, `len($Sports)` les compte et `SUM($Sports.Tarif)` additionne leurs tarifs.

:::plus-loin Les tables récapitulatives
Pour compter ou additionner par groupe sans écrire de formule, Grist propose les tables récapitulatives. Vous les verrez dans la partie 4. Savoir écrire `lookupRecords` reste utile pour tout ce qu'elles ne font pas.
:::

## À retenir

:::retenir
- `$Sport.Tarif` suit une référence et lit une colonne de la ligne liée.
- `Adherents.lookupRecords(Sport=$id)` retrouve toutes les lignes qui pointent vers la ligne en cours.
- `len(…)` compte ces lignes ; `SUM(….Paye)` additionne une de leurs colonnes.
- `lookupOne` retrouve une seule ligne ; `len` et `SUM` marchent aussi sur une colonne Référence multiple.
:::

::quiz
