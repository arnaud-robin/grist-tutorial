# PRD — Formation Grist en ligne

Dec 6, 2026 · @Arnaud Robin

## 1. Contexte et objectifs

Le site « Formation Grist » est un cours en ligne gratuit et autonome, qui tourne entièrement dans le navigateur. Il amène un agent public de zéro jusqu'à la construction d'un outil Grist complet, avec des exercices vérifiés automatiquement dans un vrai Grist. Le modèle est celui du Site du Zéro, en mieux : un cours rédigé, progressif, et une pratique vérifiée à chaque étape.

**Existant**

- **La formation sur place du Pôle Coaching** : une journée « Grist : simplifier son quotidien en l'outillant », avec un fil rouge (l'association Le Relais Sportif), un atelier mairie l'après-midi et un temps sur les cas d'usage. Elle est efficace mais coûte beaucoup de temps et ne passe pas à l'échelle.
- **Les ressources de Grist Labs** : des vidéos, un webinaire et des tutoriels sur des documents d'exemple, mais aucun exercice vérifié.
- **[Grist Speedrun](https://github.com/arnaud-robin/grist-speedrun)** : il prouve que Grist peut tourner dans le navigateur (grist-static) et que l'état du document peut être vérifié après chaque action. Le site part de ce socle.

**Problème.** Les formations théoriques ne forment pas. Sans pratique vérifiée, l'apprenant ne sait pas s'il a compris. Et tout le monde n'aura pas accès à une formation en direct.

**Objectifs de la v1**

1. Un agent sans aucune connaissance de Grist va seul jusqu'au TP final réussi, sans formateur et sans documentation externe.
2. Chaque notion est pratiquée dans un vrai Grist et vérifiée automatiquement.
3. Le site remplace la partie « bases » des journées sur place.
4. Le parcours se termine par une attestation de suivi en PDF, non vérifiable en v1.

**Indicateurs suivis** : le taux de complétion par chapitre, le taux d'échec et le nombre d'indices consultés par exercice, le nombre d'attestations délivrées. L'outil de mesure reste à décider (voir section 12).

## 2. Utilisateurs et principes

**Utilisateur principal : l'agent qui veut outiller son travail.** Il n'est pas technicien et connaît Excel. Il a un suivi à organiser (demandes, inventaire, inscriptions). Il apprend seul, par sessions de 15 à 30 minutes, sur un poste de l'administration.

**Utilisateurs secondaires**

- Les formateurs du Pôle Coaching, qui renvoient vers le site avant ou après une session, et vers un chapitre précis quand on leur pose une question.
- Les agents qui utilisent déjà Grist et veulent progresser, surtout sur les formules.

**Principes de conception**

1. **Autonome.** Tout est sur le site. Rien ne dépend d'un formateur ou d'une documentation externe.
2. **La pratique d'abord.** Chaque notion s'essaie tout de suite dans un vrai Grist, à côté du texte.
3. **Vérifier le résultat, pas la méthode.** Clavier, menus ou souris : seul l'état final du document compte.
4. **Une vérification tolérante.** On vérifie des propriétés, pas des noms exacts. Une majuscule ou un accent ne fait jamais échouer un exercice.
5. **Ne jamais bloquer.** Il y a toujours un moyen d'avancer : indice, démonstration, état corrigé. Seul l'examen final fait exception.
6. **Un ton simple et concret.** Vouvoiement chaleureux, phrases courtes, exemples tirés de l'administration (mairie, préfecture, association). Les termes techniques sont définis à leur première apparition.
7. **Rien ne quitte le navigateur.** Pas de compte, pas de serveur, aucune donnée de l'apprenant envoyée.

## 3. Périmètre de la v1

**Inclus**

- Un cours en 6 parties, de « pourquoi une base de données » au TP final de la mairie (section 4).
- Des chapitres rédigés, avec captures et animations générées automatiquement, et des blocs « Essayez » dans un Grist en direct.
- Un quiz à la fin de chaque chapitre, et des exercices vérifiés automatiquement.
- Une aide autonome : indices en 3 niveaux, diagnostic précis des erreurs, « Montrez-moi », « Passer en l'état corrigé ».
- La progression enregistrée dans le navigateur, avec export et import.
- Le TP final de la mairie comme examen, puis une attestation de suivi en PDF générée dans le navigateur.
- Les niveaux du Grist Speedrun intégrés comme exercices.
- Français uniquement, sur ordinateur.

**Hors périmètre de la v1**

- Les comptes utilisateurs, tout serveur applicatif, et l'attestation vérifiable (connexion ProConnect et vérification côté serveur). Le modèle de données doit permettre de l'ajouter plus tard.
- La construction du Grist personnel de l'apprenant : le parcours s'arrête au TP de la mairie, le vrai outil se fait ensuite sur l'instance Grist de son administration.
- Les exercices sur mobile. Le cours reste lisible sur téléphone, mais les exercices affichent « Utilisez un ordinateur ».
- La pratique réelle du partage entre plusieurs utilisateurs, de l'API et des webhooks : ces notions sont enseignées par le cours et les captures.
- Le classement partagé du speedrun.
- Les autres langues.

## 4. Programme pédagogique

Le cours compte 6 parties : 25 chapitres, 4 TP (fins des parties 2 à 5) et l'examen final (partie 6). Le fil rouge des parties 1 à 5 est l'association Le Relais Sportif, repris de la formation sur place. Le contenu du pptx actuel (exercices 1 à 13, atelier mairie) est réutilisé et enrichi.

Les types d'exercices (Pas à pas, À vous, Débogage, Refonte, Repérage, Modélisation, Défi chrono) sont définis en section 5. « Mutation » veut dire que le correcteur modifie lui-même une donnée pour vérifier que le résultat suit (section 6).

### Partie 1 · Comprendre

| Chapitre | Notions | Exercices | Ce qui est vérifié |
| --- | --- | --- | --- |
| 1.1 Pourquoi une base de données | Limites du tableur (doublons, recopie, versions multiples), source unique de vérité, tableur ou base de données, la place de Grist | Repérage : un faux Excel « fichier\_v3\_final\_OK », on clique sur les cellules qui posent problème | Les cellules sélectionnées correspondent aux problèmes attendus |
| 1.2 Les 3 règles | Une table = un sujet, une ligne = un enregistrement, une cellule = une information | Modélisation : répartir des colonnes dans les bonnes tables (glisser-déposer). Repérage : trouver la règle violée dans 4 tableaux | Répartition correcte, règle identifiée |
| 1.3 Modéliser avant de saisir | Penser la structure avant de saisir, il n'y a pas une seule bonne structure (une commande avec un ou plusieurs articles) | Modélisation : le Relais Sportif (exo 1 du pptx). Modélisation : les commandes à plusieurs articles (4 tables) | Propriétés du schéma : aucune information répétée, un lien entre les tables, la ligne de commande comme table à part |

### Partie 2 · Construire ses premières tables

| Chapitre | Notions | Exercices | Ce qui est vérifié |
| --- | --- | --- | --- |
| 2.1 L'interface | Accueil, document, pages, vues, panneau de création, données source | Visite guidée avec repères, puis 4 micro-manipulations (ouvrir le panneau, changer de page, ouvrir une fiche, ouvrir les données source) | Curseur, page active, panneau ouvert |
| 2.2 Le clavier | Se déplacer, sélectionner, saisir, lignes, annuler, colonnes | Défi chrono : niveaux 1 à 6 du speedrun, sans chrono la première fois | Vérifications existantes du speedrun |
| 2.3 Tables et colonnes | Créer une table, la renommer, ajouter, renommer, masquer des colonnes | Pas à pas : la table Sport (exo 2 du pptx) | Une table de sports avec 5 colonnes et 2 lignes |
| 2.4 Les types de colonnes | Texte, Numérique, Entier, Date, Case à cocher, Choix, Choix multiple, Pièce jointe | À vous : la table Adhérents (exo 3). Débogage : un Tarif en Texte (« 120 € », « 120,00 ») à convertir. Refonte : « Judo / judo / JUDO » à transformer en Choix propre | Types attendus, valeurs converties sans perte, 2 choix distincts seulement |
| 2.5 Les références | Type Référence, colonne d'affichage, champs rapportés | Pas à pas : relier chaque adhérent à son sport (exo 4). Pas à pas : afficher le tarif (exo 6). À vous : afficher l'horaire (exo 7) | Colonne Référence vers Sport. Mutation : l'horaire du judo change, il change chez les 4 judokas |
| 2.6 Plusieurs-à-plusieurs | Liste de références, table de liaison, quand choisir l'une ou l'autre | À vous : un 2e sport (exo 5, Sport 1 / Sport 2). Refonte : passer à une table Inscriptions, et voir pourquoi c'est mieux (un 3e sport, une date d'inscription) | Table Inscriptions avec 2 références, aucune inscription perdue |
| TP 2 · Le Relais Sportif | Toute la partie 2 | Construire la structure complète à partir d'un énoncé, sans pas à pas | Propriétés du schéma, types, références, données saisies |

