---
titre: Modéliser avant de saisir
objectifs:
  - dessiner la structure d'une base avant de saisir
  - repérer quand une information mérite sa propre table
  - accepter qu'il n'y ait pas une seule bonne structure
duree: 30
prerequis: [1-2-trois-regles]
---

## Penser avant de taper

Devant un document vide, la tentation est grande de commencer à saisir. Résistez-y quelques minutes. Changer la structure d'une base quand elle contient déjà des centaines de lignes est possible, mais long. Sur une feuille de papier, cela prend dix secondes.

Ce plan s'appelle le [[schéma]] de la base : la liste des tables, de leurs colonnes et des liens entre elles. Le dessiner, c'est **modéliser**.

## La méthode en quatre questions

1. **Quelles informations dois-je suivre ?** Faites la liste, sans ordre : nom, prénom, sport, tarif, horaire, professeur…
2. **De quoi parle chaque information ?** Le tarif parle du sport, l'e-mail parle de l'adhérent. Chaque sujet devient une [[table]].
3. **Comment les sujets sont-ils liés ?** Un adhérent pratique un sport : la table des adhérents pointe vers celle des sports. C'est une [[référence]].
4. **Que se passe-t-il avec des exemples réels ?** Prenez trois cas concrets et faites-les entrer dans votre schéma. Si une information doit être recopiée, le schéma est à revoir.

:::pourquoi Un lien a un sens
« Chaque adhérent pratique **un** sport, chaque sport a **plusieurs** adhérents. » Le lien part du côté « plusieurs » : c'est la ligne de l'adhérent qui dit quel est son sport, pas la ligne du sport qui liste ses adhérents.
:::

```schema
titre: Le Relais Sportif, première version
tables:
  - nom: Adhérents
    colonnes: [Nom, Prénom, E-mail, "Sport : → Sports"]
  - nom: Sports
    colonnes: [Nom, Tarif, Horaire, Places]
```

## À vous : le Relais Sportif

Le club vous décrit son fonctionnement. Rangez chaque information à sa place, et reliez les tables.

::exercice{modeliser-relais-sportif}

:::attention Le piège du « nom »
Plusieurs tables ont une colonne Nom : le nom de l'adhérent, le nom du sport, le nom du professeur. Ce ne sont pas les mêmes informations. Dans le schéma, précisez toujours de quel nom il s'agit.
:::

## Il n'y a pas une seule bonne structure

Deux personnes qui modélisent le même besoin n'arrivent pas toujours au même schéma, et ce n'est pas grave. La bonne structure dépend de **ce que vous devez suivre**.

Prenez les commandes de fournitures d'un service. Si chaque commande ne porte que sur **un** article, deux tables suffisent : les commandes, et les articles du catalogue. Mais si une commande peut contenir **plusieurs** articles, chacun avec sa quantité, il faut une table de plus : les **lignes de commande**. Une ligne de commande dit « dans telle commande, tant de tel article ». Elle fait le lien entre la commande et l'article.

```schema
titre: Une commande à plusieurs articles
tables:
  - nom: Fournisseurs
    colonnes: [Nom, E-mail]
  - nom: Commandes
    colonnes: [Numéro, Date, "Fournisseur : → Fournisseurs"]
  - nom: Lignes de commande
    colonnes: ["Commande : → Commandes", "Article : → Articles", Quantité]
  - nom: Articles
    colonnes: [Désignation, Prix unitaire]
```

Les deux structures sont justes, chacune pour son besoin. Ce qui serait faux, c'est de recopier la désignation et le prix de l'article sur chaque commande, ou de créer des colonnes Article 1, Article 2, Article 3. Vous retrouverez cette idée au chapitre 2.6, avec les adhérents qui pratiquent plusieurs sports.

::exercice{modeliser-commandes}

:::attention Les signes d'une structure à revoir
- La même information est recopiée sur plusieurs lignes.
- Des colonnes numérotées : Article 1, Article 2, Sport 1, Sport 2…
- Une cellule contient plusieurs valeurs : « Judo, Yoga ».
:::

## À retenir

:::retenir
- On dessine le **schéma** (tables, colonnes, liens) avant de saisir.
- Chaque information va dans la table du **sujet** dont elle parle.
- Le lien part du côté « plusieurs » : l'adhérent pointe vers son sport.
- Il n'y a pas une seule bonne structure : elle dépend de ce qu'on doit suivre. Testez-la avec des exemples réels.
:::

::quiz
