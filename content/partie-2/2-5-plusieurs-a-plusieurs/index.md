---
titre: Plusieurs-à-plusieurs
objectifs:
  - reconnaître une relation plusieurs-à-plusieurs
  - choisir entre une référence multiple et une table de liaison
  - construire une table de liaison sans perdre de données
duree: 40
prerequis: [2-4-references]
---

## Un adhérent, plusieurs sports

Au chapitre précédent, chaque adhérent pointe vers **un** sport. Mais Marie veut faire du judo **et** du yoga. Et le judo compte plusieurs adhérents. Chaque adhérent a plusieurs sports, chaque sport a plusieurs adhérents : c'est une [[relation plusieurs-à-plusieurs]].

Elle est partout dans l'administration : un agent travaille sur plusieurs dossiers, et un dossier mobilise plusieurs agents ; une formation réunit plusieurs stagiaires, et un stagiaire suit plusieurs formations.

Une simple colonne Référence ne suffit plus. Voyons trois façons de faire, de la plus tentante à la plus solide.

## Une colonne Sport 2

Le premier réflexe : ajouter une deuxième colonne de type Référence, **Sport 2**. Elle se crée exactement comme la colonne Sport.

::exercice{deuxieme-sport}

Cela fonctionne, mais regardez les limites :

- Si Marie prend un troisième sport, il faut une colonne **Sport 3**, puis **Sport 4**… pour tout le monde.
- Pour compter les adhérents du yoga, il faut regarder **deux** colonnes (ou trois, ou quatre).
- Où noter la date de chaque inscription, ou ce que Marie a payé pour le yoga ? Il faudrait **Date 1**, **Date 2**, **Payé 1**, **Payé 2**…

:::attention Sport 1, Sport 2, Sport 3
Des colonnes numérotées qui contiennent la même chose sont le signe d'une structure à revoir. C'est la règle « une table = un sujet » qui grince : les inscriptions sont un sujet à part entière.
:::

## La référence multiple

Grist propose un type de colonne qui pointe vers **plusieurs** lignes : la [[référence multiple]]. Dans le panneau de création, choisissez **Référence multiple** au lieu de **Référence**. Une seule cellule peut alors contenir « Judo » et « Yoga ».

C'est simple et suffisant quand le lien ne porte **aucune information** : les compétences d'un agent, les thèmes d'un document, les jours d'ouverture d'un service.

Mais dès qu'on veut dire quelque chose **sur le lien lui-même** (la date d'inscription de Marie au yoga, le montant qu'elle a payé, un certificat médical par sport), la référence multiple ne suffit plus : la cellule contient deux sports, mais aucune place pour la date de chacun.

## La table de liaison

La solution solide : une table dont chaque ligne est **un lien**. Au Relais Sportif, c'est la table **Inscriptions** : une ligne par inscription, avec une référence vers l'adhérent et une référence vers le sport. On l'appelle une [[table de liaison]].

```schema
titre: Les adhérents et les sports, reliés par les inscriptions
tables:
  - nom: Adherents
    colonnes: [Nom, Prénom, E-mail]
  - nom: Inscriptions
    colonnes: ["Adhérent : → Adherents", "Sport : → Sports", "Date d'inscription : Date"]
  - nom: Sports
    colonnes: [Nom, Tarif, Horaire, Places]
```

Marie a deux lignes dans Inscriptions : une pour le judo, une pour le yoga. Un troisième sport ? Une ligne de plus, sans toucher à la structure. La date d'inscription ? Une colonne de la table Inscriptions, propre à chaque ligne.

::capture{inscriptions-table alt="La table Inscriptions : une ligne par inscription, avec l'adhérent (Marie, Paul, Léa…) et le sport (Judo, Tennis…). Marie apparaît deux fois, pour le judo et pour le yoga."}

:::pourquoi Comme un registre des inscriptions
Avant l'informatique, un club tenait un fichier des adhérents, un classeur par sport, et un registre où l'on notait chaque inscription : qui, quel sport, quel jour. La table de liaison, c'est ce registre.
:::

Pour remplir une table de liaison sans tout retaper, copiez-collez : une colonne copiée depuis une autre table se colle dans une colonne Référence, et Grist retrouve chaque ligne par la valeur affichée.

::exercice{table-inscriptions}

## Laquelle choisir ?

| Situation | Choix |
|---|---|
| Une seule valeur par ligne (le service d'un agent) | **Référence** |
| Plusieurs valeurs, et rien à dire sur le lien (les compétences d'un agent) | **Référence multiple** |
| Plusieurs valeurs, avec des informations sur chaque lien (date, montant, statut) | **Table de liaison** |

En cas de doute, choisissez la table de liaison : elle accepte tout ce que fait une référence multiple, et bien plus. Les colonnes Sport et Sport 2 des adhérents deviennent alors inutiles : vous pourrez les supprimer quand les formules qui les utilisent (le tarif, l'horaire) auront été reprises dans Inscriptions.

## À retenir

:::retenir
- Un adhérent a plusieurs sports, un sport a plusieurs adhérents : c'est une relation **plusieurs-à-plusieurs**.
- Des colonnes **Sport 1, Sport 2, Sport 3** sont le signe d'une structure à revoir.
- La **référence multiple** suffit quand le lien ne porte aucune information.
- Sinon, une **table de liaison** (Inscriptions) : une ligne par lien, une référence vers chaque table, et les informations du lien.
:::

::quiz
