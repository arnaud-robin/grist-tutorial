## Raccourcis clavier

| Pour… | Windows | Mac |
| --- | --- | --- |
| Aller à la dernière ligne | Ctrl + ↓ | ⌘ + ↓ |
| Aller au début ou à la fin de la ligne | Début, Fin | fn + ←, fn + → |
| Chercher | Ctrl + F | ⌘ + F |
| Ouvrir la fiche de la ligne | Espace | Espace |
| Sélectionner jusqu'en bas | Ctrl + Maj + ↓ | ⌘ + ⇧ + ↓ |
| Sélectionner jusqu'au bout de la ligne | Ctrl + Maj + → | ⌘ + ⇧ + → |
| Tout sélectionner | Ctrl + A | ⌘ + A |
| Modifier une cellule sans l'effacer | Entrée ou F2 | Entrée |
| Date du jour | Ctrl + ; | ⌘ + ; |
| Cocher ou décocher une case | Entrée | Entrée |
| Vider les cellules sélectionnées | Suppr | ⌫ |
| Insérer une ligne en dessous | Ctrl + Entrée | ⌘ + Entrée |
| Insérer une ligne au-dessus | Ctrl + Maj + Entrée | ⌘ + ⇧ + Entrée |
| Dupliquer la ligne | Ctrl + Maj + D | ⌘ + ⇧ + D |
| Supprimer la ligne | Ctrl + Suppr | ⌘ + ⌫ |
| Recopier vers le bas | Ctrl + D | ⌘ + D |
| Annuler, rétablir | Ctrl + Z, Ctrl + Y | ⌘ + Z, ⌘ + ⇧ + Z |
| Insérer une colonne à droite, à gauche | Alt + =, Alt + Maj + = | ⌥ + =, ⌥ + ⇧ + = |
| Renommer la colonne | Ctrl + M | Ctrl + M (pas ⌘) |
| Supprimer la colonne | Alt + - | ⌥ + - |
| Masquer la colonne | Alt + Maj + - | ⌥ + ⇧ + - |
| Page suivante, précédente | Alt + ↓, Alt + ↑ | ⌥ + ↓, ⌥ + ↑ |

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
