---
titre: Les 3 règles
objectifs:
  - reconnaître une table bien faite
  - repérer la règle qu'un tableau ne respecte pas
  - répartir des informations dans les bonnes tables
duree: 30
prerequis: [1-1-pourquoi]
---

## Trois règles, et presque tout suit

Un tableau bien construit respecte trois règles. Elles semblent évidentes, mais la plupart des fichiers qu'on hérite en enfreignent au moins une.

:::retenir Les 3 règles
1. **Une table = un sujet.** Les adhérents d'un côté, les sports de l'autre.
2. **Une ligne = un enregistrement.** Une ligne par adhérent, ni plus, ni moins.
3. **Une cellule = une information.** Le nom dans une colonne, le prénom dans une autre.
:::

## Une table, un sujet

Une [[table]] parle d'une seule chose : des adhérents, des sports, des demandes. Si une table mélange plusieurs sujets, la même information finit recopiée.

Au Relais Sportif, imaginons une seule table avec, pour chaque adhérent, son sport, le tarif du sport et l'horaire du cours. Les 5 judokas portent chacun le tarif du judo. Le jour où le tarif change, il faut le corriger 5 fois. Le tarif est une information **du sport**, pas de l'adhérent : sa place est dans une table Sports.

:::pourquoi La question à se poser
Pour chaque colonne, demandez-vous : « de quoi cette information parle-t-elle ? ». Le tarif parle du sport, l'e-mail parle de l'adhérent. Deux réponses différentes, deux tables.
:::

## Une ligne, un enregistrement

Chaque ligne représente **une seule chose** du sujet de la table : un adhérent, une demande. Pas de ligne de total au milieu des données, pas de ligne de titre « Adhérents 2025 » au-dessus des adhérents 2026, pas d'adhérent sur deux lignes.

Un total se calcule : Grist le fait dans une [[table récapitulative]] ou une formule, jamais dans une ligne de la table.

## Une cellule, une information

Une [[cellule]] contient une seule information. « Martin Marie » dans une seule cellule empêche de trier par prénom. « Judo, Yoga » dans une cellule empêche de compter les adhérents du yoga.

:::attention Les cellules fusionnées
Les cellules fusionnées d'un tableur n'existent pas dans une base de données. Une valeur commune à plusieurs lignes est en général le signe d'un autre sujet : elle a sa place dans une autre table.
:::

::exercice{regle-violee}

## Répartir les informations

Quand on part d'un grand tableau, on range chaque colonne dans la table de son sujet. Puis on relie les tables.

Relier deux tables, c'est dire que chaque ligne de l'une **renvoie à** une ligne de l'autre. Marie Martin pratique le judo : sa ligne dans la table des adhérents renvoie à la ligne « Judo » de la table des sports, où sont écrits le tarif et l'horaire. Ce lien s'appelle une [[référence]] ; vous la créerez dans Grist au chapitre 2.4.

:::pourquoi Dans quel sens relier ?
Un adhérent pratique **un** sport, un sport a **plusieurs** adhérents. Le lien part du côté « plusieurs » : c'est la ligne de l'adhérent qui dit quel est son sport. Dans l'exercice, c'est donc sous la table des adhérents que vous choisirez vers quelle table elle renvoie.
:::

::exercice{ranger-colonnes}

::quiz