### Partie 3 · Calculer

| Chapitre | Notions | Exercices | Ce qui est vérifié |
| --- | --- | --- | --- |
| 3.1 Première formule | Le signe =, $colonne, une seule formule pour toute la colonne, opérations | Pas à pas : la colonne Tarif (exo 8). Défi chrono : niveau 7 du speedrun | Colonne de formule. Mutation : un tarif change, le total suit |
| 3.2 Conditions et cellules vides | if / else, and / or, cases à cocher, cellule vide (None) | À vous : le reste à payer (exo 9). Série de 5 formules courtes « voici le résultat, écrivez la formule » | Mutation : on coche le règlement, le reste passe à 0 |
| 3.3 Texte et dates | Assembler du texte, majuscules, TODAY, DATEADD, écart entre deux dates | À vous : « Bonjour Marie », l'âge d'un adhérent, la date de fin d'abonnement | Résultats sur jeu de test et après mutation |
| 3.4 Donnée ou formule | Colonne de données ou de formule, formule d'initialisation, horodatage, valeur par défaut, convertir une formule en données | Pas à pas : date d'inscription automatique. À vous : statut « Nouveau » par défaut | Une nouvelle ligne ajoutée par le correcteur reçoit la date et le statut |
| 3.5 Parcourir les relations | $Référence.colonne, lookupRecords, lookupOne, len, SUM, listes de références | À vous : nombre d'adhérents par sport, montant encaissé par sport, places restantes | Mutation : on ajoute une inscription, les compteurs suivent |
| 3.6 Réparer une formule | Lire une erreur (#TypeError, #AttributeError, #NameError), pièges classiques | Débogage : 3 formules cassées à réparer | Plus d'erreur, résultats corrects sur jeu de test |
| TP 3 · Les comptes du club | Toute la partie 3 | Tarifs, reste à payer, places restantes, alerte « complet » | Résultats et mutations |

### Partie 4 · Présenter et collecter

| Chapitre | Notions | Exercices | Ce qui est vérifié |
| --- | --- | --- | --- |
| 4.1 Les vues | Table, Fiche, Fiches, Graphique, ajouter une vue à une page | Pas à pas : ajouter une vue Fiche des adhérents | Type et source de la vue |
| 4.2 Filtrer et trier | Filtres pour soi et filtres épinglés, tris enregistrés | Pas à pas : la page Impayés (exo 10). À vous : la page Payés (exo 11) | Filtre épinglé sur la bonne colonne et la bonne valeur. Mutation : on coche Paul, il change de page |
| 4.3 Lier des vues | « Sélectionnée par », pages maître-détail | À vous : une page Sports, avec les adhérents du sport sélectionné | Liaison entre les deux vues |
| 4.4 Analyser | Tables récapitulatives, graphiques, mise en forme conditionnelle | À vous : tableau de bord (inscrits par sport, montant dû), impayés en rouge | Table récapitulative groupée par sport, graphique, règle de mise en forme |
| 4.5 Les formulaires | Champs utilisés, champs obligatoires, valeurs par défaut, titre et description | Pas à pas : le formulaire d'inscription (exo 12). À vous : le formulaire d'avis anonyme (exo 13) | Champs du formulaire. Si possible (section 12) : une soumission simulée apparaît dans Impayés |
| 4.6 Importer des données | Import CSV et Excel, correspondance des colonnes, mise à jour d'une table par import | À vous : importer la liste des nouveaux adhérents, puis une mise à jour des e-mails | Lignes importées, pas de doublon |
| TP 4 · Le tableau de bord du club | Toute la partie 4 | Pages, filtres, tableau de bord, formulaire d'inscription | Configuration des vues et mutations |

### Partie 5 · Partager et sécuriser

| Chapitre | Notions | Exercices | Ce qui est vérifié |
| --- | --- | --- | --- |
| 5.1 Partager un document | Propriétaire, éditeur, lecteur, inviter, l'invitation n'envoie pas de mail, lien public | Cours, captures et quiz | Quiz |
| 5.2 Les règles d'accès | Règles par table, par colonne, par ligne, user.Email, « voir en tant que » | À vous : chaque prof ne voit que les adhérents de son sport, la colonne Règlement n'est modifiable que par le trésorier | Configuration des règles. Si possible (section 12) : simulation avec un utilisateur fictif |
| 5.3 Historique et sauvegardes | Historique des actions, instantanés, copies de travail | Cours, captures et quiz | Quiz |
| 5.4 Aller plus loin | Vues personnalisées (carte, calendrier), boutons d'action, API et webhooks, intégrations, assistant de formules | Cours et captures, sans exercice | Aucune vérification |
| TP 5 · Ouvrir le club aux profs | 5.1 à 5.3 | Règles d'accès du Relais Sportif | Configuration des règles |

### Partie 6 · Examen final : la mairie

L'énoncé reprend l'atelier de l'après-midi : une secrétaire de mairie reçoit des demandes par le site, le téléphone, le mail et les réseaux sociaux. Elle doit les centraliser, les répartir entre les services et s'assurer qu'elles reçoivent une réponse.

Les étapes reprennent celles du pptx, sous forme de consignes d'usager et non de pas à pas :

1. Structure : tables Demandes, Services, Agents (facultative).
2. Construction des tables : types, références, numéro de demande, date de réception automatique, statut « Nouveau » par défaut.
3. Vues : ensemble des demandes, détail d'une demande, demandes prioritaires, une page par service, « Mes demandes ».
4. Commentaires : une table Commentaires liée aux demandes, affichée sur la page Demande.
5. Formulaire de dépôt de demande pour les usagers.
6. Règles d'accès : chaque service ne voit que ses demandes.

Les règles de l'examen, la vérification par scénarios et l'attestation sont décrites en section 9.

## 5. Anatomie d'un chapitre

Tous les chapitres suivent la même structure, pour que l'apprenant sache toujours où il en est.

1. **En-tête** : titre, 3 objectifs au maximum, durée estimée, prérequis.
2. **Cours** : des sections courtes (300 mots au maximum chacune), avec captures et animations.
3. **« Essayez »** : une micro-manipulation dans le Grist en direct tous les 2 ou 3 paragraphes, vérifiée sans note.
4. **Quiz** de 3 à 5 questions, avec une explication pour chaque réponse, juste ou fausse.
5. **Exercices** vérifiés.
6. **À retenir** : 3 à 5 points, repris dans l'aide-mémoire.

**Mise en page.** Sur ordinateur, l'écran est partagé : le cours à gauche, le Grist en direct à droite, avec une séparation réglable. Le Grist reste chargé quand on fait défiler le cours. Pendant un exercice, la consigne s'affiche en haut du panneau Grist avec la liste des critères, qui se cochent en direct à mesure qu'ils sont remplis.

**Blocs de contenu disponibles pour les auteurs**

| Bloc | Usage |
| --- | --- |
| Texte | Le cours, en Markdown |
| Capture | Image générée automatiquement, annotée (section 8) |
| Animation | GIF ou vidéo courte générée, pour un geste (glisser, menu en plusieurs étapes) |
| Repère en direct | Surligne un élément du Grist en direct avec une bulle |
| Encadré | « À retenir », « Attention », « Pourquoi ? », « Pour aller plus loin » |
| Schéma de tables | Rendu d'un modèle (tables, colonnes, liens), décrit en YAML |
| Formule | Formule avec coloration, bouton « copier » et explication ligne par ligne |
| Essayez | Micro-manipulation vérifiée dans le Grist en direct |
| Quiz | Questions à choix unique ou multiple |
| Exercice | Renvoie à un exercice défini en section 6 |

**Types d'exercices**

| Type | Principe | Aide disponible |
| --- | --- | --- |
| Pas à pas | Les étapes sont données, l'apprenant les exécute | Toute l'aide |
| À vous | Seul le résultat attendu est donné | Toute l'aide |
| Débogage | Un document cassé à réparer (type faux, formule en erreur) | Toute l'aide |
| Refonte | Une structure maladroite à améliorer sans perdre de données | Toute l'aide |
| Repérage | Sélectionner dans un document ce qui pose problème | Indices |
| Modélisation | Composer un schéma hors Grist (glisser-déposer de colonnes dans des tables) | Indices et correction |
| Défi chrono | Missions du speedrun, au clavier, chronométrées | Indices du speedrun |
| Examen | TP final (section 9) | Indices de niveau 1, comptés |

## 6. Moteur d'exercices et vérification

Le moteur reprend celui du speedrun : une fonction lit l'état du document et décide si chaque critère est rempli. Il l'étend aux structures, aux vues, aux formulaires et aux règles d'accès, et ajoute les mutations.

**Contenu d'un exercice**

- `id`, titre, type, chapitre de rattachement, durée estimée.
- Consigne en Markdown, avec captures éventuelles.
- État de départ : un fichier .grist, ou un CSV plus des actions de préparation. L'historique d'annulation est vidé après la préparation, comme dans le speedrun.
- Critères : une liste ordonnée de vérifications nommées, chacune avec son libellé (affiché dans la liste qui se coche) et ses messages d'échec.
- Erreurs fréquentes : un détecteur et un message pour chacune (section 7).
- Mutations : des actions que le correcteur applique pour tester le comportement.
- Indices : 3 niveaux.
- Solution : une liste d'étapes rejouables, qui sert à « Montrez-moi », aux captures et aux tests.
- Liens vers les sections du cours concernées.

**Ce que le correcteur peut lire**

- Tables et colonnes : nom, libellé, type, formule, colonne de formule ou de données, formule d'initialisation, table cible et colonne d'affichage d'une référence, options (choix possibles, format).
- Lignes et valeurs, y compris les résultats de formules et les erreurs.
- Pages et vues : type, table source, champs visibles et leur ordre, filtres épinglés, tris, liaison « sélectionnée par », tables récapitulatives et colonnes de regroupement, règles de mise en forme conditionnelle, configuration des graphiques.
- Formulaires : champs utilisés, champs obligatoires, titre, description.
- Règles d'accès : ressources et règles stockées dans le document.
- Interface : page active, curseur, sélection, panneau ouvert, fiche ouverte (déjà fait par le speedrun).

**Vérification tolérante.** Une bibliothèque de fonctions d'aide évite de dépendre des noms exacts :

- Normalisation des noms : casse, accents, espaces, tirets et underscores ignorés (« Nom du sport » = « nom\_du\_sport »).
- Recherche par propriété : « la table qui contient les valeurs Judo et Tennis », « la colonne de type Référence vers cette table », « la colonne dont les valeurs sont celles du tarif ».
- Comparaison de valeurs tolérante pour les nombres, les dates et le texte (espaces en trop, casse).
- Un critère dit ce qu'il a trouvé (« J'ai trouvé la table Adhérents, mais pas de colonne qui la relie aux sports »).

