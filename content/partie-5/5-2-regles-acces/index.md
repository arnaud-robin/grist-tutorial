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
Le Grist de ce cours tourne dans votre navigateur, sans comptes : il ne peut pas enregistrer de vraies règles d'accès. Pendant les exercices, vous réglez donc vos règles dans l'onglet **Règles d'accès (simulateur)**, qui reproduit l'écran de Grist. Le correcteur les essaie sur des personnes fictives. Dans votre Grist, les formules sont les mêmes ; les captures de ce chapitre montrent le vrai écran, pris dans un Grist installé sur un serveur.
:::

## L'écran des règles d'accès

Dans votre Grist, les règles se trouvent dans le menu de gauche, rubrique **Outils** : **Permissions avancées**. Seuls les propriétaires du document peuvent les modifier.

L'écran a trois parties :

1. **Les attributs utilisateur**, en haut : ils servent à reconnaître la personne connectée (on y revient plus bas). Grist les appelle **Propriétés de l'utilisateur**.
2. **Les règles des tables et des colonnes** : une section par table. Le bouton **Ajouter des règles pour la table**, en haut, en crée une.
3. **Les règles par défaut**, en bas : elles s'appliquent à **toutes** les tables.

::capture{regles-ecran alt="L'écran des permissions avancées du Relais Sportif. En haut, les boutons Enregistrer, Ajouter des règles pour la table, Ajouter des propriétés d'utilisateur et Voir en tant que. Puis trois parties numérotées : 1, les propriétés de l'utilisateur (Prof, cherché dans la table Profs) ; 2, les règles des tables Adherents et Profs ; 3, les règles par défaut, selon le rôle."}

Après chaque changement, cliquez sur **Enregistrer**, en haut à gauche : tant que ce n'est pas fait, aucune règle ne s'applique.

Chaque règle a deux parties :

- une **condition**, écrite comme une [[formule]] : « la personne n'est pas propriétaire », « la ligne n'est pas de son sport ». Une condition vide veut dire « tout le monde » ;
- quatre **permissions** : **Lire**, **Modifier**, **Créer**, **Supprimer**. Chacune peut être autorisée, refusée, ou laissée vide. Grist les montre par leurs initiales anglaises : **R** (lire), **U** (modifier), **C** (créer), **D** (supprimer). Une lettre verte est autorisée, une lettre rouge et barrée est refusée.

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

::capture{regle-table-profs alt="La section Règles pour la table Profs. Une règle : la condition user.Access != OWNER, et les droits U, C et D en rouge barrés ; R est vide."}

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

Ici : un attribut nommé **Prof**, qui cherche dans la table **Profs** la ligne dont la colonne **E-mail** est l'e-mail de la personne. Quand Karim est connecté, `user.Prof` est sa ligne, et `user.Prof.Sport` est le judo. Pour quelqu'un qui n'est pas dans la table Profs, `user.Prof` ne trouve aucune ligne : `user.Prof.id` vaut alors 0.

Dans Grist, le bouton **Ajouter des propriétés d'utilisateur** crée la ligne : un nom (Prof), ce qui identifie la personne (`user.Email`), la table où chercher (Profs) et la colonne à comparer (Email, l'identifiant de la colonne E-mail).

::capture{attribut-prof alt="La partie Propriétés de l'utilisateur : une ligne nommée Prof, avec user.Email comme propriété d'appairage, la table Profs et la colonne cible Email. Bulle : user.Prof, la ligne de Profs dont l'Email est celui de la personne."}

Une seule règle suffit alors pour tous les profs, sur la table Adherents :

```formule
user.Prof.id and rec.Sport != user.Prof.Sport
---
`user.Prof.id` : la personne est dans la table Profs (pour les autres, la condition s'arrête là)
`rec.Sport != user.Prof.Sport` : la ligne n'est pas du sport de ce prof
```

Avec **Lire**, **Modifier** et **Supprimer** refusés, chaque prof ne voit que ses adhérents. La présidente et le trésorier, absents de la table Profs, voient tout. Et le jour où un prof arrive, il suffit d'ajouter une ligne dans Profs.

:::attention Écrivez `user.Prof.id`, pas `user.Prof`
Pour Grist, `user.Prof` seul est toujours vrai, même quand la personne n'est pas dans la table Profs. Avec `user.Prof and …`, la règle viserait aussi la présidente et le trésorier : ils ne verraient plus aucun adhérent. `user.Prof.id` vaut 0 pour qui n'est pas prof : la condition s'arrête là.
:::

