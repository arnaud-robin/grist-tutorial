---
titre: Partager un document
objectifs:
  - choisir le bon rôle pour chaque personne (propriétaire, éditeur, lecteur)
  - inviter quelqu'un, et le prévenir soi-même
  - savoir quand utiliser, ou non, un lien public
duree: 20
prerequis: [tp-4]
---

## Un document, plusieurs personnes

Jusqu'ici, vous avez travaillé seul sur le document du Relais Sportif. Mais un outil de suivi sert rarement à une seule personne. La présidente veut que le trésorier note les règlements, et que les profs consultent la liste de leurs adhérents.

Dans Grist, on ne s'envoie pas de fichier par mail : **tout le monde travaille dans le même document**, en même temps. Une modification faite par le trésorier apparaît aussitôt chez la présidente. Il n'y a jamais deux versions qui divergent, ni de « Copie de Copie de adherents_v3_final.xlsx ».

Pour cela, il suffit de **partager** le document : donner à chaque personne un accès, avec un rôle.

:::attention Ce chapitre se lit sans manipulation
Le Grist de ce cours tourne dans votre navigateur, sans comptes ni serveur : le bouton de partage n'y est pas disponible. Les captures de ce chapitre viennent d'un Grist installé sur un serveur, comme l'instance proposée aux agents publics : c'est ce que vous trouverez chez vous.
:::

## Les trois rôles

Chaque personne qui a accès à un document y a un **rôle**. Il y en a trois.

| Rôle | Ce que la personne peut faire | Au Relais Sportif |
|---|---|---|
| **Propriétaire** | Tout : modifier les données et la structure, partager le document, régler les règles d'accès, le supprimer | Claire, la présidente |
| **Éditeur** | Lire et modifier les données, ajouter des tables, des colonnes, des pages. Pas de partage | Marc, le trésorier ; les profs |
| **Lecteur** (« Lecture seule » dans Grist) | Consulter, filtrer, trier pour soi, sans rien modifier | Un membre du bureau qui veut suivre les inscriptions |

Un [[propriétaire]] a tous les droits. Un [[éditeur]] peut tout modifier dans le document, sauf son partage. Un [[lecteur]] ne fait que consulter.

:::pourquoi Le moins possible, mais assez
Donnez à chacun le rôle le plus restreint qui lui permet de travailler. Un lecteur ne peut rien casser par erreur. Mais un collègue qui doit saisir des données a besoin d'être éditeur : sinon, il reviendra vers vous à chaque fois.
:::

Un document peut avoir plusieurs propriétaires. C'est même conseillé : si la seule propriétaire part en congé ou change de poste, plus personne ne peut gérer le partage.

## Inviter quelqu'un

Le partage se gère depuis le **bouton de partage** : l'icône de trois points reliés, en haut à droite du document. Choisissez **Gérer les utilisateurs**.

::capture{partager-menu alt="La barre du haut de Grist. Le bouton de partage, une icône de trois points reliés, est encadré. Sous lui, le menu ouvert ; sa première ligne, Gérer les utilisateurs, est encadrée."}

La fenêtre qui s'ouvre liste les personnes qui ont accès, avec leur rôle. Ici, Claire est propriétaire ; Karim et Marc sont éditeurs.

::capture{gerer-utilisateurs alt="La fenêtre Inviter des personnes à document. En haut, le champ Entrer l'adresse e-mail (étape 1) et le bouton Copier le lien (le lien à envoyer). Puis la liste : Claire Dumont, propriétaire ; karim.haddad@exemple.fr et marc.lefevre@exemple.fr, éditeurs, le rôle de Marc encadré (étape 2). En bas, le bouton Confirmer (étape 3)."}

Pour inviter quelqu'un :

1. tapez son **adresse e-mail** professionnelle, puis cliquez sur **Inviter un nouveau membre** (ou appuyez sur Entrée) ;
2. la personne arrive dans la liste avec le rôle **Lecture seule** : cliquez sur ce rôle pour le changer ;
3. cliquez sur **Confirmer**. Tant que vous n'avez pas confirmé, rien n'est enregistré.

