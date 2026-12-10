---
titre: Aller plus loin
objectifs:
  - ajouter une vue personnalisée de la galerie (calendrier, carte, bouton d'action)
  - n'accorder à un widget que l'accès dont il a besoin, et lui indiquer ses colonnes
  - savoir ce que permettent l'API, les webhooks et les intégrations
  - trouver de l'aide pour continuer seul
duree: 45
prerequis: [5-3-historique]
bacASable: bac-5-4
---

## Ce que vous savez déjà faire

Vous savez construire un document bien rangé, le calculer, le présenter, collecter des données et le partager en sécurité. C'est l'essentiel : la plupart des outils de suivi d'un service n'ont besoin de rien d'autre.

Ce dernier chapitre ouvre Grist sur l'extérieur. D'abord les **vues personnalisées**, que vous allez manipuler : un calendrier, une carte, un bouton. Puis ce qui relie Grist à d'autres logiciels : l'API, les webhooks, les intégrations.

Le club a ajouté deux tables à son document : **Lieux** (le gymnase, la piscine, les courts, la salle de yoga, avec leurs coordonnées) et **Seances** (les cours de cette semaine et de la suivante, avec leur début et leur fin).

## Les vues personnalisées

En plus des tables, fiches, graphiques et formulaires, Grist propose des [[vues personnalisées|vue personnalisée]]. Ce sont de petites applications web, appelées *widgets*, qui affichent les données d'une table autrement : un calendrier, une carte, un tableau Kanban…

On les ajoute comme les autres vues : **Ajouter › Ajouter une vue à la page**, puis le type **Personnalisée**, et la table à montrer.

::capture{vue-personnalisee alt="La fenêtre Choisir la vue : la liste des types de vues (Table, Fiche, Liste de fiches, Formulaire, Graphique, Personnalisée), avec Personnalisée mise en évidence, et à droite la liste des tables du document."}

Grist ouvre alors la **galerie** des widgets : plus de trente widgets, chacun avec une description. Une étiquette dit d'où il vient :

- **Widget Grist** : écrit et entretenu par l'équipe de Grist (calendrier, carte, bouton d'action, Markdown…) ;
- **Widget de la communauté** : écrit par d'autres (une administration, une association, un développeur…), puis vérifié par l'équipe Grist de la DINUM avant d'entrer dans la galerie (géocodeur, codes SIREN, Kanban, envoi de mails…).

Choisissez un widget, puis **Ajouter un widget** : la vue apparaît sur la page, et le panneau de création s'ouvre à droite pour la régler.

:::essayez galerie-widgets
Sur la page **Seances**, ouvrez **Ajouter › Ajouter une vue à la page**, choisissez **Personnalisée** et les données **Seances**, puis **Ajouter à la page**. Dans la galerie, tapez « inspecter » dans **Rechercher**, choisissez **Inspecter la table**, puis **Ajouter un widget**. Dans le panneau de création, à droite, cliquez sur **Accepter** : le widget affiche les séances telles qu'il les reçoit de Grist, colonne par colonne.
:::

## L'accès aux données

Un widget est une page web chargée depuis une adresse, hors de Grist. Il ne voit vos données que si vous le lui permettez. Sous **Niveau d'accès**, dans le panneau de création, le widget dit ce qu'il demande, et vous choisissez :

| Niveau d'accès | Le widget peut… | Par exemple |
|---|---|---|
| **Pas d'accès au document** | ne rien lire | une page d'explication, qui n'affiche pas vos données |
| **Lire les données source sélectionnées** | lire la table de la vue, et rien d'autre | la carte, le QR code |
| **Accès complet au document** | lire et modifier tout le document | le calendrier (pour déplacer un événement), le bouton d'action |

Cliquez sur **Accepter** pour donner ce que le widget demande, ou choisissez un autre niveau dans la liste.

:::attention Un widget, c'est un programme
N'accordez que l'accès nécessaire. Un widget qui n'a besoin que de lire une table n'a pas à pouvoir modifier tout le document. Et méfiez-vous d'une **URL personnalisée** (la première carte de la galerie) qu'on vous aurait envoyée : c'est un programme que personne n'a vérifié pour vous, contrairement à ceux de la galerie.
:::

## Choisir les colonnes

Un widget ne connaît pas vos colonnes : un calendrier attend une *date de début* et un *titre*, une carte une *latitude* et une *longitude*. Dans le panneau de création, sous le niveau d'accès, il liste ce qu'il attend ; pour chaque ligne, choisissez la colonne de votre table qui y correspond. Celles marquées **(facultatif)** peuvent rester vides.

Grist ne propose que les colonnes du bon type : pour une date, seulement les colonnes Date ou Date et heure. Si la liste est vide, c'est que votre table n'a pas de colonne de ce type.