**Mutations.** Elles prouvent qu'il y a une vraie formule, une vraie référence ou un vrai filtre, et pas une valeur tapée à la main. Exemple : changer l'horaire du judo et vérifier que la colonne Horaire des 4 judokas suit. Elles s'appliquent sur une copie du document en mémoire si grist-static le permet. Sinon, elles s'appliquent puis s'annulent, sans laisser de trace dans le document ni dans l'historique de l'apprenant (à prototyper, section 12).

**Déclenchement**

- Les critères sans mutation sont réévalués en continu, après chaque action (comme le speedrun), et la liste se coche en direct.
- Les critères avec mutation s'exécutent quand l'apprenant clique sur « Vérifier », ou automatiquement quand tous les autres critères sont remplis.
- Quand tout est rempli : message de réussite, rappel de ce qui a été appris, bouton « Exercice suivant ».

**État de départ et enchaînement.** Chaque exercice a son propre état de départ : la correction de l'exercice précédent. Si l'apprenant enchaîne et que son document remplit les critères de départ du nouvel exercice, on lui propose de continuer avec son propre document. Sinon, on charge l'état de référence. Le bouton « Recommencer » recharge toujours l'état de départ.

**Tests automatiques obligatoires pour chaque exercice**

1. La solution rejouée depuis l'état de départ remplit tous les critères.
2. L'état de départ ne remplit pas tous les critères.
3. Chaque erreur fréquente, simulée, déclenche son message dédié.
4. Une variante de la solution avec d'autres noms de colonnes est acceptée (test de tolérance).
5. Une solution « tapée à la main » (valeurs au lieu de formules) est refusée par les mutations, quand l'exercice en a.

