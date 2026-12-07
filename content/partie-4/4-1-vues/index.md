---
titre: Les vues
objectifs:
  - reconnaître les types de vues (table, fiche, liste de fiches, graphique)
  - ajouter une vue à une page
  - comprendre qu'une vue montre les données sans les recopier
duree: 30
prerequis: [2-4-references]
bacASable: p4-club
---

## Une page, plusieurs vues

Jusqu'ici, chaque [[page]] du Relais Sportif montrait une seule table. Mais une page peut contenir plusieurs **[[vues|vue]]** : une vue est une façon de présenter les données d'une table.

La table Adherents existe une seule fois dans le document. Elle peut pourtant apparaître sous forme de tableau sur une page, de fiche sur une autre, de graphique sur une troisième. Chaque vue est une **fenêtre** sur les mêmes données : rien n'est recopié.

:::pourquoi C'est comme un dossier et ses présentations
Le dossier d'un usager est rangé une seule fois. L'accueil le consulte à l'écran, le service l'imprime en fiche, la direction le voit dans un tableau de bord. Si l'adresse change, elle change partout, parce qu'il n'y a qu'un dossier.
:::

Dans le Grist à droite, le document du club a deux pages, **Sports** et **Adherents**. Les adhérents ont maintenant une case **Payé** et une colonne **Reste à payer**, calculée par une formule (partie 3).

## Les types de vues

Quand vous ajoutez une vue, Grist vous propose plusieurs types :

| Type | Ce qu'il montre | Pour quoi faire |
|---|---|---|
| **Table** | Les lignes et les colonnes, comme un tableur | Parcourir, saisir vite, trier |
| **Fiche** | Un seul enregistrement, ses champs les uns sous les autres | Lire ou modifier un adhérent en entier |
| **Liste de fiches** | Toutes les fiches, les unes sous les autres | Feuilleter, imprimer des fiches |
| **Graphique** | Des barres, des courbes, des secteurs | Voir des chiffres d'un coup d'œil (chapitre 4.4) |
| **Formulaire** | Un questionnaire qui ajoute des lignes | Collecter des inscriptions (chapitre 4.5) |

Une [[fiche]] est pratique quand une table a beaucoup de colonnes : plus besoin de faire défiler vers la droite.

:::essayez voir-en-fiche
Dans la table des adhérents, cliquez sur le prénom de Paul, puis appuyez sur la **barre d'espace** : la fiche de Paul s'ouvre par-dessus la table (c'est « Voir en fiche », dans le menu de la ligne). Appuyez sur Échap pour la fermer.
:::

## Ajouter une vue à une page

Le bouton **Ajouter**, en haut à gauche, propose deux entrées :

- **Ajouter une page** : une nouvelle page, avec une première vue ;
- **Ajouter une vue à la page** : une vue de plus, sur la page où vous êtes.

::repere{cible="bouton-nouveau" texte="Le bouton Ajouter : pages, vues, tables et import"}

Dans les deux cas, la fenêtre **Choisir la vue** s'ouvre. À gauche, vous choisissez le type de vue ; à droite, les **données source**, c'est-à-dire la table à montrer.

::capture{choisir-la-vue alt="La fenêtre Choisir la vue : à gauche les types (Table, Fiche, Liste de fiches, Formulaire, Graphique, Personnalisée), à droite les données source (Nouvelle Table, Adherents, Sports), en bas le bouton Ajouter à la page."}

En bas, **Sélectionné par** permet de relier la nouvelle vue à une vue déjà sur la page : une fiche qui suit la ligne choisie dans la table, par exemple. Nous y reviendrons au chapitre [Lier des vues](#/chapitre/4-3-lier-vues).

::exercice{vue-fiche-adherents}

::capture{fiche-adherents alt="La page Adherents avec deux vues : à gauche la table des adhérents, à droite la fiche de l'adhérent sélectionné, avec son nom, son prénom, son e-mail, son sport, la case Payé et le reste à payer."}

## Les mêmes données, partout

Une vue ne contient aucune donnée : elle montre celles de la table. Si vous modifiez l'e-mail de Paul dans la fiche, la table le montre aussitôt, et toutes les autres vues aussi.

:::essayez modifier-dans-la-fiche
La page Adherents a maintenant une table et une fiche. Cliquez sur Paul dans la table, puis, dans la **fiche**, changez son e-mail en **paul.durand@mairie.fr**. Regardez la table : la cellule a changé.
:::

Supprimer une vue ne supprime donc pas de données : les lignes restent dans la table, visibles dans les autres vues et dans les [[données source]]. Pour supprimer une vue : menu **…** en haut à droite de la vue › **Supprimer la vue**.

:::attention Supprimer une vue ou une table
« Supprimer la vue » retire une fenêtre. Supprimer une **table** (dans Données source) efface ses données. Ne confondez pas les deux.
:::

## Régler une vue

Chaque vue a ses propres réglages, dans le [[panneau de création]], onglet **Vue** : son titre, les colonnes affichées ou masquées, l'ordre des champs d'une fiche. Le bouton **Modifier la vue** permet de changer son type ou sa table, sans rien perdre.

Masquer une colonne dans une vue ne la supprime pas : elle reste dans la table et dans les autres vues. C'est utile pour une vue de consultation qui n'a pas besoin de tout montrer.

## À retenir

:::retenir
- Une **vue** présente les données d'une table ; une page peut en contenir plusieurs.
- Les types : **Table**, **Fiche** (un enregistrement), **Liste de fiches**, **Graphique**, **Formulaire**.
- **Ajouter › Ajouter une vue à la page**, puis le type et les données source.
- Une vue ne recopie rien : une modification faite dans une vue se voit dans toutes les autres. Supprimer une vue ne supprime aucune donnée.
:::

::quiz
