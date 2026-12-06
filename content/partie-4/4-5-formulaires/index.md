---
titre: Les formulaires
objectifs:
  - créer un formulaire qui remplit une table
  - choisir les champs demandés et ceux qui sont obligatoires
  - comprendre ce que deviennent les colonnes absentes du formulaire
duree: 35
prerequis: [4-1-vues, 4-2-filtrer-trier]
bacASable: p4-inscriptions
---

## Créer un formulaire

À chaque rentrée, la secrétaire du Relais Sportif recopie des dizaines de fiches papier. Avec un [[formulaire]], ce sont les futurs adhérents qui remplissent leur fiche eux-mêmes : chaque réponse envoyée devient **une nouvelle ligne** de la table.

Dans Grist, un formulaire est une vue comme les autres. On le crée sur la table qui recevra les réponses :

1. **Ajouter** › **Ajouter une page**.
2. Choisissez **Formulaire**, puis les données **Adherents**, et **Ajouter une page**.

Grist ouvre l'éditeur du formulaire, avec un champ par colonne. Ce que vous voyez est ce que verront les personnes qui le remplissent.

:::pourquoi Pourquoi pas un formulaire en ligne ailleurs ?
Les réponses d'un formulaire externe arrivent dans un autre outil, qu'il faut ensuite recopier ou importer. Ici, elles arrivent directement dans la table Adherents, avec le sport relié à la table Sports.
:::

## Choisir les champs

Le formulaire ne doit demander que ce que la personne sait et a le droit de remplir. Une case **Payé** dans le formulaire d'inscription ? Chacun pourrait cocher qu'il a payé !

- **Retirer un champ** : cliquez dessus, puis sur la petite croix en haut à droite, ou décochez-le dans le panneau de création, onglet **Formulaire**, liste **Utilisé**.
- **Remettre un champ** : il est dans la liste **Non utilisé** de cet onglet.
- **Rendre un champ obligatoire** : cliquez dessus, panneau de création, onglet **Champ** › **Champ obligatoire**. Un astérisque rouge apparaît à côté de son nom.

::capture{editeur-formulaire alt="L'éditeur du formulaire Inscription au Relais Sportif, avec les champs Nom, Prénom, E-mail et Sport. Le champ Sport est sélectionné ; dans le panneau de création, onglet Champ, la case Champ obligatoire est cochée. En bas, les boutons Aperçu et Publier."}

Un [[champ obligatoire]] empêche d'envoyer une réponse incomplète : sans sport, une inscription ne sert à rien.

Pour une colonne de type Référence, comme **Sport**, le formulaire propose une liste des sports de la table Sports : impossible de taper « judô » ou « Tenis ».

:::attention Un formulaire anonyme ne demande pas qui répond
Pour un questionnaire de satisfaction, retirez tout champ qui permet de savoir qui répond. Laisser le champ « facultatif » ne suffit pas : quelqu'un finira par le remplir.
:::

## Titre et description

En haut du formulaire, Grist met « Titre du formulaire » et « Votre description se place ici. ». Double-cliquez dessus pour écrire les vôtres : un titre clair, et une phrase qui dit à quoi sert le formulaire et ce qui se passe ensuite (« Le trésorier vous contactera pour le paiement. »).

Vous pouvez aussi double-cliquer sur le texte du bouton d'envoi pour le changer.

## Les valeurs par défaut

Que deviennent les colonnes qui ne sont pas dans le formulaire ? Elles reçoivent leur [[valeur par défaut]] :

- **Payé** est une case : elle arrive **décochée**. Le nouvel adhérent apparaît donc dans la page **Impayés** du chapitre 4.2, tout seul.
- **Inscrit le** a une formule d'initialisation, `TODAY()` : elle reçoit la **date du jour** de l'envoi.
- **Reste à payer** est une formule : elle se calcule, comme pour toute ligne.

C'est ce qui rend le formulaire sûr : le futur adhérent ne remplit que ce qui le concerne, et Grist complète le reste.

::exercice{formulaire-inscription}

:::plus-loin Publier, dans un vrai Grist
Dans un Grist installé sur un serveur, le bouton **Publier** met le formulaire en ligne, et **Partager** donne son lien : vous l'envoyez par e-mail, l'affichez sur un QR code au forum des associations… Chaque réponse arrive dans la table.

Ce Grist de formation tourne entièrement dans votre navigateur, sans serveur : il ne peut pas publier de formulaire. Ici, le vérificateur **simule** l'envoi d'une réponse, pour montrer où elle arrive.
:::

::exercice{formulaire-avis-anonyme}

## À retenir

:::retenir
- Un **formulaire** est une vue : chaque réponse ajoute une ligne à sa table.
- Ne gardez que les champs que la personne doit remplir ; rendez **obligatoires** ceux sans lesquels la réponse est inutile (onglet **Champ**).
- Les colonnes absentes du formulaire reçoivent leur **valeur par défaut** : case décochée, date du jour avec `TODAY()`, formules calculées.
- Dans un vrai Grist, on **publie** le formulaire puis on partage son lien.
:::

::quiz