## 7. Aide autonome

Personne ne sera là pour débloquer l'apprenant : le site doit le faire à la place du formateur.

**Indices en 3 niveaux**, dévoilés un par un, à la demande :

1. Une piste : « Quel type de colonne permet de faire un total ? »
2. L'endroit où aller : « Panneau de droite › Colonne › Type », avec un repère en direct.
3. La solution détaillée, étape par étape.

Le premier indice est proposé (pas affiché) après 3 minutes sans progrès ou après 2 vérifications en échec.

**Diagnostic précis.** Chaque critère en échec dit pourquoi, avec un lien vers le passage du cours concerné. Les erreurs fréquentes sont détectées en premier et ont un message dédié. Exemples :

- « Votre colonne Horaire contient du texte tapé : elle n'est pas reliée à la table Sport. »
- « Tarif est en Texte : Grist ne pourra jamais l'additionner. »
- « Votre filtre est un filtre pour vous (bouton bleu) : cliquez sur Enregistrer pour que tout le monde le voie. »

Pour chaque exercice, les auteurs listent 3 ou 4 erreurs fréquentes. La source principale est l'expérience des formateurs du Pôle Coaching : ce sont les questions posées en salle.

**« Montrez-moi ».** Rejoue la solution sous les yeux de l'apprenant, dans le Grist en direct : curseur visible, éléments surlignés, une légende par étape, vitesse réglable, pause possible. On peut la rejouer sur l'état de départ, ou continuer depuis son document quand c'est possible.

