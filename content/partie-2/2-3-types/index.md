---
titre: Les types de colonnes
objectifs:
  - choisir le bon type pour chaque colonne
  - convertir une colonne sans perdre de valeurs
  - remplacer des saisies libres par une liste de choix
duree: 40
prerequis: [2-2-tables-colonnes]
bacASable: p12-adherents-texte
---

## Le type, c'est ce que la colonne accepte

Chaque colonne a un [[type de colonne]]. Il dit à Grist ce que contiennent ses cellules : du texte, des nombres, des dates… et donc ce qu'il peut en faire. On additionne des nombres, on trie des dates par ordre chronologique, on compte des cases cochées.

Dans un tableur, on peut taper « 120 € » dans une cellule et 120 dans la suivante. Le total est faux, et personne ne s'en aperçoit. Dans Grist, une colonne **Numérique** n'accepte que des nombres : « 120 € » s'affiche en rouge, tout de suite.

Le type se règle dans le [[panneau de création]], onglet **Colonne**, rubrique **Type de colonne**.

::capture{types-liste-types alt="Le panneau de création, onglet Colonne : la liste des types est ouverte, de Texte à Pièce jointe, en passant par Numérique, Entier, Booléen, Date, Choix unique, Choix multiple et Référence."}

:::essayez types-valeur-refusee
Dans la page **Sports**, tapez « beaucoup » dans une cellule de la colonne **Places**, puis `Entrée`. La cellule s'affiche en rouge : la colonne est de type Entier, elle attend un nombre. Annulez ensuite avec `Ctrl` + `Z`.
:::

## Les types de base

| Type | Pour… | Exemple au Relais Sportif |
|---|---|---|
| **Texte** | des mots, des noms, des codes | Nom, Prénom, E-mail, Horaire |
| **Numérique** | des nombres avec décimales, des montants | Tarif (120,50 €) |
| **Entier** | des nombres sans décimale, des quantités | Places (20) |
| **Date** | un jour | Date de naissance |
| **Date et heure** | un instant précis | Heure d'arrivée à une séance |
| **Booléen** | oui ou non, une case à cocher | Réglé |
| **Choix unique** | une valeur parmi une liste | Niveau : Débutant ou Confirmé |
| **Choix multiple** | plusieurs valeurs d'une liste | Jours de disponibilité |
| **Pièce jointe** | des fichiers | Certificat médical |

Le type **Référence**, qui relie deux tables, a son propre chapitre : c'est le suivant.

:::attention Un numéro de téléphone n'est pas un nombre
« 06 12 34 56 78 » se met en **Texte**. En Numérique, Grist ne comprendrait pas les espaces, et « 0612345678 » perdrait son zéro du début. Même chose pour un code postal ou un numéro de dossier : on ne fait jamais de calcul dessus.
:::

## Numérique et Entier

**Numérique** accepte les décimales : c'est le type des montants, des tarifs, des poids. **Entier** n'accepte que des nombres ronds : un nombre de places, d'adhérents, de séances.

Le format d'affichage (le symbole €, le nombre de décimales) se règle dans le panneau, sous le type. Il ne change pas la valeur : la cellule contient 120, elle affiche « 120,00 € ». Ne tapez donc jamais le symbole € vous-même.

## Date

Une colonne **Date** contient de vraies dates : Grist sait les trier, les filtrer par mois, calculer un âge ou un délai (chapitre 3.3). Une date tapée dans une colonne Texte n'est qu'une suite de caractères : « 02/11/2010 » viendrait avant « 14/03/2012 » dans un tri, mais aussi avant « 03/01/1990 »…

Pour saisir la date du jour, `Ctrl` + `;` la tape pour vous.

**Date et heure** ajoute l'heure. Ne l'utilisez que si l'heure compte vraiment : pour une date de naissance ou une date d'inscription, **Date** suffit.

## Booléen : la case à cocher

