---
titre: Conditions et cellules vides
objectifs:
  - donner un résultat différent selon une condition, avec if et else
  - combiner des conditions avec and, or et not
  - traiter une cellule vide (None) sans erreur
duree: 40
prerequis: [3-1-premiere-formule]
bacASable: p3-reglements
---

## Une formule qui décide

Une formule ne fait pas que des calculs. Elle peut aussi **décider** : afficher « Payé » ou « À payer », appliquer un tarif réduit ou non, signaler un dossier incomplet.

Au Relais Sportif, la table Adherents s'est enrichie. Elle contient maintenant :

- **Tarif** : le tarif du sport de l'adhérent (la formule `$Sport.Tarif`) ;
- **Réglé** : une case à cocher, que le trésorier coche quand l'adhérent a payé ;
- **Étudiant** : une case à cocher ;
- **Certificat médical** : la date du certificat, vide s'il n'a pas été fourni.

Les règles du club sont simples, et vous les connaissez : un adhérent qui a réglé ne doit plus rien, un étudiant paie moitié prix. Ce chapitre vous apprend à les écrire.

## Si, sinon : if et else

Pour donner une valeur ou une autre selon une [[condition]], on écrit en Python :

```formule
0 if $Regle else $Tarif
---
`0` : la valeur donnée si la condition est vraie
`if $Regle` : la condition, ici « la case Réglé est cochée »
`else $Tarif` : la valeur donnée sinon, ici le tarif
```

Lisez-la comme une phrase : « 0 si l'adhérent a réglé, sinon son tarif ». L'ordre surprend un peu au début : la valeur « si vrai » vient **avant** le `if`.

Les textes s'écrivent entre guillemets droits :

```formule
"Payé" if $Regle else "À payer"
```

:::attention Le else est obligatoire
Écrite sur une ligne, la condition a toujours son `else`. Sans lui, Grist affiche **#SyntaxError** : Python ne comprend pas la formule.
:::

::exercice{reste-a-payer}

## Les cases à cocher et les comparaisons

Une case à cocher contient un [[booléen]] : **True** (vrai, cochée) ou **False** (faux, décochée). C'est pourquoi `$Regle` peut servir directement de condition.

Une comparaison donne aussi True ou False :

| Pour tester… | Écrivez |
|---|---|
| plus grand, plus petit | `$Tarif > 100`, `$Places < 5` |
| au moins, au plus | `$Tarif >= 100`, `$Places <= 5` |
| égal | `$Sport.Nom == "Judo"` (deux signes =) |
| différent | `$Sport.Nom != "Judo"` |

:::essayez comparaison
Dans la table **Adherents**, ajoutez une colonne avec la formule `$Tarif > 100`. Grist affiche true ou false pour chaque adhérent.
:::

## Et, ou, non : and, or, not

Pour combiner plusieurs conditions :

- `and` : les deux doivent être vraies. `$Regle and $Etudiant` vaut True pour un étudiant qui a réglé.
- `or` : une seule suffit. `$Etudiant or $Tarif < 100` vaut True pour les étudiants, et pour tous ceux dont le tarif est inférieur à 100 €.
- `not` : le contraire. `not $Regle` vaut True pour ceux qui n'ont pas réglé.

```formule
$Tarif / 2 if $Etudiant else $Tarif
---
`$Tarif / 2` : la moitié du tarif…
`if $Etudiant` : …si la case Étudiant est cochée
`else $Tarif` : le tarif normal sinon
```

## La cellule vide : None

Une cellule vide n'est pas toujours « rien ». Pour une date jamais saisie, Python voit la valeur [[None]]. Pour un texte vide, il voit `""`, un texte sans caractère.

Pour tester une date vide, écrivez `is None` :

```formule
"Manquant" if $Certificat is None else "Fourni"
---
`$Certificat is None` : vrai si la date du certificat est vide
`"Manquant"` : le texte affiché dans ce cas
```

Le contraire s'écrit `is not None`. Et dans une condition, une cellule vide compte comme fausse : `if $Email` est vrai seulement si l'e-mail est rempli.

:::attention Une cellule vide dans un calcul
Un calcul sur une date vide provoque souvent une erreur (#TypeError). Testez d'abord si la cellule est remplie, puis calculez : `… if $Certificat else None`. Vous le ferez au chapitre suivant pour l'âge des adhérents.
:::

## Cinq formules courtes

Voici cinq résultats : à vous d'écrire les formules. Elles tiennent chacune sur une ligne.

::exercice{serie-conditions}

## À retenir

:::retenir
- `valeur_si_vrai if condition else valeur_si_faux` : le `else` est obligatoire.
- Une case à cocher vaut **True** ou **False** et sert directement de condition.
- On compare avec `>`, `<`, `>=`, `<=`, `==` (deux signes =) et `!=` ; on combine avec `and`, `or`, `not`.
- Une date vide vaut **None** : testez-la avec `is None` avant de calculer.
:::

::quiz
