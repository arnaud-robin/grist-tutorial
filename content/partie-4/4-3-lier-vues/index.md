---
titre: Lier des vues
objectifs:
  - relier deux vues d'une même page avec « Sélectionné par »
  - construire une page maître-détail
duree: 25
prerequis: [4-1-vues, 2-4-references]
bacASable: p4-club
---

## Une page maître-détail

Les professeurs du club posent toujours la même question : « Qui est inscrit dans mon cours ? ». On pourrait faire une page filtrée par sport : une pour le judo, une pour le tennis… Quatre pages, et une de plus à chaque nouveau sport.

Il y a mieux : une [[page maître-détail]]. À gauche, la liste des sports (le **maître**). À côté, les adhérents (le **détail**). Quand on clique sur un sport, la vue des adhérents ne montre que ceux de ce sport. Une seule page, pour tous les sports, présents et à venir.

:::pourquoi C'est le classeur et ses intercalaires
Dans un classeur, on ouvre l'intercalaire « Judo » et on voit les fiches des judokas. Ici, cliquer sur un sport, c'est ouvrir son intercalaire.
:::

## Sélectionné par

Le réglage qui relie deux vues s'appelle [[Sélectionné par|sélectionné par]]. On le règle :

- en ajoutant la vue : en bas de la fenêtre **Choisir la vue**, liste **Sélectionné par** ;
- ou plus tard : cliquez sur la vue, puis panneau de création › onglet **Vue** › **Données source** › **Sélectionner par**.

::capture{selectionne-par alt="Une page avec la table des sports et la table des adhérents. Tennis est sélectionné : la table des adhérents ne montre que Paul et Nathan. Dans le panneau de création, onglet Données source, Sélectionner par vaut SPORTS."}

Grist sait relier les adhérents aux sports parce que la colonne **Sport** des adhérents est une [[référence]] vers la table Sports (chapitre 2.4). Sans référence, pas de liaison possible : c'est une raison de plus de bien relier ses tables.

Le panneau affiche aussi, en anglais dans cette version, « Link applies filter : Sport = Tennis ». C'est exactement ce que fait la liaison : un filtre automatique, qui change à chaque clic.

:::essayez choisir-un-sport
Dans le Grist à droite, une page **Sports et adhérents** est prête. Cliquez sur **Yoga** dans la table des sports : la table des adhérents ne montre plus que Lucas.
:::

:::attention Le sens compte
C'est la vue du **détail** (les adhérents) qui est « Sélectionnée par » la vue du **maître** (les sports). Dans l'autre sens, cliquer sur un adhérent sélectionnerait son sport : utile parfois, mais ce n'est pas une page maître-détail.
:::

## Construire la page

1. **Ajouter** › **Ajouter une page** › Table, données **Sports**.
2. Sur cette page, **Ajouter** › **Ajouter une vue à la page** › Table, données **Adherents**, **Sélectionné par** : **SPORTS**.
3. Renommez la page.

Les deux vues doivent être sur la **même page** : une vue ne peut suivre qu'une vue de sa page.

::exercice{page-sports-adherents}

## Une fiche qui suit une table

La liaison marche aussi entre deux vues de la même table : au chapitre 4.1, la fiche des adhérents était « Sélectionnée par » la table des adhérents, et montrait la ligne choisie. On peut combiner : sports › adhérents du sport › fiche de l'adhérent choisi. Trois vues, une page, aucune donnée recopiée.

## À retenir

:::retenir
- **Sélectionné par** relie une vue à une autre vue de la même page.
- Dans une page **maître-détail**, la vue du détail (les adhérents) suit la ligne choisie dans la vue du maître (les sports).
- La liaison passe par une **référence** : sans colonne Sport de type Référence, pas de page maître-détail.
- Une fiche peut suivre une table de la même table : elle montre la ligne choisie.
:::

::quiz
