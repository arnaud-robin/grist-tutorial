---
titre: "TP 3 · Les comptes du club"
objectifs:
  - mettre en place les calculs d'un vrai document, sans pas à pas
  - combiner conditions, références et lookupRecords
  - vérifier que tout suit quand les données changent
duree: 45
prerequis: [3-6-reparer]
---

## La situation

C'est la rentrée au Relais Sportif. Le trésorier en a assez des calculs à la main : chaque année, il recalcule les tarifs réduits, cherche qui n'a pas fini de payer et compte les inscrits de chaque cours pour savoir s'il reste de la place. Il vous demande de faire faire tout cela par Grist.

Le document contient les deux tables que vous connaissez :

- **Sports** : le nom, le prix d'une séance, le nombre de séances, le tarif (déjà calculé), l'horaire et le nombre de **places** du cours. Cette année, le tennis n'a que 3 places et le yoga une seule ;
- **Adherents** : le nom, le prénom, l'e-mail, le sport (une référence), une case **Étudiant** et le **montant payé** jusqu'ici.

## L'énoncé

Le bureau a fixé les règles suivantes.

1. **Les tarifs.** Chaque adhérent paie le tarif de son sport. Les étudiants paient moitié prix.
2. **Le reste à payer.** Pour chaque adhérent, le trésorier veut voir ce qu'il doit encore : son tarif, moins ce qu'il a déjà payé.
3. **Les places restantes.** Pour chaque sport, combien de places reste-t-il ? Ce sont les places du cours, moins le nombre d'adhérents inscrits.
4. **L'alerte « complet ».** Le secrétariat doit voir d'un coup d'œil les cours pleins : une colonne affiche « Complet » quand il ne reste plus aucune place, et rien sinon.

Aucune valeur ne doit être tapée à la main : quand un tarif change, qu'un adhérent paie, s'inscrit ou change de sport, tout doit se mettre à jour tout seul. Le correcteur le vérifiera en modifiant lui-même les données.

:::pourquoi Pourquoi pas de pas à pas ?
Dans votre service, personne ne vous dira quelle formule écrire : vous partirez d'un besoin. Ce TP vous y prépare. Si vous bloquez, les indices vous mettent sur la piste, et chaque chapitre de la partie reste à portée de clic.
:::

::exercice{comptes-du-club}

## Pour réussir

- Commencez par la table Adherents, puis la table Sports.
- Une colonne calculée peut servir dans une autre formule : le reste à payer peut utiliser votre colonne Tarif.
- Les noms des colonnes sont libres. Le correcteur les trouve par leurs valeurs.
- Une erreur en **#** ? Ouvrez la cellule avec `Entrée` et lisez le message (chapitre [Réparer une formule](#/chapitre/3-6-reparer)).
