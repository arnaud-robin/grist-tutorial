---
titre: Analyser
objectifs:
  - regrouper des lignes et calculer des totaux avec une table récapitulative
  - tracer un graphique qui suit les données
  - mettre en évidence des lignes avec un style conditionnel
duree: 35
prerequis: [4-1-vues, 4-3-lier-vues]
bacASable: p4-club
---

## Les tables récapitulatives

L'assemblée générale approche. Le trésorier veut savoir, pour chaque sport, combien d'adhérents sont inscrits et combien d'argent reste à encaisser. On pourrait compter à la main… et recommencer à chaque inscription.

Grist sait faire ce calcul pour vous avec une [[table récapitulative]] : elle **regroupe** les lignes d'une table (ici, les adhérents par sport) et calcule des chiffres pour chaque groupe.

Pour en créer une :

1. **Ajouter** › **Ajouter une page** › **Table**.
2. Dans **Choisir les données source**, cliquez sur le **Σ** à droite de **Adherents**.
3. Sous **Grouper par**, cliquez sur **Sport**, puis sur **Ajouter une page**.

::capture{grouper-par alt="La fenêtre Choisir la vue. Table est choisie ; à droite de Adherents, le bouton Σ est entouré. La colonne Grouper par propose Nom, Prénom, E-mail, Sport, Payé et Reste à payer."}

Grist crée une ligne par sport, et deux colonnes toutes faites :

- **count** : le nombre d'adhérents du groupe ;
- **Reste à payer** : la somme des montants du groupe. Grist additionne d'office les colonnes numériques, avec la formule `SUM($group.Reste)`.

`$group`, ce sont les adhérents du groupe. Vous pouvez ajouter vos propres colonnes : `len([a for a in $group if a.Paye])` compte ceux qui ont payé.

:::pourquoi Pourquoi ne pas taper les totaux ?
Un total tapé à la main est juste le jour où on le tape. Une table récapitulative se recalcule à chaque inscription et à chaque paiement.
:::

:::attention Une table récapitulative ne se modifie pas
Ses lignes viennent des adhérents. Pour ajouter un sport ou un inscrit, on passe par les tables Sports et Adherents, jamais par le récapitulatif.
:::

## Un graphique

Un [[graphique]] est une vue comme une autre : il dessine les chiffres d'une table. Pour un graphique par sport, on part des mêmes données groupées :

1. Sur la page du récapitulatif, **Ajouter** › **Ajouter une vue à la page**.
2. Choisissez **Graphique**, puis le **Σ** de **Adherents**, **Sport**, et **Ajouter à la Page**.

Grist trace un **graphique en barres** : une barre par sport. Dans le panneau de création, vous pouvez changer le type de graphique (courbes, secteurs…) et choisir les séries à afficher.

::capture{tableau-de-bord alt="Une page Tableau de bord. À gauche, la table récapitulative : Judo 4 inscrits, 120 de reste à payer ; Tennis 2 et 300 ; Natation 1 et 90 ; Yoga 1 et 0. À droite, un graphique en barres des mêmes chiffres par sport."}

:::attention Partez des données groupées
Un graphique fait à partir de la table Adherents trace une barre **par adhérent**. Pour un chiffre par sport, prenez bien le Σ.
:::

::exercice{tableau-de-bord-club}

## La mise en forme conditionnelle

Dans la liste des adhérents, le trésorier aimerait voir d'un coup d'œil qui n'a pas payé. Colorier les lignes à la main ? Il faudrait le refaire à chaque paiement.

Un [[style conditionnel]] applique une couleur seulement aux lignes (ou aux cellules) pour lesquelles une **condition** est vraie. La condition est une formule, comme celles des colonnes : `not $Paye` est vraie pour ceux qui n'ont pas payé.

- **Toute la ligne** : panneau de création › onglet **Vue** › sous « Aspect de la ligne », **Ajouter un style conditionnel**.
- **Une seule colonne** : cliquez sur la colonne, onglet **Colonne** › **Ajouter un style conditionnel**.

Tapez la condition, validez avec Entrée, puis cliquez sur le style sous la condition pour choisir la couleur du texte, du fond, le gras.

::capture{style-ligne alt="La table des adhérents : les lignes de Paul, Léa, Hugo et Nathan sont en rouge. Dans le panneau de création, onglet Vue, une règle « Si… not $Paye » avec un style rouge."}

:::essayez cocher-paye
Dans le Grist à droite, les impayés sont déjà en rouge. Cochez **Payé** pour Paul : sa ligne redevient normale.
:::

::exercice{impayes-en-rouge}

## À retenir

:::retenir
- Une **table récapitulative** (le Σ dans « Choisir les données source ») regroupe les lignes et calcule pour chaque groupe : **count**, et la somme des colonnes numériques.
- `$group` désigne les lignes du groupe, pour vos propres calculs.
- Un **graphique** est une vue ; pour un chiffre par sport, il part des données groupées.
- Un **style conditionnel** colore seulement les lignes ou cellules où une condition est vraie, et suit les données tout seul.
:::

::quiz
