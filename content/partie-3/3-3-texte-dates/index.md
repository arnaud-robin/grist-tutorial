---
titre: Texte et dates
objectifs:
  - assembler des textes et changer leur casse
  - calculer avec la date du jour, TODAY()
  - ajouter une durée à une date et mesurer l'écart entre deux dates
duree: 40
prerequis: [3-2-conditions]
bacASable: p3-dates
---

## Des textes et des dates

Les formules ne calculent pas que des montants. Au secrétariat d'une association comme d'une mairie, on assemble sans cesse des textes (« Bonjour Marie MARTIN ») et l'on compte avec des dates : un âge, une échéance, un délai de réponse.

La table Adherents du Relais Sportif a maintenant deux colonnes de type Date : **Date de naissance** et **Date d'inscription**. Nathan n'a pas encore donné sa date de naissance : sa cellule est vide.

Ce chapitre utilise des [[fonctions|fonction]] : des calculs tout prêts, appelés par leur nom suivi de parenthèses, comme `TODAY()`.

## Assembler du texte

Le signe `+` colle deux textes l'un à l'autre, tels quels. Les espaces s'écrivent donc entre guillemets :

```formule
"Bonjour " + $Prenom + " " + $Nom.upper()
---
`"Bonjour "` : un texte fixe, avec son espace à la fin
`+ $Prenom` : suivi du prénom de la ligne
`+ " "` : un espace
`$Nom.upper()` : le nom, mis en majuscules
```

Un texte a ses propres fonctions, qu'on écrit après un point :

| Pour… | Écrivez | Résultat |
|---|---|---|
| mettre en majuscules | `$Nom.upper()` | MARTIN |
| mettre en minuscules | `$Email.lower()` | marie.martin@exemple.fr |
| une majuscule au début de chaque mot | `$Nom.title()` | Martin |
| enlever les espaces autour | `$Nom.strip()` | Martin |

N'oubliez pas les parenthèses : sans elles, Python montre la fonction au lieu de l'appeler.

:::essayez majuscules
Dans la table **Adherents**, ajoutez une colonne avec la formule `$Nom.upper()`.
:::

:::attention Un nombre dans un texte
`"Tarif : " + $Sport.Tarif` provoque une erreur : on ne colle pas un nombre à un texte. Transformez d'abord le nombre en texte avec `str()` : `"Tarif : " + str($Sport.Tarif)`.
:::

::exercice{bonjour-adherent}

## Les dates

Pour Python, une date est une vraie date, pas un texte : on peut la comparer, lui ajouter une durée, ou compter les jours entre deux dates.

| Pour… | Écrivez |
|---|---|
| la date du jour | `TODAY()` |
| ajouter une durée | `DATEADD($Inscription, years=1)`, ou `months=6`, `days=15` |
| les années entières entre deux dates | `DATEDIF($Naissance, TODAY(), "Y")` |
| le nombre de jours entre deux dates | `(TODAY() - $Inscription).days` |
| l'année d'une date | `$Inscription.year` |

`TODAY()` change chaque jour : une formule qui l'utilise est recalculée tous les jours. C'est ce qui permet d'avoir un âge toujours juste :

```formule
DATEDIF($Naissance, TODAY(), "Y") if $Naissance else None
---
`DATEDIF($Naissance, TODAY(), "Y")` : le nombre d'années entières entre la naissance et aujourd'hui
`if $Naissance` : seulement si la date de naissance est remplie
`else None` : sinon, une cellule vide, plutôt qu'une erreur
```

:::essayez anciennete
Combien de jours depuis l'inscription ? Dans la table **Adherents**, ajoutez une colonne avec la formule `(TODAY() - $Inscription).days`.
:::

::exercice{age-adherent}

Pour une échéance, on ajoute une durée à une date avec `DATEADD`. Précisez toujours l'unité : `years=1`, `months=12` ou `days=365`. Un nombre seul, `DATEADD($Inscription, 1)`, ajoute un jour.

::exercice{fin-abonnement}

:::plus-loin Le format d'affichage
Une colonne de type **Date** affiche la date selon le format choisi dans le panneau de création (2027-09-02, 02/09/2027…). Le format ne change rien au calcul. Si votre formule donne une date, réglez le type de la colonne sur **Date** pour choisir ce format.
:::

## À retenir

:::retenir
- `+` assemble des textes, sans ajouter d'espace ; `str()` transforme un nombre en texte.
- `.upper()`, `.lower()`, `.title()` changent la casse : n'oubliez pas les parenthèses.
- `TODAY()` donne la date du jour : une formule qui l'utilise reste juste chaque jour.
- `DATEADD(date, years=1)` ajoute une durée ; `DATEDIF(debut, fin, "Y")` compte les années ; `(fin - debut).days` compte les jours.
:::

::quiz
