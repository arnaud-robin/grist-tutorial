---
titre: Aller plus loin
objectifs:
  - connaître les vues personnalisées (carte, calendrier, boutons d'action)
  - savoir ce que permettent l'API, les webhooks et les intégrations
  - trouver de l'aide pour continuer seul
duree: 15
prerequis: [5-3-historique]
---

## Ce que vous savez déjà faire

Vous savez construire un document bien rangé, le calculer, le présenter, collecter des données et le partager en sécurité. C'est l'essentiel : la plupart des outils de suivi d'un service n'ont besoin de rien d'autre.

Ce dernier chapitre fait le tour de ce que Grist propose encore. Il n'y a pas d'exercice : l'objectif est de savoir que ces possibilités existent, et où chercher le jour où vous en aurez besoin.

## Les vues personnalisées

En plus des tables, fiches, graphiques et formulaires, Grist propose des [[vues personnalisées|vue personnalisée]]. Ce sont de petites applications web, appelées *widgets*, qui affichent les données d'une table autrement.

On les ajoute comme les autres vues : **Ajouter › Ajouter une vue à la page**, puis le type **Personnalisée**.

::capture{vue-personnalisee alt="La fenêtre Choisir la vue : la liste des types de vues (Table, Fiche, Liste de fiches, Formulaire, Graphique, Personnalisée), avec Personnalisée mise en évidence, et à droite la liste des tables du document."}

Grist ouvre alors une galerie de widgets prêts à l'emploi. Les noms sont souvent en anglais. Parmi les plus utiles :

| Widget | À quoi il sert | Exemple |
|---|---|---|
| **Map** (carte) | Placer des lignes sur une carte, à partir d'une adresse ou de coordonnées | Les équipements sportifs de la commune |
| **Calendar** (calendrier) | Afficher des lignes comme des événements, par jour, semaine ou mois | Les cours du club, les réservations de salles |
| **Action button** (bouton d'action) | Un bouton qui modifie les données d'un clic | « Marquer comme payé », « Clôturer la demande » |
| **Copy to clipboard** | Copier une valeur d'un clic | Copier l'e-mail d'un adhérent |

Comme une fiche, une vue personnalisée peut suivre la ligne sélectionnée dans une autre vue de la page.

:::attention Un widget, c'est un programme
Un widget est une page web chargée depuis une adresse. Au moment de l'ajouter, Grist vous demande quel accès lui donner à vos données : n'accordez que ce qui est nécessaire. Sur l'instance de votre administration, la liste des widgets proposés peut être limitée : c'est voulu.
:::

## L'assistant de formules

Certaines installations de Grist proposent un **assistant de formules** : vous décrivez en français ce que vous voulez calculer, et il propose une formule. Il s'appuie sur un service d'intelligence artificielle, que l'administrateur de l'instance doit avoir activé.

Si vous l'avez, relisez toujours la formule proposée, et vérifiez son résultat sur quelques lignes, comme vous l'avez appris dans la partie 3. Ne lui confiez pas de données personnelles dans votre description.

## L'API et les webhooks

Grist peut aussi parler à d'autres logiciels, sans passer par l'écran.

L'[[API]] est une porte d'entrée pour les programmes. Avec une **clé d'API**, liée à votre compte, un programme peut lire les lignes d'une table, en ajouter ou en modifier. C'est ainsi qu'un site web peut afficher les horaires du club tenus dans Grist, ou qu'un script peut importer chaque nuit les données d'un autre outil.

Un [[webhook]] fait l'inverse : c'est Grist qui prévient un autre service. On le règle dans les paramètres du document : « quand une ligne est ajoutée ou modifiée dans la table Demandes, envoyer ses données à telle adresse ».

:::attention Une clé d'API vaut un mot de passe
Une clé d'API donne les mêmes droits que vous sur tous vos documents. Ne l'écrivez jamais dans un document partagé, ni dans un mail. Si elle a fuité, supprimez-la et créez-en une nouvelle.
:::

## Les intégrations

L'API et les webhooks permettent de relier Grist à des outils d'automatisation, sans écrire de programme : par exemple n8n, Make ou Zapier. Vous composez un scénario : « quand une demande arrive dans Grist, envoyer un message à l'équipe ».

Avant de relier un document à un service extérieur, posez-vous les bonnes questions : où vont les données ? Qui y a accès ? Le service est-il autorisé par votre administration ? En cas de doute, demandez à votre responsable de la sécurité informatique ou à votre délégué à la protection des données.

## Grist dans l'administration

Grist est un logiciel libre. La DINUM, la direction interministérielle du numérique, le propose aux agents publics sur une instance de l'État. Vos documents y sont hébergés par l'administration, et vous vous y connectez avec votre compte professionnel.

Selon les choix de l'instance, certaines fonctions décrites dans ce chapitre peuvent ne pas être disponibles, ou l'être avec des limites : l'assistant de formules, certains widgets, les webhooks vers des services extérieurs. Renseignez-vous auprès de votre service ou de l'équipe qui accompagne les utilisateurs.

## Où trouver de l'aide

- **La documentation officielle de Grist**, en anglais, très complète : [support.getgrist.com](https://support.getgrist.com). Elle décrit chaque fonction, avec des exemples : cherchez par exemple « access rules », « custom widgets » ou « API ».
- **Le site de Grist** : [www.getgrist.com](https://www.getgrist.com), avec des modèles de documents.
- **Ce cours** : la recherche, le glossaire et l'aide-mémoire restent disponibles. Revenez-y quand vous construisez votre propre document.

Et surtout : faites-vous un petit document d'essai, et essayez. Avec l'historique et les copies de travail, vous ne risquez rien.

## À retenir

:::retenir
- Les **vues personnalisées** (carte, calendrier, bouton d'action…) s'ajoutent avec **Ajouter une vue à la page › Personnalisée**. N'accordez à un widget que l'accès nécessaire.
- L'**assistant de formules**, s'il est activé, propose des formules : relisez-les et vérifiez-les.
- L'**API** permet à un programme de lire et modifier vos données ; un **webhook** prévient un autre service quand des lignes changent. Une clé d'API se garde comme un mot de passe.
- Avant de relier un document à un service extérieur, vérifiez où vont les données.
- La documentation officielle : support.getgrist.com.
:::

::quiz
