## Raccourcis clavier

| Pour… | Windows | Mac |
| --- | --- | --- |
| Aller à la dernière ligne | Ctrl + ↓ | ⌘ + ↓ |
| Aller au début ou à la fin de la ligne | Début, Fin | fn + ←, fn + → |
| Chercher | Ctrl + F | ⌘ + F |
| Ouvrir la fiche de la ligne | Espace | Espace |
| Sélectionner jusqu'en bas | Ctrl + Maj + ↓ | ⌘ + ⇧ + ↓ |
| Tout sélectionner | Ctrl + A | ⌘ + A |
| Modifier une cellule sans l'effacer | Entrée ou F2 | Entrée |
| Date du jour | Ctrl + ; | ⌘ + ; |
| Vider les cellules sélectionnées | Suppr | ⌫ |
| Insérer une ligne en dessous | Ctrl + Entrée | ⌘ + Entrée |
| Dupliquer la ligne | Ctrl + Maj + D | ⌘ + ⇧ + D |
| Supprimer la ligne | Ctrl + Suppr | ⌘ + ⌫ |
| Recopier vers le bas | Ctrl + D | ⌘ + D |
| Annuler, rétablir | Ctrl + Z, Ctrl + Maj + Z | ⌘ + Z, ⌘ + ⇧ + Z |
| Insérer une colonne à droite | Alt + = | ⌥ + = |
| Renommer la colonne | Ctrl + M | ⌘ + M |
| Page suivante | Alt + ↓ | ⌥ + ↓ |

## Formules

| Pour… | Formule |
| --- | --- |
| Une colonne de la même ligne | `$Tarif` |
| Un calcul | `$Prix * $Quantite` |
| Une condition | `"Payé" if $Regle else "À payer"` |
| Une cellule vide | `if not $Email: return "Manquant"` |
| Assembler du texte | `$Prenom + " " + $Nom` |
| Mettre en majuscules | `$Nom.upper()` |
| La date du jour | `TODAY()` |
| Ajouter des mois à une date | `DATEADD($Debut, months=12)` |
| Une date vide ? | `"Manquant" if $Certificat is None else "Fourni"` |
| Un âge, en années entières | `DATEDIF($Naissance, TODAY(), "Y")` |
| Le nombre de jours entre deux dates | `($Fin - $Debut).days` |
| Remplir à la création de la ligne | Formule d'initialisation (colonne de données) : `TODAY()`, `"Nouveau"` |
| Une colonne d'une table liée | `$Sport.Tarif` |
| Les lignes qui pointent vers celle-ci | `Adherents.lookupRecords(Sport=$id)` |
| Les compter | `len(Adherents.lookupRecords(Sport=$id))` |
| Les additionner | `SUM(Adherents.lookupRecords(Sport=$id).Tarif)` |
| Une ligne précise d'une autre table | `Sports.lookupOne(Nom="Judo")` |
