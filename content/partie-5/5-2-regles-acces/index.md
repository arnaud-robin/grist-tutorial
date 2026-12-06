---
titre: Les règles d'accès
objectifs:
  - protéger une table, des lignes ou une colonne avec une règle d'accès
  - reconnaître la personne connectée avec user.Email et un attribut utilisateur
  - vérifier ses règles avec « Voir en tant que »
duree: 50
prerequis: [5-1-partager]
bacASable: bac-5
---

## Partager ne suffit pas toujours

Au chapitre précédent, vous avez donné à chacun un rôle : [[propriétaire]], [[éditeur]] ou [[lecteur]]. Ce rôle vaut pour **tout le document**. Un éditeur peut lire et modifier toutes les tables, toutes les lignes, toutes les colonnes.

Au Relais Sportif, ce n'est pas ce que l'on veut. Le club ouvre son document à ses profs, éditeurs :

- Karim ne s'occupe que du judo : il n'a pas à voir les joueurs de tennis ;
- la liste des profs et les tarifs sont tenus par le bureau : les profs ne doivent pas les changer ;
- le règlement des cotisations, c'est l'affaire de Marc, le trésorier.

Pour cela, Grist a les [[règles d'accès|règle d'accès]]. Une règle d'accès dit **qui** peut **lire, modifier, créer ou supprimer** **quelles données** : une table entière, certaines lignes, ou une seule colonne.

Dans Grist, à droite, le document du club a une nouvelle table, **Profs**, avec le nom, l'e-mail et le sport de chaque prof. Elle va servir.

:::attention Dans ce cours, un simulateur
Le Grist de ce cours tourne dans votre navigateur, sans comptes : il ne peut pas enregistrer de vraies règles d'accès. Pendant les exercices, vous réglez donc vos règles dans l'onglet **Règles d'accès (simulateur)**, qui reproduit l'écran de Grist. Le correcteur les essaie sur des personnes fictives. Dans votre Grist, les gestes et les formules sont les mêmes.
:::

## L'écran des règles d'accès

Dans votre Grist, les règles se trouvent dans le menu de gauche, rubrique **Outils** : **Permissions avancées**. La page qui s'ouvre s'intitule **Règles d'accès**. Seuls les propriétaires du document peuvent les modifier.

L'écran a trois parties :

1. **Les attributs utilisateur**, en haut : ils servent à reconnaître la personne connectée (on y revient plus bas).
2. **Les règles des tables et des colonnes** : une section par table, ou par groupe de colonnes.
3. **Les règles par défaut**, en bas : elles s'appliquent à **toutes** les tables.

Chaque règle a deux parties :

- une **condition**, écrite comme une [[formule]] : « la personne n'est pas propriétaire », « la ligne n'est pas de son sport ». Une condition vide veut dire « tout le monde » ;
- quatre **permissions** : **Lire**, **Modifier**, **Créer**, **Supprimer**. Chacune peut être autorisée, refusée, ou laissée vide.

:::retenir La première règle qui répond gagne
Grist lit les règles de haut en bas. Pour une permission donnée, la **première règle dont la condition est vraie** et qui dit quelque chose de cette permission décide. Si aucune règle ne répond, c'est le rôle qui décide : un éditeur peut tout faire, un lecteur ne fait que lire.
:::

## Une règle pour une table

La présidente du club, Claire, est propriétaire du document. Elle veut être la seule à tenir la table **Profs**, l'annuaire des profs du club. Les autres doivent pouvoir la consulter, sans la changer.

Dans une condition, `user` désigne la personne connectée. `user.Access` donne son rôle : `OWNER` (propriétaire), `EDITOR` (éditeur) ou `VIEWER` (lecteur). Voici la règle, sur la table Profs :

```formule
user.Access != OWNER
---
`user.Access` : le rôle de la personne connectée
`!= OWNER` : « n'est pas propriétaire »
```

Avec **Modifier**, **Créer** et **Supprimer** refusés, et **Lire** laissé vide, tout le monde consulte la table, mais seule Claire la change. La même règle protégerait la table Sports et ses tarifs.

::exercice{acces-table-profs}

:::attention Les règles par défaut s'appliquent partout
Une règle posée dans les **Règles par défaut** vaut pour toutes les tables. Si vous y mettez la règle de la table Profs, les profs ne pourront plus modifier les adhérents non plus.
:::

## Une règle pour certaines lignes

Dans une condition, `rec` désigne **la ligne** dont il est question. `rec.Sport` est le sport de l'adhérent de cette ligne. Une règle qui utilise `rec` s'applique ligne par ligne : c'est une **règle de lignes**.

Pour qu'un prof de judo ne voie que les judokas, on pourrait écrire une règle avec son e-mail : « si la personne est karim.haddad@exemple.fr et que la ligne n'est pas du judo, refuser **Lire** ». `user.Email` donne l'adresse e-mail de la personne connectée.