**« Passer en l'état corrigé ».** Charge la correction et marque l'exercice « vu » (et non « réussi »). L'apprenant peut toujours continuer.

**Ressources transverses**

- Un glossaire (table, enregistrement, référence, formule…), avec des infobulles dans le cours.
- Une recherche plein texte dans tout le cours, faite dans le navigateur.
- Un aide-mémoire des formules et des raccourcis clavier, imprimable.
- Une FAQ par chapitre.

**Pendant l'examen**, seuls les indices de niveau 1 sont disponibles, et chacun est compté. « Montrez-moi » et « Passer en l'état corrigé » sont désactivés.

## 8. Captures et repères visuels

Les captures du cours sont générées automatiquement, jamais faites à la main. grist-static est figé sur une version précise : les captures sont produites à partir de cette même version, et restent donc toujours identiques à ce que l'apprenant voit dans l'exercice.

**Génération**

- Un script Playwright charge un état de départ, rejoue des étapes (celles d'une solution, ou un script de capture déclaré dans le contenu) et prend des captures aux moments marqués.
- Les annotations (cadres, flèches, numéros, flou sur le reste) sont dessinées par le générateur à partir de la position des éléments de la page. Aucune annotation n'est placée à la main.
- Formats : image (WebP avec repli PNG) pour un état, animation courte (WebM ou GIF) pour un geste.
- Chaque capture a un texte alternatif obligatoire, écrit dans le contenu.
- Une commande unique régénère toutes les captures. L'intégration continue échoue si une capture ne peut plus être produite (un élément introuvable) : une montée de version de Grist qui change l'interface est détectée tout de suite.

**Repères en direct.** Dans le Grist en direct, un repère surligne un élément de l'interface et affiche une bulle (« Cliquez ici pour ajouter une colonne »). Il sert dans le cours (bloc « Repère en direct »), dans l'indice de niveau 2 et dans « Montrez-moi ».

**Un seul répertoire de sélecteurs.** Captures, repères et vérifications d'interface désignent les éléments de Grist par des noms stables (`panneau-creation`, `bouton-ajout-colonne`, `type-colonne`…). Ces noms sont associés aux sélecteurs réels dans un seul fichier. Une montée de version de grist-static ne demande de mettre à jour que ce fichier.

**Exceptions.** Les écrans qui n'existent pas dans grist-static (accueil de l'instance, partage, invitation) sont capturés sur grist.numerique.gouv.fr. Ce sont les seules captures manuelles. Chacune indique la version de Grist et la date de capture, et elles sont listées pour être revues à chaque montée de version.

