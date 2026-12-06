---
titre: Réparer une formule
objectifs:
  - ouvrir et lire le message d'une erreur de formule
  - reconnaître #TypeError, #AttributeError et #NameError
  - éviter les pièges classiques des formules
duree: 30
prerequis: [3-5-relations]
bacASable: p3-reparer
---

## Une erreur n'est pas une panne

Tôt ou tard, une de vos formules affichera une [[erreur de formule]] : un mot qui commence par **#**, comme `#TypeError`, à la place du résultat. Pas d'inquiétude : rien n'est cassé dans le document. Grist vous dit simplement qu'il n'a pas pu faire le calcul, et pourquoi.

Une erreur peut toucher toute la colonne, ou seulement quelques lignes. Dans ce cas, comparez une ligne en erreur à une ligne qui fonctionne : souvent, une cellule vide ou une valeur inattendue fait la différence.

::capture{cellules-erreur alt="La table Adherents avec trois colonnes en erreur : Fiche affiche #TypeError, Horaire du cours affiche #AttributeError, Nom complet affiche #NameError, sur toutes les lignes."}

## Lire une erreur

Pour lire le message, cliquez sur une cellule en erreur et appuyez sur `Entrée` : l'éditeur de formule s'ouvre, avec le message en rouge sous la formule.

::capture{message-erreur alt="L'éditeur de formule ouvert sur la colonne Fiche : sous la formule, un cadre rouge affiche « TypeError : can only concatenate str (not int) to str », suivi d'une explication en anglais."}

Le message est en anglais, mais sa **première ligne** suffit presque toujours :

1. le **nom de l'erreur** (TypeError, NameError…) dit quelle sorte de problème ;
2. la **suite** dit sur quoi il porte : un nom, une colonne, deux types de valeurs.

En dessous, Grist ajoute souvent une explication et une suggestion (« Perhaps you should have written… »). Elle vaut la peine d'être lue.

:::essayez lire-erreur
Dans la table **Adherents**, cliquez sur une cellule de la colonne **Fiche**, appuyez sur `Entrée` et lisez le message. Appuyez sur `Échap` pour refermer sans rien changer.
:::

## Trois erreurs à connaître

| Erreur | Ce qu'elle veut dire | Exemple de message | Que faire |
|---|---|---|---|
| **#TypeError** | deux valeurs de types incompatibles | `can only concatenate str (not "int") to str` | transformer le nombre en texte avec `str()`, ou la date avec `DATEADD` |
| **#AttributeError** | une colonne qui n'existe pas, après un point | `Table 'Sports' has no column 'Horaires'` | vérifier l'orthographe exacte de la colonne |
| **#NameError** | un nom que Python ne connaît pas | `name 'Nom' is not defined` | ajouter le `$` oublié, vérifier une fonction mal écrite (`today()` au lieu de `TODAY()`) |

Une quatrième, **#SyntaxError**, signale une formule mal écrite : une parenthèse ou un guillemet qui manque, un `if` sans `else`, un seul `=` pour comparer.

:::pourquoi Les majuscules comptent
Pour Python, `Horaire`, `horaire` et `Horaires` sont trois noms différents. Grist est tolérant partout ailleurs, mais pas dans les formules : recopiez les identifiants exacts, ou choisissez-les dans la liste que propose l'éditeur.
:::

## Les pièges classiques

- **Oublier le `=`** au début : la formule est enregistrée comme du texte.
- **Oublier le `$`** devant une colonne : #NameError.
- **Mettre des guillemets autour d'une colonne** : `"$Tarif"` est un texte, pas le tarif.
- **Oublier les parenthèses** d'une fonction : `TODAY` au lieu de `TODAY()`.
- **Oublier la cellule vide** : un calcul sur une date vide échoue. Ajoutez `if $Date else None`.
- **Mélanger texte et nombre** : `"Tarif : " + str($Tarif)`.

## À vous de réparer

Trois colonnes de la table Adherents sont en erreur. Lisez chaque message, puis corrigez la formule dans l'éditeur.

::exercice{reparer-formules}

## À retenir

:::retenir
- Une erreur en **#** n'abîme rien : elle dit seulement que le calcul n'a pas pu se faire.
- `Entrée` sur la cellule ouvre le message : lisez sa première ligne.
- **#TypeError** : types incompatibles ; **#AttributeError** : colonne inconnue après un point ; **#NameError** : nom inconnu, souvent un `$` oublié.
- **#SyntaxError** : parenthèse, guillemet ou `else` manquant.
:::

::quiz
