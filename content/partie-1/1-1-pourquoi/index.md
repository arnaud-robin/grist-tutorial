---
titre: Pourquoi une base de données
objectifs:
  - reconnaître les limites d'un tableur partagé
  - comprendre ce qu'apporte une source unique de vérité
  - situer Grist entre le tableur et la base de données
duree: 20
prerequis: []
---

## Le fichier qui grossit

Au Relais Sportif, tout a commencé par un [[tableur]]. Une feuille Excel avec les adhérents, leur sport, le tarif, le téléphone. Simple et rapide.

Puis la trésorière en a fait une copie pour suivre les paiements. Le professeur de judo a ajouté ses élèves dans sa propre version. Le secrétaire a envoyé le fichier par mail pour une mise à jour. Un an plus tard, le dossier partagé contient `adherents.xlsx`, `adherents_v2.xlsx`, `adherents_v3_final.xlsx` et `fichier_v3_final_OK.xlsx`. Personne ne sait lequel est le bon.

Cette histoire, vous la connaissez sans doute : un tableau de suivi des demandes, un inventaire du matériel, une liste d'inscrits à une formation. Le tableur n'est pas en cause ; il est simplement utilisé pour ce qu'il ne sait pas bien faire.

## Les trois maux du tableur partagé

**Les doublons.** Rien n'empêche de saisir deux fois la même personne : « Martin Marie » en ligne 3, « MARTIN Marie » en ligne 40. Le club croit avoir 41 adhérents ; il en a 40. Ce sont des [[doublons]].

**La recopie.** Le tarif du judo est tapé sur la ligne de chaque judoka. Le jour où il passe de 120 à 125 €, il faut le corriger partout. On en oublie un, et le fichier dit deux choses différentes.

**Les versions multiples.** Chaque copie vit sa vie. La trésorière a coché les paiements dans la sienne, le secrétaire a corrigé les téléphones dans la sienne. Fusionner les deux est un travail de fourmi, et des corrections se perdent.

:::attention Une cellule pour tout dire
Dans un tableur, on finit par écrire « voir avec sa mère » dans la colonne Téléphone, ou « Judo, Yoga » dans la colonne Sport. Ces cellules sont lisibles par un humain, mais impossibles à trier, à compter ou à vérifier.
:::

::exercice{fichier-v3-final}

## Une seule source de vérité

Une [[base de données]] repose sur une idée simple : chaque information n'est saisie **qu'une fois**, à un seul endroit, et tout le monde travaille sur ce même endroit. C'est la [[source unique de vérité]].

- Le tarif du judo est écrit une fois, dans la liste des sports. Les adhérents y font référence.
- Il n'y a qu'un document, partagé : plus de copies à fusionner.
- Chaque colonne a un type : une date est une date, un montant est un nombre. « voir avec sa mère » ne passe plus dans un téléphone.

:::pourquoi Comme un registre de l'état civil
Une mairie ne tient pas un registre des naissances par service. Il y a un registre, et chacun le consulte. S'il faut corriger un nom, on le corrige une fois, pour tout le monde.
:::

## Tableur ou base de données ?

| | Tableur | Base de données |
|---|---|---|
| Liberté de saisie | Totale : n'importe quoi, n'importe où | Encadrée : chaque colonne a un type |
| Information répétée | Recopiée sur chaque ligne | Saisie une fois, puis reliée |
| Travail à plusieurs | Des copies qui divergent | Un seul document partagé |
| Pour quoi faire ? | Un calcul ponctuel, une simulation | Un suivi dans la durée : demandes, inscriptions, inventaire |

Le tableur reste excellent pour un calcul rapide ou une simulation. Dès que vous **suivez** quelque chose dans le temps, à plusieurs, une base de données vous fera gagner du temps et des erreurs.

## La place de Grist

Grist est une base de données qui **ressemble à un tableur**. On y retrouve la grille, les cellules, les formules. Mais derrière, chaque table a un sujet, chaque colonne un type, et les tables sont reliées entre elles.

Grist est un logiciel libre. Beaucoup d'administrations en proposent une instance à leurs agents, comme grist.numerique.gouv.fr : vous y créez vos documents et les partagez avec vos collègues. Ce cours vous apprend à vous en servir, du premier tableau jusqu'à un outil complet de suivi des demandes d'une mairie.

## À retenir

:::retenir
- Un tableur partagé souffre de **doublons**, de **recopies** et de **versions multiples**.
- Une base de données repose sur une **source unique de vérité** : chaque information est saisie une seule fois.
- Le tableur convient au calcul ponctuel ; la base de données au **suivi dans la durée**, à plusieurs.
- Grist est une base de données qui ressemble à un tableur.
:::

::quiz