À vous, sans pas à pas.

::exercice{acces-profs-leur-sport}

:::pourquoi Pourquoi une table Profs ?
Les règles d'accès sont un réglage technique, que seuls les propriétaires voient. La table Profs, elle, est une donnée ordinaire : on la tient à jour comme le reste. Mettre l'organisation dans une table, et pas dans les formules, rend les règles plus courtes et plus sûres.
:::

## Une règle pour des colonnes

Une règle peut aussi porter sur **une ou plusieurs colonnes** d'une table. Dans Grist, ouvrez le menu « … » de la section de la table, puis **Ajouter une règle de colonne**, et choisissez les colonnes (dans le simulateur, Ctrl + clic pour en choisir plusieurs).

Une règle de colonne passe **avant** les règles de sa table. Elle sert à protéger quelques informations sans gêner le reste du travail : un salaire, un numéro de téléphone, ou ici le règlement de la cotisation.

Pour que seul Marc, le trésorier, modifie la colonne Règlement :

```formule
user.Email != "marc.lefevre@exemple.fr"
---
`user.Email` : l'e-mail de la personne connectée
`!= "marc.lefevre@exemple.fr"` : « n'est pas le trésorier »
```

avec **Modifier** refusé. Si l'on refusait aussi **Lire**, la colonne disparaîtrait pour les autres.

::capture{regles-adherents alt="La section Règles pour la table Adherents. En premier, la règle de la colonne Reglement : user.Email != marc.lefevre@exemple.fr, U refusé. Dessous, la règle de toutes les colonnes : user.Prof.id and rec.Sport != user.Prof.Sport, R, U et D refusés."}

::exercice{acces-reglement-tresorier}

:::attention Une case à décocher : « modifier la structure »
Tout en bas de l'écran, dans les **Règles spéciales**, la case **Autoriser les Éditeurs à modifier la structure** est cochée dans un nouveau document. Grist prévient, en rouge : un éditeur qui peut changer la structure (les colonnes, les formules) peut **contourner les règles** et lire toutes les données. Les profs sont éditeurs : décochez cette case, puis enregistrez.
:::

::capture{structure-editeurs alt="La règle spéciale Autoriser les Éditeurs à modifier la structure, cochée et encadrée. Dessous, l'avertissement de Grist en rouge : cette option doit rester désactivée, sauf si vous faites autant confiance aux Éditeurs qu'aux Propriétaires."}

:::plus-loin Des rôles dans une table
Si le bureau change souvent, l'e-mail du trésorier écrit dans la règle devient une contrainte. Comme pour les profs, une petite table Bureau (e-mail, fonction) et un attribut utilisateur permettent d'écrire `user.Bureau.Fonction == "Trésorier"`.
:::

## Voir en tant que

Une règle d'accès se vérifie toujours. Dans votre Grist, l'écran des permissions avancées propose **[[Voir en tant que|voir en tant que]]**, en haut à droite : vous choisissez une personne, et Grist vous montre le document comme elle le verrait. C'est le seul moyen d'être sûr de vos règles.

La liste propose les personnes qui ont accès au document, celles des tables utilisées par vos attributs (Sophie, qui est dans la table Profs), et des utilisateurs de test, un par rôle.

::capture{voir-en-tant-que alt="Le menu Voir en tant que, ouvert. Sous Utilisateurs partagés, karim.haddad@exemple.fr (éditeur), encadré, et marc.lefevre@exemple.fr (éditeur). Sous Autres utilisateurs de la table, sophie.lemoine."}

Un bandeau jaune rappelle alors en tant que qui vous regardez. Karim ne voit que les judokas. **Voir en tant que vous-même** vous ramène à votre vue.

::capture{vue-karim alt="Le document vu en tant que karim.haddad@exemple.fr : un bandeau jaune Vous voyez ce document en tant que, avec le bouton Voir en tant que vous-même. La table Adherents ne montre que quatre adhérents, tous au judo."}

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
- Dans un vrai document, on décoche **Autoriser les Éditeurs à modifier la structure**, sinon les éditeurs peuvent contourner les règles.
- On vérifie toujours avec **Voir en tant que**.
:::

::quiz
