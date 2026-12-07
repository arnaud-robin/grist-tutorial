---
titre: Importer des données
objectifs:
  - importer un fichier CSV dans une table existante
  - régler la correspondance des colonnes
  - mettre à jour des lignes existantes par import, sans doublon
duree: 30
prerequis: [2-4-references]
bacASable: p4-club
---

## Importer un fichier

Au forum des associations, trois personnes se sont inscrites sur l'ordinateur du club. Leur liste est dans un fichier [[CSV]]. Les ressaisir ? Grist sait les **importer**.

1. **Ajouter** › **Importer depuis un fichier**, puis choisissez le fichier sur votre ordinateur.
2. Grist ouvre la fenêtre **Importer depuis un fichier**. Sous **Table de destination**, choisissez la table qui recevra les lignes : **Adherents**. Avec « Nouvelle Table », Grist créerait une table à part.
3. Vérifiez la correspondance des colonnes (section suivante), puis **Importer**.

::capture{menu-importer alt="Le menu du bouton Ajouter : Ajouter une page, Ajouter une vue à la page, Ajouter une table vide, et Importer depuis un fichier, mis en évidence."}

Voici les deux fichiers des exercices de ce chapitre, à télécharger sur votre ordinateur :

- <a href="data:text/csv;charset=utf-8,%EF%BB%BFNom%2CPr%C3%A9nom%2CCourriel%2CSport%0D%0AGarcia%2CIn%C3%A8s%2Cines.garcia%40exemple.fr%2CNatation%0D%0ARoux%2CTom%2Ctom.roux%40exemple.fr%2CJudo%0D%0ALef%C3%A8vre%2CSarah%2Csarah.lefevre%40exemple.fr%2CYoga%0D%0A" download="nouveaux-adherents.csv">nouveaux-adherents.csv</a> (les trois nouveaux adhérents) ;
- <a href="data:text/csv;charset=utf-8,%EF%BB%BFNom%2CPr%C3%A9nom%2CE-mail%0D%0AMartin%2CMarie%2Cmarie.martin%40laposte.net%0D%0ADurand%2CPaul%2Cpaul.durand%40orange.fr%0D%0AGarcia%2CIn%C3%A8s%2Cines.garcia%40free.fr%0D%0A" download="nouveaux-emails.csv">nouveaux-emails.csv</a> (trois nouvelles adresses e-mail).

Grist importe aussi les classeurs Excel (.xlsx) et les fichiers JSON.

:::attention Des accents en désordre ?
Si « Inès » devient « InÃ¨s » dans l'aperçu, le fichier n'a pas été lu dans le bon encodage. Annulez, puis enregistrez le fichier en « CSV UTF-8 » depuis votre tableur, et importez-le à nouveau.
:::

## La correspondance des colonnes

Quand la table de destination existe, Grist affiche la [[correspondance des colonnes]] : pour chaque **Colonne Grist**, la **Colonne source** du fichier qui la remplit. Grist associe d'office les colonnes qui portent le même nom. Les autres restent sur **Passer** : elles ne reçoivent rien.

::capture{import-correspondance alt="La fenêtre Importer depuis un fichier, étape Cartographie de colonne, pour le fichier nouveaux-adherents.csv. Nom, Prénom et Sport sont associés aux colonnes du même nom ; E-mail est sur Passer, mis en évidence. L'aperçu montre Garcia Inès, Roux Tom et Lefèvre Sarah, sans e-mail. En bas : 2 champs non appariés dans l'importation, E-mail et Payé."}

Ici, le fichier appelle l'adresse « Courriel » : Grist ne devine pas que c'est l'**E-mail**. Cliquez sur la liste en face de E-mail et choisissez **Courriel**. L'aperçu à droite se met à jour : vérifiez-le avant d'importer.

Le sport du fichier est du texte (« Judo »). Comme la colonne Sport est une [[référence]], Grist le relie au sport du même nom dans la table Sports.

Le message « champs non appariés » en bas rappelle les colonnes qui resteront vides. Pour **Payé**, c'est voulu : les nouveaux n'ont pas encore payé.

::exercice{importer-nouveaux-adherents}

:::attention Importer deux fois, c'est doubler
Chaque import **ajoute** les lignes du fichier. Le même fichier importé deux fois donne des adhérents en double. En cas d'erreur, utilisez **Annuler** (la flèche en haut de Grist) juste après l'import.
:::

## Mettre à jour une table par import

Trois adhérents ont changé d'adresse e-mail. La secrétaire a un fichier avec leur nom, leur prénom et leur nouvelle adresse. Un import normal **ajouterait** trois lignes. Il faut plutôt **mettre à jour** les lignes qui existent.

Dans la fenêtre d'import, cochez **Mettre à jour les enregistrements existants**. Grist demande alors sur quels [[champs de fusion]] reconnaître un adhérent : « Fusionner les lignes si ces champs correspondent ». Choisissez **Nom** et **Prénom**.

::capture{import-fusion alt="La fenêtre d'import pour nouveaux-emails.csv. La case Mettre à jour les enregistrements existants est cochée. En dessous, Fusionner les lignes si ces champs correspondent, avec la liste Sélectionner les champs pour l'appairage, mise en évidence."}

Pour chaque ligne du fichier, Grist cherche un adhérent qui a les mêmes nom et prénom :

- s'il le trouve, il met à jour ses colonnes associées (ici, E-mail) ;
- sinon, il l'ajoute comme nouvel adhérent.

Les colonnes sur **Passer** ne changent pas : laissez Sport et Payé sur Passer, sinon ils seraient vidés. Et vérifiez la ligne E-mail : si elle affiche « Passer », choisissez la colonne **E-mail** du fichier, sinon rien ne changera.

:::attention Ne fusionnez pas sur ce qui change
Fusionner sur l'E-mail ne marcherait pas : c'est justement lui qui change, Grist ne reconnaîtrait personne et ajouterait trois adhérents. Les champs de fusion doivent rester les mêmes dans la table et dans le fichier.
:::

::exercice{importer-maj-emails}

## À retenir

:::retenir
- **Ajouter** › **Importer depuis un fichier** ajoute les lignes d'un CSV ou d'un Excel à une table.
- Choisissez la **table de destination** : la table existante, pas « Nouvelle Table ».
- Réglez la **correspondance des colonnes** : Grist n'associe tout seul que les colonnes de même nom.
- **Mettre à jour les enregistrements existants**, avec des **champs de fusion** qui ne changent pas (nom et prénom), met à jour sans créer de doublon.
:::

::quiz
