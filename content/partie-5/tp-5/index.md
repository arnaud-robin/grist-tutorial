---
titre: "Ouvrir le club aux profs"
duree: 30
prerequis: [5-2-regles-acces]
---

## La situation

Le Relais Sportif a décidé d'ouvrir son document Grist à ses profs. Claire Dumont, la présidente, en est la propriétaire. Elle a partagé le document, comme éditeurs, avec Marc Lefèvre, le trésorier, et avec les profs.

Avant que les profs se connectent, Claire veut que chacun voie et modifie ce qui le concerne, et seulement cela. À vous de régler les règles d'accès, sans pas à pas.

Les personnes du club :

| Personne | E-mail | Rôle sur le document |
|---|---|---|
| Claire Dumont, présidente | claire.dumont@exemple.fr | Propriétaire |
| Marc Lefèvre, trésorier | marc.lefevre@exemple.fr | Éditeur |
| Karim Haddad, prof de judo | karim.haddad@exemple.fr | Éditeur |
| Sophie Lemoine, prof de tennis | sophie.lemoine@exemple.fr | Éditeur |
| Julien Faure, prof de natation | julien.faure@exemple.fr | Éditeur |

## Ce dont le club a besoin

1. **Julien vient d'arriver.** Il n'est pas encore dans la table **Profs** : inscrivez-le, avec son e-mail et son sport.
2. **Les tables Sports et Profs sont tenues par la présidente.** Tout le monde les consulte ; elle seule y modifie, ajoute ou supprime des lignes.
3. **Chaque prof ne voit que les adhérents de son sport.** La présidente et le trésorier voient tous les adhérents.
4. **Le règlement des cotisations ne regarde que le bureau.** Les profs ne voient pas la colonne **Règlement**. La présidente la voit. Seul le trésorier la modifie.
5. **Les profs travaillent normalement** sur les fiches de leurs adhérents : ils peuvent corriger un nom ou un e-mail.
6. **Le club va grandir.** Quand un nouveau prof arrivera, il suffira de l'ajouter dans la table Profs, sans toucher aux règles.

:::attention Les règles d'accès, dans Grist
Comme au chapitre 5.2, les règles se règlent dans **Outils › Permissions avancées** (pensez à **Enregistrer**), et se vérifient avec **Voir en tant que**, avec les personnes du club. L'inscription de Julien se fait dans la page **Profs**.
:::

## Comment c'est vérifié

Le correcteur essaie vos règles sur chacune des personnes du club : ce qu'elle voit, et ce qu'elle peut modifier. Il n'y a pas une seule bonne formule : toute règle qui donne le bon résultat est acceptée.

Pour finir, il vérifie que vos règles suivent les données : il inscrit une nouvelle prof dans la table Profs et change le sport d'une adhérente, puis regarde si chacun voit toujours les bons adhérents.

::exercice{tp5-ouvrir-club}

:::plus-loin Et dans votre Grist ?
Dans votre propre document, les mêmes réglages se font dans **Outils › Permissions avancées**. Décochez **Autoriser les Éditeurs à modifier la structure** (les profs sont éditeurs), enregistrez vos règles, puis vérifiez chaque personne avec **Voir en tant que** avant d'annoncer le partage.
:::
