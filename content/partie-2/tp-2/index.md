---
titre: "TP 2 · Le Relais Sportif"
objectifs:
  - construire seul une base complète à partir d'un énoncé
  - choisir les tables, les types et les références
duree: 45
prerequis: [2-5-plusieurs-a-plusieurs]
---

## L'énoncé

Le bureau du Relais Sportif vous confie la création de sa base dans Grist. Voici ce que le président vous a expliqué.

> « Le club propose trois sports. Le **judo** coûte 120 € par an, le cours a lieu le mardi à 18h et il y a 20 places. Le **tennis** coûte 150 €, le mercredi à 17h, 12 places. Le **yoga** coûte 100 €, le jeudi à 19h, 15 places.
>
> Nous avons quatre adhérents pour commencer. **Marie Martin** (marie.martin@exemple.fr), née le 14/03/2012, a réglé sa cotisation. **Paul Durand** (paul.durand@exemple.fr), né le 02/11/2010, n'a pas encore réglé. **Léa Bernard** (lea.bernard@exemple.fr), née le 27/06/2013, a réglé. **Hugo Petit** (hugo.petit@exemple.fr), né le 09/01/2011, n'a pas réglé.
>
> Marie s'est inscrite au judo le 01/09/2026, puis au yoga le 15/09/2026. Paul s'est inscrit au tennis le 01/09/2026, Léa au judo le 08/09/2026 et Hugo au tennis le 03/09/2026.
>
> Pour chaque inscription, le trésorier veut voir le tarif du sport. Et quand un tarif change, nous ne voulons le corriger qu'à un seul endroit. »

Le document à droite est neuf : une table **Table1**, vide. Construisez la base complète. Il n'y a pas de pas à pas : relisez les chapitres de la partie 2 si besoin, et utilisez les indices.

## La table des sports

Ce qui sera vérifié : les trois sports, avec leur tarif (un nombre), leur horaire et leur nombre de places (un entier).

## La table des adhérents

Les quatre adhérents, avec leur nom, leur prénom, leur e-mail, leur date de naissance (une vraie date) et une case à cocher pour le règlement.

## Les inscriptions

Une table qui relie les adhérents et les sports, une ligne par inscription, avec sa date. Chaque inscription affiche le tarif de son sport, sans le recopier : si le tarif du judo change, il doit changer sur toutes les inscriptions au judo.

:::pourquoi Pourquoi une table des inscriptions ?
Marie pratique deux sports, et chaque inscription a sa propre date. Une colonne Sport chez les adhérents ne suffirait pas : c'est la situation du chapitre 2.5.
:::

::exercice{tp2-relais-sportif}

## À retenir

:::retenir
- On part toujours du **schéma** : un sujet, une table ; puis les liens.
- Chaque colonne a le **type** de ce qu'elle contient : nombre, date, case à cocher.
- Une **table de liaison** relie deux tables quand chaque lien a ses propres informations.
- Ce qui existe déjà ailleurs s'**affiche** par un champ rapporté, sans être recopié.
:::

::quiz
