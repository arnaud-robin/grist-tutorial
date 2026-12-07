---
titre: L'interface
objectifs:
  - vous repérer dans un document Grist
  - passer d'une page à l'autre et ouvrir une fiche
  - ouvrir le panneau de création et les données source
duree: 20
prerequis: [1-3-modeliser]
bacASable: relais-sport-texte
---

## Bienvenue dans Grist

À droite de ce texte, un vrai Grist tourne dans votre navigateur. Il contient le [[document]] du Relais Sportif : deux tables, les sports et les adhérents. Rien de ce que vous y faites n'est envoyé ailleurs, et le bouton **Remettre à zéro**, en haut du panneau, le remet dans son état de départ. Vous pouvez donc tout essayer.

Ce chapitre est une visite guidée. Chaque bouton **Montrer dans Grist** surligne l'élément dont on parle.

::capture{interface-ensemble alt="Le document du Relais Sportif dans Grist. Encadrés : le bouton Ajouter et la liste des pages (Sports, Adherents) à gauche, le lien Données source dans les outils, et l’icône du panneau de création en haut à droite. Au centre, la vue de la table Adherents."}

## L'accueil et les documents

Sur l'instance Grist de votre administration, vous arrivez d'abord sur l'**accueil** : la liste de vos documents, rangés dans des **espaces de travail**. Un document, c'est un fichier Grist : il réunit des tables reliées entre elles et les pages qui les présentent. On en crée un par sujet de travail : le suivi des demandes, l'inventaire du matériel, les inscriptions du club.

Ici, l'accueil n'existe pas : le cours ouvre directement le document dont vous avez besoin.

## Les pages, à gauche

La colonne de gauche liste les [[pages]] du document. Une page est un écran : elle peut montrer une table, ou plusieurs tables côte à côte. Cliquez sur un nom pour changer de page.

::repere{cible="liste-pages" texte="La liste des pages du document"}

Au-dessus, le bouton vert **Ajouter** crée une nouvelle table, une nouvelle page ou une vue. En dessous, la rubrique **Outils** donne accès aux [[données source]], à l'**historique du document** et aux **paramètres**.

::repere{cible="bouton-nouveau" texte="Le bouton Ajouter : tables, pages et vues" bouton="Montrer le bouton Ajouter"}

:::essayez interface-page-sports
Dans Grist, cliquez sur la page **Sports** dans la liste de gauche.
:::

## Les vues, au centre

Au centre, la page montre une ou plusieurs [[vues]]. Une vue présente les données d'une table d'une certaine façon : en **table** (une grille de lignes et de colonnes), en **fiche**, en **graphique**… Son titre, en petites majuscules, est écrit au-dessus d'elle.

Pour l'instant, chaque page n'a qu'une vue, de type table. Vous en ajouterez d'autres en partie 4.

::repere{cible="vue:Adherents" texte="La vue de la table Adherents, sur la page Adherents" bouton="Montrer la vue"}

## La fiche d'un enregistrement

Quand une table a beaucoup de colonnes, une ligne devient difficile à lire. La [[fiche]] affiche un seul enregistrement, ses champs les uns sous les autres, comme une fiche cartonnée.

Pour l'ouvrir, cliquez sur une cellule de la ligne, puis appuyez sur la touche `Espace`. Vous pouvez aussi faire un clic droit sur le numéro de la ligne, puis **Voir en fiche**. `Échap` referme la fiche.

:::essayez interface-fiche
Revenez sur la page **Adherents**, cliquez sur une cellule de la ligne de Marie, puis appuyez sur `Espace`. Fermez ensuite la fiche avec `Échap`.
:::

## Le panneau de création, à droite

Le [[panneau de création]] règle tout ce qui ne se voit pas dans les cellules : le type d'une colonne, sa formule, l'apparence de la vue. Il s'ouvre et se ferme avec l'icône tout en haut à droite de Grist.

::repere{cible="ouvrir-panneau-creation" texte="Cette icône ouvre et ferme le panneau de création" bouton="Montrer l'icône"}

Il a deux onglets : **Table**, pour la vue sélectionnée, et **Colonne**, pour la colonne où se trouve le curseur.

:::essayez interface-panneau
Ouvrez le panneau de création avec l'icône en haut à droite de Grist.
:::

::capture{interface-panneau-creation alt="Le panneau de création ouvert sur l'onglet Colonne de la colonne Nom : son nom, la nature de la colonne (colonne de données) et son type, Texte."}

## Les données source

Une page ne montre pas forcément toutes les colonnes d'une table, ni toutes ses lignes : on peut masquer, filtrer. Les [[données source]] montrent la vérité brute : la liste de **toutes** les tables du document, avec leur nombre de lignes. Un clic sur une table l'ouvre en entier.

C'est l'endroit où vérifier qu'une table existe bien, même si aucune page ne l'affiche, ou pour retrouver une colonne masquée.

:::essayez interface-donnees-source
Dans la rubrique **Outils**, à gauche, cliquez sur **Données source**. Regardez combien de lignes compte chaque table, puis revenez à une page.
:::

## Saisir dans une cellule

Grist se manie comme un tableur. Les flèches du clavier déplacent le curseur d'une cellule à l'autre. Tapez directement sur une cellule pour remplacer sa valeur, puis `Entrée` pour valider. Pour corriger une valeur sans tout retaper, appuyez d'abord sur `Entrée` : le curseur se place dans la cellule. `Échap` abandonne la saisie.

## Annuler et retrouver

En haut, les flèches **Annuler** et **Rétablir** défont et refont vos dernières actions. Au clavier, `Ctrl` + `Z` annule : rien n'est perdu, essayez sans crainte. La loupe (`Ctrl` + `F`) cherche un mot dans tout le document. Et l'**historique du document**, dans les outils, garde la trace de chaque modification.

::repere{cible="annuler" texte="Annuler la dernière action" bouton="Montrer Annuler"}

## À retenir

:::retenir
- Un **document** réunit des tables reliées et les **pages** qui les présentent ; les pages sont listées à gauche.
- Une page contient une ou plusieurs **vues** ; la **fiche** affiche un seul enregistrement (touche `Espace`).
- Le **panneau de création**, à droite, règle les colonnes (onglet Colonne) et les vues (onglet Table).
- Les **données source** listent toutes les tables, avec toutes leurs lignes.
- Quatre touches suffisent pour commencer : `Entrée` pour modifier une cellule, `Échap` pour abandonner, `Ctrl` + `Z` pour annuler, les flèches pour se déplacer.
:::

::quiz
