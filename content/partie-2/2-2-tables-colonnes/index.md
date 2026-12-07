---
titre: Tables et colonnes
objectifs:
  - créer une table et lui donner un nom
  - ajouter, renommer et masquer des colonnes
  - construire la table des sports du Relais Sportif
duree: 30
prerequis: [2-1-interface]
bacASable: p12-nouveau-document
---

## Un document neuf

Un nouveau [[document]] Grist n'est jamais tout à fait vide : il contient une [[table]], **Table1**, avec trois [[colonnes]] nommées **A**, **B** et **C**. Ce sont des noms provisoires. Votre premier travail est de leur donner un sens.

C'est ce que vous voyez à droite : le document du Relais Sportif, tout juste créé. Au chapitre 1.3, vous avez dessiné sa structure sur le papier. Il est temps de la construire, une table après l'autre, en commençant par les sports.

:::pourquoi Des noms qui parlent
Dans un tableur, on se repère avec « la colonne C ». Dans une base de données, on écrit « le Tarif ». Ces noms servent partout : dans les formules, les filtres, les formulaires. Un bon nom dit ce que contient la colonne, sans abréviation obscure.
:::

## Créer une table

Une table, c'est un sujet. Pour en ajouter une, cliquez sur le bouton vert **Ajouter**, en haut à gauche, puis sur **Ajouter une table vide**. Grist crée la table, avec ses colonnes A, B et C, et une [[page]] du même nom dans la liste de gauche.

::repere{cible="bouton-nouveau" texte="Le bouton Ajouter : il crée des tables, des pages et des vues" bouton="Montrer le bouton Ajouter"}

:::essayez tables-creer
Dans Grist, à droite, cliquez sur **Ajouter**, puis **Ajouter une table vide**. Une page **Table2** apparaît à gauche.
:::

:::attention Une table vide n'est pas une feuille de calcul
Ne créez pas une table par mois ou par sport : « Judo 2026 », « Tennis 2026 »… Une table regroupe **toutes** les lignes d'un même sujet. Pour ne voir que le judo, on filtre ; c'est l'objet de la partie 4.
:::

## Renommer une table

Le nom d'une table se change depuis le titre de sa [[vue]], écrit en majuscules au-dessus des colonnes (**TABLE1**). Cliquez dessus : une petite fenêtre s'ouvre, avec deux champs.

- **Nom de la table** : le nom de la table elle-même, celui que les formules utiliseront.
- **Titre de la vue** : un titre d'affichage, facultatif, pour cette vue seulement.

Tapez le nouveau nom dans **Nom de la table**, puis cliquez sur **Enregistrer**. La page de gauche prend le même nom.

::capture{tables-renommer-table alt="La fenêtre ouverte par un clic sur le titre de la vue TABLE1 : le champ Nom de la table, le champ Titre de la vue et le bouton Enregistrer."}

:::attention Pas d'espace ni d'accent dans le nom de la table
Grist transforme le nom de la table en identifiant : « Adhérents du club » devient « Adherents_du_club ». Préférez un nom court, au pluriel : **Sports**, **Adherents**, **Inscriptions**.
:::

## Ajouter et renommer des colonnes

Pour **renommer** une colonne, double-cliquez sur son en-tête, tapez le nouveau nom et validez avec `Entrée`.

Pour **ajouter** une colonne, cliquez sur le **+** à droite des en-têtes, puis sur **Ajouter une colonne**. Grist vous demande aussitôt son nom. Vous pouvez aussi insérer une colonne à un endroit précis : clic droit sur un en-tête, puis **Insérer une colonne à gauche** ou **à droite**.

::repere{cible="ajout-colonne" texte="Le + ajoute une colonne à la table" bouton="Montrer le +"}

Au clavier, `Alt` + `=` insère une colonne à droite de celle du curseur (`Alt` + `Maj` + `=` à gauche) et place directement le curseur sur son nom. `Contrôle` + `M` renomme la colonne du curseur ; sur Mac aussi, c'est bien la touche Contrôle, pas `⌘`.

## Ajouter et supprimer des lignes

Pour ajouter une ligne, tapez simplement dans la dernière ligne, vide, de la table : Grist en ajoute une nouvelle dessous. Pour insérer une ligne ailleurs, faites un clic droit sur son numéro, ou utilisez le clavier :

| Pour… | Tapez |
|---|---|
| insérer une ligne sous le curseur | `Ctrl` + `Entrée` |
| insérer une ligne au-dessus | `Ctrl` + `Maj` + `Entrée` |
| dupliquer la ligne | `Ctrl` + `Maj` + `D` |
| supprimer la ligne | `Ctrl` + `Suppr`, puis `Entrée` pour confirmer |

Dès que vous tapez des valeurs, Grist devine le [[type de colonne]] : des nombres pour le tarif, du texte pour l'horaire. Vous apprendrez à choisir ce type vous-même au chapitre suivant.

À vous de construire la table des sports, étape par étape.

::exercice{table-sports}

## Masquer une colonne

Une colonne utile aux comptes n'intéresse pas forcément l'accueil. Plutôt que de la supprimer, vous pouvez la **masquer** : survolez son en-tête, ouvrez le petit menu (la flèche à droite du nom), puis choisissez **Masquer la colonne**.

::capture{tables-masquer-colonne alt="Le menu d'une colonne ouvert, avec les choix Renommer la colonne, Masquer la colonne et Supprimer la colonne."}

Au clavier : `Alt` + `Maj` + `-` masque la colonne du curseur.

Masquer ne retire la colonne que de **cette vue**. La colonne et ses valeurs restent dans la table : on les retrouve dans les [[données source]], et on peut les réafficher depuis le [[panneau de création]] : onglet **Table**, puis **Vue**, rubrique **Colonnes cachées**.

:::essayez tables-masquer
Cliquez d'abord sur **Préparer Grist pour cet essai**. Dans la table Adherents, masquez la colonne **E-mail** : menu de la colonne › **Masquer la colonne**.
:::

:::attention Masquer ou supprimer
**Supprimer la colonne** efface la colonne et toutes ses valeurs, pour toutes les vues. Si vous voulez seulement alléger l'affichage, masquez. Au clavier, `Alt` + `-` supprime la colonne du curseur. En cas d'erreur, `Ctrl` + `Z` annule.
:::

## À retenir

:::retenir
- Un nouveau document contient **Table1**, avec des colonnes **A**, **B**, **C** : renommez-les tout de suite.
- **Ajouter** › **Ajouter une table vide** crée une table et sa page.
- On renomme une table en cliquant sur le **titre de la vue** (Nom de la table), une colonne en double-cliquant sur son **en-tête**.
- **Masquer** une colonne la retire de la vue seulement ; **supprimer** l'efface de la table.
:::

::quiz