::capture{inviter-membre alt="Dans le champ e-mail, l'adresse sophie.lemoine@exemple.fr est tapée. Juste dessous, une proposition est encadrée : Inviter un nouveau membre. Bulle : cliquez ici, ou appuyez sur Entrée."}

::capture{choisir-role alt="Le menu du rôle de Marc est ouvert. Il propose trois choix : Propriétaire, Éditeur, Lecture seule."}

Pour changer le rôle d'une personne, ou lui retirer l'accès (la corbeille au bout de sa ligne), revenez dans la même fenêtre, puis confirmez.

:::attention L'invitation n'envoie pas de mail
Sur l'instance Grist de l'administration, l'invitation **n'envoie pas de mail** à la personne invitée. La fenêtre le rappelle d'ailleurs, sous la liste. La personne ne sait donc pas qu'elle a accès au document. Prévenez-la vous-même, et envoyez-lui le **lien du document** : le bouton **Copier le lien**, en haut de la fenêtre, le copie pour vous. Elle devra se connecter avec l'adresse e-mail que vous avez invitée.
:::

Au Relais Sportif, Claire invite Marc comme éditeur, puis lui écrit : « Je t'ai donné accès au suivi des adhérents, voici le lien. Connecte-toi avec ton adresse du club. »

:::plus-loin Les accès hérités
Dans Grist, les documents sont rangés dans des **espaces de travail**, eux-mêmes dans une **équipe**. Une personne qui a accès à l'équipe ou à l'espace peut avoir accès à tous les documents qu'il contient. La fenêtre de partage l'indique (« Membres de l'espace d'équipe » sous le nom), et la ligne **Hériter des droits d'accès** permet de limiter cet héritage. Si un document est sensible, vérifiez qui y a accès par ce biais.
:::

## Le lien public

La même fenêtre propose un [[lien public]], sur la ligne **Accès public**. Désactivé, seules les personnes de la liste entrent. Activé, **toute personne qui a l'adresse du document** peut l'ouvrir, sans être invitée ni connectée.

::capture{acces-public alt="Le haut de la fenêtre de partage. Sur la ligne Accès public, la valeur Désactivé est encadrée. Bulle : désactivé, seules les personnes invitées entrent."}

C'est pratique pour publier des données ouvertes : les horaires des cours du club, le planning des salles municipales. Mais un lien circule vite, et on ne sait plus qui l'a.

:::attention Jamais de données personnelles en lien public
Les adhérents du club ont un nom, un e-mail, peut-être un téléphone : ce sont des données personnelles. Elles ne doivent jamais être accessibles par un lien public. En cas de doute, invitez les personnes une par une.
:::

Si vous voulez publier une partie seulement d'un document, deux pistes : un document à part, qui ne contient que les données publiques, ou des règles d'accès (chapitre suivant) qui limitent ce que voit une personne non connectée.

## Travailler à plusieurs

Quand plusieurs personnes ont le document ouvert, chacune voit les modifications des autres en direct. Quelques bonnes habitudes :

- **Une personne, un rôle** : pas de compte partagé « secretariat@… ». Grist note qui a fait chaque modification (chapitre 5.3).
- **Les filtres et les tris sont à vous** tant que vous ne les enregistrez pas : ils ne dérangent pas les autres.
- **La structure se change à froid** : renommer une colonne ou supprimer une table, c'est pour tout le monde. Prévenez avant.

## À retenir

:::retenir
- On partage un document au lieu d'envoyer des fichiers : tout le monde travaille dans **le même document**, en direct.
- Trois rôles : **propriétaire** (tout, y compris le partage), **éditeur** (modifier), **lecteur** (consulter).
- **Bouton de partage › Gérer les utilisateurs** : un e-mail, un rôle, **Confirmer**. Sur l'instance de l'administration, l'invitation **n'envoie pas de mail** : prévenez la personne et envoyez-lui le lien (**Copier le lien**).
- Le **lien public** ouvre le document à quiconque a l'adresse : jamais pour des données personnelles.
:::

::quiz
