---
titre: Donnée ou formule
objectifs:
  - choisir entre une colonne de données et une colonne de formule
  - remplir une valeur automatiquement à la création d'une ligne
  - donner une valeur par défaut qui reste modifiable
duree: 30
prerequis: [3-3-texte-dates]
bacASable: p3-inscriptions
---

## Donnée ou formule ?

Chaque colonne de Grist est de l'une de ces deux natures :

- une [[colonne de données]] contient ce qu'on saisit : un nom, une date de naissance, une case cochée. Grist garde la valeur telle quelle ;
- une [[colonne de formule]] contient ce qu'on calcule : un tarif, un âge, un reste à payer. Grist recalcule la valeur dès qu'une donnée change, et on ne peut pas la modifier à la main.

La question à se poser : « cette valeur peut-elle se déduire des autres ? ». Si oui, c'est une formule. Si elle vient de l'extérieur (ce que dit l'adhérent, ce que décide le secrétariat), c'est une donnée.

Le panneau de création indique la nature de la colonne sélectionnée, sous **Nature de colonne**.

:::essayez nature-colonne
Dans la page **Sports**, cliquez sur une cellule de la colonne **Tarif**, puis ouvrez le panneau de création : sa nature est « Colonne formule ».
:::

## Convertir une formule en données

Parfois, on veut figer un résultat. Par exemple, garder le tarif payé par chaque adhérent cette année, même si le tarif du sport change l'an prochain.

Dans le panneau de création, le menu **Nature de colonne** d'une colonne formule propose **Convertir la colonne en données** : les valeurs calculées deviennent des valeurs saisies, qui ne bougeront plus. C'est le seul cas où l'on veut perdre la formule.

:::attention Une colonne de données ne suit plus
Une fois convertie, la colonne ne se met plus à jour. Si c'était une erreur, annulez tout de suite avec `Ctrl` + `Z`.
:::

## La formule d'initialisation

Entre les deux, il y a un cas très fréquent : une valeur qu'on veut **calculer une seule fois**, à la création de la ligne, puis laisser tranquille. La date d'inscription d'un adhérent, la date de réception d'un courrier en mairie.

Une formule de colonne ne convient pas : `TODAY()` changerait tous les jours, et toutes les dates d'inscription deviendraient celle d'aujourd'hui. Il faut une [[formule d'initialisation]] : une formule posée sur une **colonne de données**, que Grist applique seulement quand la ligne est créée.

Pour la définir : sélectionnez la colonne, puis dans le panneau de création, sous **Nature de colonne**, cliquez sur **Définir une formule d'initialisation**.

::capture{formule-initialisation alt="Le panneau de création de la colonne Date d'inscription : la nature reste « Colonne de données », la formule d'initialisation est TODAY(), et la case « Appliquer sur les nouvelles lignes uniquement » est cochée."}

::exercice{date-inscription-auto}

## Nouvelles lignes ou chaque modification

Sous la formule d'initialisation, deux cases règlent **quand** elle s'applique :

- **Appliquer sur les nouvelles lignes uniquement** : la valeur est donnée à la création, puis ne bouge plus. C'est le cas d'une date d'inscription ;
- **Réappliquer en cas de modification de la ligne** : la formule repart à chaque modification de la ligne. Avec `NOW()`, on obtient la date et l'heure de la dernière modification.

Enregistrer automatiquement le moment d'une création ou d'une modification s'appelle un [[horodatage]]. Le menu **+** des colonnes le propose tout prêt : **Raccourcis** › **Horodatage**, puis **Appliquer aux nouvelles lignes** ou **Appliquer lors des modifications de l'enregistrement**.

:::pourquoi Le tampon dateur du courrier
En mairie, le courrier reçu est tamponné à son arrivée : la date ne change plus ensuite. C'est une formule d'initialisation sur les nouvelles lignes. Le « vu le » qu'on met à jour à chaque relecture, c'est l'autre réglage.
:::

## Une valeur par défaut

Une formule d'initialisation peut aussi donner une **valeur fixe**. Avec la formule `"Nouveau"`, chaque adhérent créé arrive avec le statut « Nouveau ». Comme la colonne reste une colonne de données, le secrétariat peut ensuite le passer en « Actif » à la main.

```formule
"Nouveau"
---
`"Nouveau"` : un simple texte, entre guillemets : c'est la valeur donnée à chaque nouvelle ligne
```

::exercice{statut-nouveau}

## À retenir

:::retenir
- Ce qui se déduit des autres colonnes est une **formule** ; ce qui vient de l'extérieur est une **donnée**.
- Une **formule d'initialisation** remplit une colonne de données à la création de la ligne, puis laisse la valeur modifiable.
- `TODAY()` en formule d'initialisation donne la date de création ; `"Nouveau"` donne une valeur par défaut.
- « Réappliquer en cas de modification » refait le calcul à chaque modification : c'est l'horodatage de la dernière modification.
:::

::quiz
