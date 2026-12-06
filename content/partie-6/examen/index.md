---
titre: "Examen final : la mairie"
duree: 120
---

## La situation

Anne est secrétaire de mairie. Les demandes des habitants arrivent de partout : par le site de la commune, par téléphone, par mail, sur les réseaux sociaux. Jusqu'ici, elle les recopiait dans un tableau, puis les transférait par mail au bon service. Certaines se perdent, personne ne sait où en est une demande, et les urgences attendent comme les autres.

Elle a recopié dans Grist les demandes de la semaine, telles qu'elles sont arrivées, dans la table **Demandes**. À vous de construire l'outil.

## Ce dont Anne a besoin

1. **Une demande est adressée à un service.** La commune a trois services : Voirie, État civil et Urbanisme. On doit pouvoir changer le nom d'un service à un seul endroit.
2. **Chaque demande a un numéro**, pour pouvoir en parler au téléphone, **la date à laquelle elle a été reçue**, remplie toute seule, et **un statut** : « Nouveau » à l'arrivée, puis « En cours » et « Traitée ».
3. **Certaines demandes sont urgentes.** Anne veut une page des **demandes prioritaires** : les urgentes qui ne sont pas encore traitées.
4. **Chaque service a sa page**, avec ses demandes. Une page montre **le détail d'une demande**, sur une fiche.
5. **Les agents commentent les demandes** (« appelé l'usager », « intervention prévue mardi »). Les commentaires d'une demande s'affichent avec elle, sur sa page.
6. **Les habitants déposent leurs demandes eux-mêmes**, par un formulaire : au moins l'objet de la demande et le service concerné.
7. **Chaque service ne voit que ses demandes.** Anne, propriétaire du document, voit tout.

Les agents de la mairie :

| Agent | E-mail | Service |
|---|---|---|
| Sophie Marchand | sophie.marchand@mairie-exemple.fr | Voirie |
| Karim Benali | karim.benali@mairie-exemple.fr | État civil |
| Julie Perrin | julie.perrin@mairie-exemple.fr | Urbanisme |

:::attention Les règles d'accès se règlent dans le simulateur
Dans cette version de Grist, qui tourne dans votre navigateur, les règles d'accès se règlent dans l'onglet **Règles d'accès (simulateur)** du panneau, comme au chapitre 5.2. « Voir en tant que » vous permet de vérifier ce que voit chaque agent.
:::

## Comment vous êtes noté

Le correcteur joue la vie de la mairie sur une copie de votre document :

1. une demande urgente arrive par le formulaire : elle doit recevoir un numéro, la date du jour et le statut « Nouveau » ;
2. elle doit apparaître dans les demandes prioritaires et sur la page de la Voirie ;
3. un agent la passe en « Traitée » : elle doit sortir des demandes prioritaires ;
4. un commentaire est ajouté : il doit s'afficher sur la page de cette demande, et seulement sur elle ;
5. (facultatif) chaque agent ne doit voir que les demandes de son service.

Il n'y a pas une seule bonne structure : une table des agents, ou non ; une urgence en case à cocher ou en choix… Tout ce qui répond aux besoins d'Anne est accepté.