::exercice{vue-calendrier-seances}

::exercice{carte-lieux}

## Un bouton d'action

Le widget **Bouton d'action** affiche un bouton qui modifie les données d'un clic. Ce que fait le bouton n'est pas réglé dans le widget, mais dans une **colonne de formule** : pour chaque ligne, la formule décrit le bouton de cette ligne.

```formule
{
  "button": "Marquer payé",
  "description": "Règlement reçu",
  "actions": [
    ["UpdateRecord", "Adherents", $id, {"Reglement": "Payé"}]
  ],
}
---
`"button"` : le texte écrit sur le bouton
`"description"` : l'explication, qui s'affiche au survol
`"actions"` : ce que fait un clic, entre crochets
`"UpdateRecord"` : modifier une ligne…
`"Adherents"` : … de la table Adherents…
`$id` : … la ligne de cet adhérent (son identifiant)…
`{"Reglement": "Payé"}` : … en mettant « Payé » dans la colonne Reglement
```

Les noms de la table et de la colonne s'écrivent entre guillemets, avec leur **identifiant** : `Reglement`, sans accent, comme dans `$Reglement`. Et `$id` est l'identifiant de la ligne : chaque adhérent a ainsi son propre bouton, qui ne modifie que sa ligne.

Le widget montre le bouton de la ligne sélectionnée : réglez son **Sélectionner par** sur la table, comme pour une fiche. Il a besoin de l'**accès complet**, pour modifier le document.

:::pourquoi Un bouton plutôt qu'une saisie ?
Le bouton ne fait rien de plus qu'une saisie : il évite les erreurs (« Payé », « payé », « Paye »…) et va plus vite. Ses modifications passent par Grist comme les vôtres : elles sont dans l'historique, et les règles d'accès s'appliquent. Un bouton ne permet jamais de modifier ce que vous n'avez pas le droit de modifier.
:::

::exercice{bouton-marquer-paye}

## D'autres widgets utiles

La galerie contient bien d'autres widgets. Quelques-uns, utiles dans un service :

| Widget | À quoi il sert |
|---|---|
| **Géocodeur** | Trouve la latitude et la longitude d'adresses, avec la Base adresse nationale. Ensuite, la carte |
| **Codes SIREN** | Retrouve le numéro SIREN d'une organisation à partir de son nom |
| **Codes collectivités territoriales** | Retrouve le code INSEE d'une commune, d'un département, d'une région |
| **Envoi de mails en lot** | Envoie un mail à une liste de contacts tenue dans Grist |
| **Kanban** | Des cartes à faire glisser entre des colonnes (« À faire », « En cours », « Fait ») |
| **Tableau croisé dynamique** | Croise deux colonnes, comme dans un tableur |
| **Formulaire interne** | Un formulaire de saisie réservé aux personnes qui ont accès au document |

Certains interrogent un service extérieur, comme la Base adresse nationale : ils lui envoient les données qu'ils traitent, par exemple vos adresses. Lisez leur description, et posez-vous les questions de la section « Les intégrations », plus bas.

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

## Où trouver de l'aide

- **Le forum Grist** : [forum.grist.libre.sh](https://forum.grist.libre.sh/), en français. Cherchez si quelqu'un a déjà posé votre question, ou posez-la : la communauté y répond.
- **La documentation de Grist**, en anglais, pour l'API et les webhooks : [support.getgrist.com/api](https://support.getgrist.com/api/). Elle décrit chaque opération, avec des exemples.
- **Ce cours** : la recherche, le glossaire et l'aide-mémoire restent disponibles. Revenez-y quand vous construisez votre propre document.

Et surtout : faites-vous un petit document d'essai, et essayez. Avec l'historique et les copies de travail, vous ne risquez rien.

## À retenir

:::retenir
- Une **vue personnalisée** s'ajoute avec **Ajouter une vue à la page › Personnalisée**, puis un widget de la galerie : calendrier, carte, bouton d'action…
- Un widget est un programme : sous **Niveau d'accès**, n'accordez que ce qu'il demande (**lire** la table pour une carte, **accès complet** pour un calendrier ou un bouton).
- Dans le panneau de création, indiquez au widget **quelle colonne** joue quel rôle (date de début, titre, latitude…).
- Un **bouton d'action** est décrit par une colonne de formule : `"button"`, `"description"`, `"actions"`, avec `$id` pour la ligne de chacun.
- L'**API** permet à un programme de lire et modifier vos données ; un **webhook** prévient un autre service quand des lignes changent. Une clé d'API se garde comme un mot de passe.
- Avant de relier un document à un service extérieur, vérifiez où vont les données.
:::

::quiz
