---
titre: "TP 4 · Le tableau de bord du club"
objectifs:
  - organiser un document en pages utiles à chacun
  - construire un tableau de bord qui se calcule tout seul
  - préparer un formulaire d'inscription
duree: 45
prerequis: [4-2-filtrer-trier, 4-3-lier-vues, 4-4-analyser, 4-5-formulaires]
---

## Le contexte

L'assemblée générale du Relais Sportif approche. Le bureau a trois demandes :

- le **trésorier** veut suivre les impayés et connaître, par sport, ce qui reste à encaisser ;
- les **professeurs** veulent voir, sport par sport, qui est inscrit ;
- la **secrétaire** ne veut plus recopier les fiches d'inscription papier.

Le document contient la table **Sports** et la table **Adherents**, avec leur colonne **Payé** (case à cocher), **Reste à payer** (une formule) et **Inscrit le** (la date du jour, remplie toute seule à la création d'une ligne). À vous d'en faire l'outil du club. Il n'y a pas de pas à pas : chaque demande renvoie au chapitre qui l'explique.

## 1. La page Impayés

Une page **Impayés** ne montre que les adhérents qui n'ont pas payé. Le filtre est pour tout le monde (enregistré), et les plus grosses sommes dues sont en haut. Voir [Filtrer et trier](#/chapitre/4-2-filtrer-trier).

## 2. La page Sports

Une page **Sports** montre la liste des sports et, à côté, les adhérents du sport sélectionné. Voir [Lier des vues](#/chapitre/4-3-lier-vues).

## 3. Le tableau de bord

Une page **Tableau de bord** donne, pour chaque sport, le nombre d'inscrits et le montant qui reste à payer, avec un graphique de ces chiffres. Voir [Analyser](#/chapitre/4-4-analyser).

## 4. Les impayés en rouge

Dans la table des adhérents, ceux qui n'ont pas payé s'affichent en rouge, et redeviennent normaux dès qu'ils paient.

## 5. Le formulaire d'inscription

Un formulaire remplit la table des adhérents. Il demande le nom, le prénom, l'e-mail et le sport (obligatoire). Il ne demande pas le paiement, et il a un vrai titre. Voir [Les formulaires](#/chapitre/4-5-formulaires).

:::attention Ce que vérifie le correcteur
Il ne regarde pas les noms de vos pages : il regarde ce qu'elles montrent. Puis il joue la vie du club : Paul paie, Zoé s'inscrit au judo, une personne envoie le formulaire. Vos pages, vos chiffres et vos couleurs doivent suivre tout seuls.
:::

::exercice{tp4-tableau-de-bord-club}