Cela marche, mais il faudrait une règle par prof, et la retoucher à chaque arrivée ou à chaque départ. Il y a mieux.

## Les attributs utilisateur

Un [[attribut utilisateur]] va chercher, dans une table du document, **la ligne qui correspond à la personne connectée**, en comparant son e-mail à une colonne.

Ici : un attribut nommé **Prof**, qui cherche dans la table **Profs** la ligne dont la colonne **E-mail** est l'e-mail de la personne. Quand Karim est connecté, `user.Prof` est sa ligne, et `user.Prof.Sport` est le judo. Pour quelqu'un qui n'est pas dans la table Profs, `user.Prof` est vide.

Une seule règle suffit alors pour tous les profs, sur la table Adherents :

```formule
user.Prof and rec.Sport != user.Prof.Sport
---
`user.Prof` : la personne est dans la table Profs (pour les autres, la condition s'arrête là)
`rec.Sport != user.Prof.Sport` : la ligne n'est pas du sport de ce prof
```

Avec **Lire**, **Modifier** et **Supprimer** refusés, chaque prof ne voit que ses adhérents. La présidente et le trésorier, absents de la table Profs, voient tout. Et le jour où un prof arrive, il suffit d'ajouter une ligne dans Profs.

À vous, sans pas à pas.

::exercice{acces-profs-leur-sport}

:::pourquoi Pourquoi une table Profs ?
Les règles d'accès sont un réglage technique, que seuls les propriétaires voient. La table Profs, elle, est une donnée ordinaire : on la tient à jour comme le reste. Mettre l'organisation dans une table, et pas dans les formules, rend les règles plus courtes et plus sûres.
:::

## Une règle pour des colonnes

Une règle peut aussi porter sur **une ou plusieurs colonnes** d'une table. Dans **Ajouter des règles**, choisissez la table, puis les colonnes concernées (dans le simulateur, Ctrl ou Cmd + clic pour en choisir plusieurs).

Une règle de colonne passe **avant** les règles de sa table. Elle sert à protéger quelques informations sans gêner le reste du travail : un salaire, un numéro de téléphone, ou ici le règlement de la cotisation.

Pour que seul Marc, le trésorier, modifie la colonne Règlement :

```formule
user.Email != "marc.lefevre@exemple.fr"
---
`user.Email` : l'e-mail de la personne connectée
`!= "marc.lefevre@exemple.fr"` : « n'est pas le trésorier »
```

avec **Modifier** refusé. Si l'on refusait aussi **Lire**, la colonne disparaîtrait pour les autres.

::exercice{acces-reglement-tresorier}

:::plus-loin Des rôles dans une table
Si le bureau change souvent, l'e-mail du trésorier écrit dans la règle devient une contrainte. Comme pour les profs, une petite table Bureau (e-mail, fonction) et un attribut utilisateur permettent d'écrire `user.Bureau.Fonction == "Trésorier"`.
:::

## Voir en tant que

Une règle d'accès se vérifie toujours. Dans votre Grist, l'écran des permissions avancées propose **[[Voir en tant que|voir en tant que]]** : vous choisissez une personne, et Grist vous montre le document comme elle le verrait. C'est le seul moyen d'être sûr de vos règles.

Dans le simulateur de ce cours, **Voir en tant que** est en bas de l'onglet des règles. Choisissez une personne fictive : vous voyez, table par table, les lignes et les colonnes qu'elle voit. Les cellules grisées sont en lecture seule pour elle.

Prenez l'habitude de vérifier trois personnes : quelqu'un qui doit tout voir, quelqu'un qui doit voir une partie, et quelqu'un qui ne doit rien changer.

:::attention Les règles ne remplacent pas le partage
Une règle d'accès ne s'applique qu'aux personnes qui ont déjà accès au document. Pour qu'un prof voie quelque chose, il faut d'abord l'inviter (chapitre 5.1). Et une personne qui a le lien public ne passe pas à travers les règles : elles s'appliquent aussi à elle.
:::

## À retenir

:::retenir
- Une **règle d'accès** a une **condition** (une formule) et quatre permissions : **Lire**, **Modifier**, **Créer**, **Supprimer**. La première règle qui répond gagne.
- `user` est la personne connectée (`user.Email`, `user.Access`), `rec` est la ligne : une règle avec `rec` cloisonne les lignes.
- Un **attribut utilisateur** retrouve la ligne de la personne dans une table (Profs) : une seule règle sert alors pour tout le monde.
- Une règle de **colonne** passe avant celle de sa table. Les **règles par défaut** valent pour toutes les tables.
- On vérifie toujours avec **Voir en tant que**.
:::

::quiz
