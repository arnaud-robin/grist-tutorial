---
titre: Historique et sauvegardes
objectifs:
  - annuler une erreur, la sienne ou celle d'un autre
  - retrouver qui a modifié quoi, et quand, dans l'historique du document
  - essayer des changements sans risque, sur une copie de travail
duree: 25
prerequis: [5-1-partager]
bacASable: bac-5
---

## L'erreur est humaine

Un document partagé, c'est plusieurs personnes qui modifient les mêmes données. Un jour ou l'autre, quelqu'un supprimera une ligne par erreur, ou collera une colonne au mauvais endroit.

Bonne nouvelle : dans Grist, presque tout se rattrape. Ce chapitre présente quatre filets de sécurité, du plus rapide au plus complet :

1. **Annuler** sa dernière action ;
2. **l'historique du document**, pour savoir qui a changé quoi ;
3. **les instantanés**, des sauvegardes automatiques ;
4. **les copies de travail**, pour essayer sans risque.

## Annuler et rétablir

En haut du document, à côté du nom de la page, deux flèches : **Annuler** et **Rétablir**. Le raccourci clavier d'Annuler est Ctrl + Z.

::repere{cible="annuler" texte="Annuler la dernière action"}

On peut annuler plusieurs fois de suite : chaque clic défait l'action précédente. **Rétablir** refait ce qui vient d'être annulé.

:::essayez annuler-tarif
Dans Grist, à droite, ouvrez la page **Sports** et changez le tarif du judo (120) en 150. Puis cliquez sur **Annuler**, la flèche en haut : le tarif revient à 120.
:::

:::attention On n'annule que ses propres actions
Annuler défait **vos** dernières actions, pas celles d'un collègue. Et quand vous fermez le document, la liste des actions à annuler est perdue. Pour revenir plus loin en arrière, il y a l'historique et les instantanés.
:::

## L'historique du document

Grist garde la trace de chaque modification : qui l'a faite, quand, et ce qui a changé. On la consulte dans le menu de gauche, rubrique **Outils** : **[[Historique du document|historique du document]]**. Le panneau s'ouvre à droite (son titre peut rester en anglais, « Document History »), avec deux onglets : **Activité** et **Instantanés**.

L'onglet **Activité** liste les modifications, de la plus récente à la plus ancienne. Pour chacune : un numéro, l'auteur, la date et l'heure, puis les cellules modifiées, l'ancienne valeur barrée en rouge, la nouvelle en vert. Dans le Grist du cours, l'auteur s'appelle toujours « grist », faute de comptes ; dans votre Grist, c'est le nom de la personne.

::capture{historique-activite alt="Le panneau Historique du document, onglet Activité. La dernière modification, numérotée, avec son auteur et sa date, montre dans la table Adherents un règlement passé de En attente (barré en rouge) à Payé (en vert)."}

Par défaut, l'activité ne montre que les tables de la page ouverte. Cochez **Toutes les tables** pour tout voir.

:::essayez ouvrir-activite
Dans Grist, ouvrez **Historique du document** (en bas à gauche, rubrique Outils), puis l'onglet **Activité**. Retrouvez la modification du tarif du judo que vous venez de faire, puis d'annuler.
:::

L'historique ne remet rien en place tout seul. Il sert à **comprendre** : « Qui a passé le règlement d'Hugo à En attente ? Quand ? Quelle était la valeur avant ? ». Vous pouvez ensuite corriger à la main, en connaissance de cause.

:::pourquoi Un compte par personne
L'historique n'est utile que si chacun se connecte avec son propre compte. Avec un compte partagé par tout un service, on sait que « le secrétariat » a supprimé la ligne, pas qui.
:::

## Les instantanés

Grist fait aussi des [[instantanés|instantané]] : des sauvegardes automatiques du document entier, prises régulièrement pendant qu'on le modifie. Vous n'avez rien à faire.

L'onglet **Instantanés** du panneau Historique du document les liste, avec leur date. Depuis le menu d'un instantané, vous pouvez :

- **l'ouvrir**, pour consulter le document tel qu'il était ce jour-là ;
- **le comparer** au document actuel, pour voir ce qui a changé depuis ;
- en faire une copie, ou, si vous êtes propriétaire, **remplacer** le document actuel par cette version.

Dans le Grist de ce cours, l'onglet Instantanés reste vide : le document vit dans votre navigateur, il n'y a pas de serveur pour garder des sauvegardes.

:::attention Remplacer, c'est pour tout le monde
Remettre un document dans un état ancien défait aussi le travail des autres depuis cette date. Avant, prévenez les personnes qui travaillent dans le document, ou récupérez seulement les lignes perdues depuis une copie de l'instantané.
:::

## Les copies de travail

Vous voulez réorganiser les tables, essayer une nouvelle formule, sans déranger les collègues qui travaillent dans le document ? Faites-le sur une [[copie de travail]].

Dans le menu du bouton de partage (l'icône en haut à droite, vue au chapitre 5.1), **Travailler sur une copie** ouvre une copie du document. Vos changements n'y touchent pas l'original. Ensuite :

- si le résultat vous plaît, vous pouvez **remplacer l'original** par votre copie (si vous en avez le droit), ou refaire les changements dans l'original ;
- sinon, quittez la copie : l'original n'a pas bougé.

Le même menu propose aussi **Dupliquer le document**, pour une copie durable, par exemple pour faire un modèle vide à partir du document d'une autre année.

## Garder une sauvegarde chez soi

Enfin, le même menu permet de **télécharger** le document. Le fichier `.grist` contient tout : les tables, les formules, les pages, les règles d'accès. On peut l'importer plus tard pour retrouver le document. On peut aussi exporter une table en CSV ou en Excel, pour la transmettre.

Avant une grosse réorganisation, ou à la fin d'une campagne d'inscriptions, un téléchargement ne coûte rien.

:::attention Une sauvegarde contient les données
Un fichier `.grist` ou un export contient toutes les données, y compris les données personnelles. Rangez-le dans un espace protégé, comme le document lui-même, et supprimez-le quand il ne sert plus.
:::

## À retenir

:::retenir
- **Annuler** (Ctrl + Z) défait vos dernières actions ; **Rétablir** les refait.
- **Outils › Historique du document**, onglet **Activité** : qui a changé quoi, quand, avec l'ancienne et la nouvelle valeur.
- Les **instantanés** sont des sauvegardes automatiques : on peut les ouvrir, les comparer, ou revenir à l'un d'eux.
- Une **copie de travail** permet d'essayer des changements sans toucher à l'original.
- Le **téléchargement** du fichier `.grist` garde une sauvegarde complète.
:::

::quiz