Le type **Booléen** n'a que deux valeurs, vrai ou faux. Grist l'affiche comme une case à cocher : on la coche ou la décoche d'un clic, ou avec `Entrée` au clavier. C'est le type idéal pour « Réglé », « Certificat fourni », « Présent ».

:::pourquoi Plutôt qu'une colonne « oui / non »
Avec du texte, on trouve vite « oui », « Oui », « OK », « x » et « payé ». Une case à cocher n'a que deux états : impossible de se tromper, et Grist compte les cases cochées sans hésiter.
:::

## Convertir une colonne

Changer le type d'une colonne qui contient déjà des valeurs, c'est une [[conversion de type]]. Grist convertit chaque cellule : « 14/03/2012 » devient une vraie date, « 90 » devient le nombre 90.

1. Cliquez sur une cellule de la colonne.
2. Dans le panneau de création, onglet **Colonne**, choisissez le nouveau **Type de colonne**.
3. Grist montre le résultat : cliquez sur **Appliquer** pour le garder, ou **Annuler**.

Grist laisse en rouge les valeurs qu'il ne sait pas convertir. Rien n'est perdu : la valeur d'origine est toujours là, il suffit de la corriger.

::capture{types-cellules-rouges alt="La table Sports après la conversion de la colonne Tarif en Numérique : 90 est devenu un nombre, mais « 120 € », « 150,00 » et « 100 euros » sont restés tels quels, sur fond rouge."}

:::attention Après une conversion, regardez chaque valeur
Une valeur peut aussi être mal comprise sans devenir rouge. Une virgule, par exemple : selon les réglages, « 150,00 » peut devenir 15 000. Parcourez la colonne avant de passer à la suite.
:::

La secrétaire du club a collé la liste des adhérents depuis un tableur : tout est en texte. À vous de donner les bons types.

::exercice{table-adherents-types}

Le trésorier, lui, n'arrive pas à additionner les tarifs. Trouvez pourquoi, et réparez.

::exercice{tarif-en-texte}

## Choix unique et Choix multiple

Quand une colonne ne doit contenir que quelques valeurs connues à l'avance, une liste de choix évite les fautes de frappe. **Choix unique** : une seule valeur par cellule (le niveau d'un adhérent). **Choix multiple** : plusieurs valeurs possibles (ses jours de disponibilité).

Sous le type, la rubrique **Choix** montre la liste. Cliquez sur **Modifier** pour ajouter, renommer ou supprimer des choix. Une cellule dont la valeur n'est pas dans la liste s'affiche à part, pour qu'on la corrige.

Quand vous convertissez une colonne de texte en Choix unique, Grist crée un choix pour **chaque** valeur différente qu'il trouve : « Judo », « judo » et « JUDO » font trois choix. C'est le moment de faire le ménage.

::exercice{essais-choix}

:::pourquoi Choix ou nouvelle table ?
Une liste de choix suffit quand la valeur n'a pas d'autre information à porter : un niveau, un jour, un statut. Dès qu'elle a ses propres informations (un sport a un tarif, un horaire, des places), elle mérite sa propre table et une référence. C'est l'objet du chapitre suivant.
:::

## Pièce jointe

Le type **Pièce jointe** stocke des fichiers dans la cellule : un certificat médical, une photo, un justificatif. Un clic sur la cellule ouvre les fichiers. Pratique, mais les fichiers alourdissent le document : gardez-le pour des pièces utiles au suivi.

## À retenir

:::retenir
- Le **type** d'une colonne décide de ce qu'elle accepte et de ce qu'on peut calculer.
- Montants en **Numérique**, quantités en **Entier**, jours en **Date**, oui ou non en **Booléen** ; téléphones et codes en **Texte**.
- Une **conversion** garde les valeurs qu'elle ne comprend pas, en rouge : vérifiez toujours le résultat.
- Un **Choix unique** remplace la saisie libre quand les valeurs sont connues à l'avance.
:::

::quiz