## 9. Progression, examen final et attestation

**Progression**

- Enregistrée dans le navigateur (IndexedDB) : chapitres lus, résultats des quiz, exercices réussis ou vus, indices consultés, document de travail en cours.
- Export et import de la progression dans un fichier, pour changer d'ordinateur ou de navigateur. Bouton « Réinitialiser » avec confirmation.
- Un tableau de bord : les 6 parties, le pourcentage fait, le prochain chapitre conseillé, un badge par partie validée.
- Toutes les parties sont accessibles librement, avec l'ordre conseillé mis en avant. Seul l'examen est verrouillé.
- Une partie est validée quand tous ses quiz sont réussis à 80 % ou plus et que son TP est réussi (la partie 1 n'a pas de TP, et un TP passé en état corrigé ne compte pas).

**Examen final (partie 6)**

- Il se débloque quand les parties 1 à 5 sont validées.
- Énoncé narratif (section 4), consignes d'usager, aucune étape donnée. Toutes les structures raisonnables sont acceptées (une table Agents ou non, par exemple).
- Aide : indices de niveau 1 uniquement, comptés (section 7).
- La vérification finale se fait par scénarios. Le correcteur joue la vie de la mairie sur une copie du document :
  1. Une demande urgente arrive (par le formulaire si possible, sinon par ajout d'une ligne) : elle a un numéro, une date de réception et le statut « Nouveau ».
  2. Elle apparaît dans les demandes prioritaires et dans la page du service concerné.
  3. Un agent la passe en « Traitée » : elle sort des demandes prioritaires.
  4. Un commentaire est ajouté : il apparaît sur la page de la bonne demande, et seulement sur celle-là.
  5. Les règles d'accès empêchent un service de voir les demandes d'un autre (configuration, ou simulation si possible).
- Un quiz final de 15 questions couvre ce que le TP ne teste pas.
- Réussite : les scénarios obligatoires 1 à 4 réussis et le quiz final à 70 % ou plus. Le scénario 5 et le nombre d'indices utilisés font partie du score affiché. L'examen peut être repassé sans limite.
- Résultat : un score par étape, et pour chaque scénario raté, ce qui n'a pas marché et le chapitre à revoir.

**Attestation de suivi**

- Un PDF généré dans le navigateur après la réussite de l'examen : nom et prénom saisis par l'apprenant, date, parties validées, score de l'examen.
- La mention « Attestation de suivi, délivrée sans vérification d'identité ni des résultats » y figure explicitement.
- L'attestation porte un identifiant aléatoire, sans valeur de preuve en v1.
- Le format de l'attestation et de l'état de progression prévoit dès maintenant les champs d'une future version vérifiable (connexion ProConnect, envoi du document final, vérification des mêmes scénarios côté serveur, lien de vérification). Cette version est hors périmètre de la v1.
- L'usage de l'identité visuelle de l'État sur l'attestation est à valider avec la communication de la DINUM.

## 10. Architecture technique et format du contenu

Le site est entièrement statique, sans aucun backend. Il réutilise le socle du speedrun : grist-static à version épinglée, l'intégration Grist (`grist.ts`), le moteur de vérification, TypeScript et Playwright.

**Briques**

| Brique | Rôle | Origine |
| --- | --- | --- |
| Générateur de site statique | Pages de cours à partir du Markdown, navigation, recherche | Nouveau (outil au choix de l'implémentation) |
| Interface | Composants conformes au Système de design de l'État (DSFR) | Nouveau |
| Panneau Grist | grist-static chargé une fois et conservé pendant la navigation, chargement d'états de départ | Speedrun, étendu |
| Moteur d'exercices | Critères, mutations, erreurs fréquentes, liste qui se coche | Speedrun, étendu (section 6) |
| Lecteur de solutions | Rejoue les étapes pour « Montrez-moi », les tests et les captures | Speedrun (steps), étendu |
| Repères | Surlignage et bulles dans le Grist en direct | Nouveau |
| Progression | IndexedDB, export et import | Nouveau |
| Attestation | Génération du PDF dans le navigateur | Nouveau |
| Générateur de captures | Playwright, annotations automatiques | Nouveau |
| Tests | Playwright : chaque exercice, chaque quiz, liens, accessibilité | Speedrun, étendu |

**Séparer le texte du code.** Le contenu doit pouvoir être écrit et corrigé par les formateurs du Pôle Coaching, sans développeur.

- Chapitres : un fichier Markdown par chapitre, avec des directives pour les blocs (encadrés, captures, « Essayez », quiz, exercices).
- Quiz, consignes, indices et messages d'erreur : en YAML ou en Markdown, à côté du chapitre.
- Vérifications, mutations et détecteurs d'erreurs : en TypeScript, avec la bibliothèque d'aide de la section 6. Seuls les identifiants relient le texte et le code.
- États de départ : fichiers .grist ou CSV versionnés dans le dépôt.

**Organisation proposée du dépôt**

```
content/
  partie-2/
    2-5-references/
      index.md            cours du chapitre
      quiz.yaml
      exercices/
        relier-sport.yaml     consigne, indices, messages
        relier-sport.ts       critères, mutations, solution
        relier-sport.grist    état de départ
      captures/
        type-reference.capture.ts
src/
  grist/         intégration grist-static, sélecteurs nommés
  exercices/     moteur, bibliothèque de vérification tolérante
  site/          mise en page, navigation, progression, attestation
tests/
scripts/captures/
```

**Esquisse du modèle d'un exercice**

```ts
interface Exercice {
  id: string;
  type: 'pas-a-pas' | 'a-vous' | 'debogage' | 'refonte' | 'reperage' | 'modelisation' | 'chrono' | 'examen';
  etatDepart: EtatDepart;          // fichier .grist ou CSV + actions
  criteres: Critere[];             // vérifiés en continu ou au clic
  mutations?: Mutation[];          // appliquées sur une copie
  erreursFrequentes: ErreurFrequente[];
  indices: [string, string, string];
  solution: Etape[];               // Montrez-moi, tests, captures
  liensCours: string[];
}

interface Critere {
  id: string;
  libelle: string;                 // affiché dans la liste qui se coche
  apresMutation?: boolean;
  verifier(doc: InspectionDoc): Resultat; // { ok, message? }
}
```

**Hébergement.** GitHub Pages pour la bêta, comme le speedrun. L'hébergement définitif et le nom de domaine sont à décider (section 12).

## 11. Exigences non fonctionnelles

| Domaine | Exigence |
| --- | --- |
| Navigateurs | Versions récentes de Firefox, Chrome et Edge, sur ordinateur, écran de 1280 px de large ou plus. Sur mobile, le cours est lisible et les exercices affichent « Utilisez un ordinateur » |
| Postes de l'administration | Fonctionne derrière les proxys et sur des postes à mémoire limitée (8 Go de RAM). Testé sur au moins un vrai poste d'agent avant la bêta |
| Performance | Grist prêt en moins de 5 s après le premier chargement. Le moteur Python est préchargé pendant la lecture du début du chapitre et mis en cache. Changement d'exercice en moins d'1 s |
| Fonctionnement hors ligne | Une fois le site chargé, un chapitre déjà ouvert fonctionne sans réseau (cache) |
| Confidentialité | Aucune donnée de l'apprenant envoyée. Si une mesure d'audience est ajoutée : anonyme, sans cookie, sans contenu des documents, et mentionnée dans une page « Données personnelles » |
| Accessibilité | Le site (hors panneau Grist) vise la conformité RGAA : navigation au clavier, contrastes, textes alternatifs de toutes les captures, quiz utilisables au lecteur d'écran. Les limites d'accessibilité de Grist sont signalées dans une page dédiée |
| Conception | Composants du Système de design de l'État (DSFR) |
| Maintenance | Une montée de version de grist-static = mettre à jour le fichier de sélecteurs, relancer les tests et régénérer les captures. Aucune autre modification attendue si l'interface n'a pas changé |
| Qualité | L'intégration continue lance à chaque modification : les 5 tests de chaque exercice (section 6), la génération des captures, la vérification des liens et un contrôle d'accessibilité automatique |
| Licence | Code et contenu publiés en open source, sous la même licence que le speedrun (à confirmer) |

## 12. Risques, prototypes et jalons

Le plus gros risque technique est ce que grist-static sait faire hors serveur. Le plus gros chantier est l'écriture du contenu. Les prototypes passent donc avant tout le reste, et un chapitre pilote complet avant d'écrire le cours entier.

**Risques**

| Risque | Conséquence | Parade |
| --- | --- | --- |
| grist-static dépend de l'intérieur de Grist | Une montée de version casse le site | Version épinglée, fichier de sélecteurs unique, tests et captures en intégration continue |
| Formulaires absents ou incomplets dans grist-static | Chapitre 4.5 et scénario 1 de l'examen non vérifiables en pratique | Prototype P1. Repli : vérifier la configuration du formulaire et simuler la soumission par ajout de ligne |
| Règles d'accès non simulables | Chapitre 5.2 et scénario 5 vérifiés seulement sur la configuration | Prototype P2. Repli : le correcteur évalue lui-même les règles sur quelques cas |
| Mutations impossibles sur une copie | Risque de toucher le document ou l'historique de l'apprenant | Prototype P3. Repli : appliquer puis annuler, en vérifiant que l'historique est restauré |
| Lenteur sur les postes d'agents | Abandon dès le premier exercice | Prototype P6, préchargement, mesure sur un vrai poste |
| Volume de contenu à écrire | 25 chapitres, environ 70 exercices, captures et erreurs fréquentes | Chapitre pilote d'abord, format éditable par les formateurs, réutilisation du pptx |

**Prototypes à faire en premier**

1. **P1 · Formulaires** : la vue Formulaire s'affiche-t-elle dans grist-static, et peut-on simuler une soumission ?
2. **P2 · Règles d'accès** : les règles s'appliquent-elles, et peut-on changer d'utilisateur fictif (« voir en tant que ») ?
3. **P3 · Mutations** : peut-on copier un document en mémoire et y appliquer des actions sans toucher l'original ?
4. **P4 · Inspection des vues** : lire les filtres épinglés, les tris, les liaisons, les tables récapitulatives, la mise en forme conditionnelle et les graphiques.
5. **P5 · Captures** : produire une capture annotée et une animation à partir des étapes d'une solution.
6. **P6 · Performance** : temps de chargement et mémoire sur un vrai poste d'agent.

**Jalons**

1. **J0 · Prototypes** P1 à P6, avec une décision écrite pour chacun (fait, repli ou abandon).
2. **J1 · Socle et chapitre pilote** : mise en page, panneau Grist, moteur d'exercices, aide, progression, captures, et le chapitre 2.5 « Les références » complet. Test avec 5 agents qui ne connaissent pas Grist, en les observant sans les aider.
3. **J2 · Parties 1 à 3**, avec leurs TP.
4. **J3 · Parties 4 et 5**, avec leurs TP.
5. **J4 · Examen final et attestation.**
6. **J5 · Bêta** avec le Pôle Coaching, qui envoie le site à des participants avant une journée sur place.

**Questions ouvertes**

- Qui écrit et relit le contenu : le Pôle Coaching, LaSuite, ou les deux ?
- Hébergement définitif et nom de domaine.
- Mesure d'audience : aucune, Matomo, ou PostHog en mode anonyme ?
- Licence du code et du contenu.
- Nom du site.
