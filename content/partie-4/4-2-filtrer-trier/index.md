---
titre: Filtrer et trier
objectifs:
  - distinguer un filtre pour soi d'un filtre enregistré pour tous
  - épingler un filtre et enregistrer un tri
  - créer des pages filtrées qui se mettent à jour toutes seules
duree: 35
prerequis: [4-1-vues]
bacASable: p4-club
---

## Filtrer : cacher sans supprimer

Un filtre cache les lignes qui ne vous intéressent pas. Il ne supprime rien : les lignes cachées sont toujours dans la table, et réapparaissent dès qu'on retire le filtre.

Pour filtrer une colonne, survolez son en-tête, ouvrez son petit menu (la flèche à droite du nom) et choisissez **Filtrer les données**. Grist liste les valeurs de la colonne, avec le nombre de lignes pour chacune. Décochez celles que vous voulez cacher.

Pour une case à cocher comme **Payé**, les valeurs s'appellent **true** (cochée) et **false** (non cochée). Le menu de filtre de cette version affiche certains boutons en anglais : **Close** applique le filtre, **Cancel** l'abandonne.

## Filtrer pour soi ou pour tous

Juste après avoir filtré, deux choses apparaissent :

- le filtre s'affiche comme un bouton dans la **barre des filtres**, au-dessus de la table ;
- en haut à droite de la vue, un bouton vert **Enregistrer** et une flèche pour revenir en arrière.

Tant que vous n'avez pas cliqué sur **Enregistrer**, c'est un [[filtre pour soi]] : vous seul le voyez, et il disparaît quand le document est rechargé. C'est parfait pour une recherche rapide (« qui fait du tennis ? »), sans déranger vos collègues.

::capture{filtre-pour-soi alt="La table des adhérents filtrée sur Payé : seuls Paul, Léa, Hugo et Nathan restent. Un bouton Payé apparaît dans la barre des filtres, et en haut à droite le bouton vert Enregistrer est mis en évidence."}

:::essayez filtre-pour-soi-essai
Dans la table des adhérents, filtrez la colonne **Sport** pour ne garder que le judo : menu de la colonne › Filtrer les données, décochez les autres sports, puis **Close**. Ne cliquez pas sur Enregistrer : c'est un filtre pour vous.
:::

Quand vous cliquez sur **Enregistrer**, le filtre fait partie de la vue : tout le monde le voit, à chaque ouverture. La flèche à côté d'Enregistrer, elle, annule vos changements non enregistrés.

## Épingler un filtre

Un filtre enregistré peut être **épinglé** : il reste affiché dans la barre des filtres. Un [[filtre épinglé]] dit à chacun « attention, cette vue ne montre pas tout », et permet de le modifier d'un clic. Un filtre créé depuis le menu d'une colonne est épinglé d'office.

Pour voir tous les filtres et tris d'une vue, cliquez sur l'icône **Trier et filtrer**, en haut à droite de la vue. L'épingle verte, à droite d'un filtre, l'épingle ou le désépingle ; la corbeille le supprime.

::capture{menu-tri-filtre alt="Le menu Trier et filtrer : la section TRI contient Reste à payer, la section FILTRE contient Payé avec une épingle verte et une corbeille."}

## Trier et enregistrer

Trier range les lignes dans un ordre : par nom, par montant… Menu de la colonne › **Trier** › **A-Z** (croissant) ou **Z-A** (décroissant). Comme un filtre, un tri est d'abord pour vous ; **Enregistrer** en fait un [[tri enregistré]], le même pour tout le monde.

Trier ne change pas les données, seulement l'ordre d'affichage dans cette vue.

## Une page pour les impayés

Plutôt que de filtrer la page Adherents (et de priver tout le monde de la liste complète), on crée une **page dédiée** : une nouvelle page, avec la table des adhérents, filtrée et triée. Le trésorier ouvre sa page Impayés, la secrétaire garde sa liste complète.

Une page se renomme dans la liste de gauche : survolez son nom, cliquez sur **…** › **Renommer**. Grist nomme les nouvelles pages « New page » : pensez à les renommer.

::exercice{page-impayes}

::capture{filtre-epingle alt="La page Impayés : la barre des filtres montre le bouton Payé, épinglé ; la table ne montre que Paul, Nathan, Léa et Hugo, du plus grand reste à payer au plus petit."}

La page se met à jour toute seule : quand le trésorier coche « Payé » pour Paul, Paul quitte la page. C'est ce que vérifie le correcteur.

À vous maintenant, sans pas à pas.

::exercice{page-payes}

:::plus-loin Dupliquer une page
Menu **…** d'une page › **Dupliquer la page** crée une copie, avec ses vues, filtres et tris. Pratique pour faire la page Payés à partir de la page Impayés : il suffit ensuite de changer le filtre et le tri de la copie.
:::

## À retenir

:::retenir
- Un filtre cache des lignes sans les supprimer : menu de la colonne › **Filtrer les données**.
- Tant qu'on n'a pas cliqué sur **Enregistrer**, un filtre ou un tri est **pour soi**, et il disparaît au rechargement.
- Un filtre **épinglé** reste visible dans la barre des filtres ; tout se règle dans **Trier et filtrer**.
- Une page dédiée, filtrée et triée, se met à jour toute seule quand les données changent.
:::

::quiz
