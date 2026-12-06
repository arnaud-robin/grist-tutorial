// The course is in French only: the speedrun's texts are taken in French.
// (Copied from grist-speedrun, which also offers English.) The speedrun
// says « tu »; the course says « vous » (PRD §2): its missions are
// rewritten here, so levels.ts stays an exact copy.
export type Lang = 'fr' | 'en';
export const lang: Lang = 'fr';

const VOUS: Record<string, string> = {
  'Va à la dernière ligne du tableau.': 'Allez à la dernière ligne du tableau.',
  'Va à la dernière colonne de cette ligne.': 'Allez à la dernière colonne de cette ligne.',
  'Reviens à la première colonne de cette ligne.': 'Revenez à la première colonne de cette ligne.',
  'Remonte tout en haut, sur la toute première cellule.': 'Remontez tout en haut, sur la toute première cellule.',
  'Trouve la ligne « Destructeur de papier ».': 'Trouvez la ligne « Destructeur de papier ».',
  'Ouvre la fiche de cette ligne.': 'Ouvrez la fiche de cette ligne.',
  'Sélectionne cette cellule et les 3 du dessous.': 'Sélectionnez cette cellule et les 3 du dessous.',
  'Sélectionne la colonne Prix, d’ici jusqu’en bas.': 'Sélectionnez la colonne Prix, d’ici jusqu’en bas.',
  'Sélectionne toute cette ligne, d’ici jusqu’à la dernière colonne.': 'Sélectionnez toute cette ligne, d’ici jusqu’à la dernière colonne.',
  'Sélectionne tout le tableau.': 'Sélectionnez tout le tableau.',
  'Efface les 4 « À VÉRIFIER » de la colonne Notes.': 'Effacez les 4 « À VÉRIFIER » de la colonne Notes.',
  'Sélectionne, puis Suppr (ou ⌫) vide toutes les cellules d’un coup.': 'Sélectionnez, puis Suppr (ou ⌫) vide toutes les cellules d’un coup.',
  'On a reçu 12 webcams, pas 9 : corrige la quantité.': 'On a reçu 12 webcams, pas 9 : corrigez la quantité.',
  'Quand toute la valeur est fausse, tape directement : le texte remplace la cellule.': 'Quand toute la valeur est fausse, tapez directement : le texte remplace la cellule.',
  'Ajoute « (lot de 2) » à la fin de « Casque audio ».': 'Ajoutez « (lot de 2) » à la fin de « Casque audio ».',
  'Mets la date du jour dans « Achat » pour la plastifieuse.': 'Mettez la date du jour dans « Achat » pour la plastifieuse.',
  'Coche « Livré » pour cette ligne.': 'Cochez « Livré » pour cette ligne.',
  'Efface le prix du classeur.': 'Effacez le prix du classeur.',
  'Ajoute une ligne juste sous « Clavier », avec l’article « Souris ».': 'Ajoutez une ligne juste sous « Clavier », avec l’article « Souris ».',
  'Ajoute une ligne tout en haut, au-dessus de « Agrafeuse » : « Taille-crayon ».': 'Ajoutez une ligne tout en haut, au-dessus de « Agrafeuse » : « Taille-crayon ».',
  'Duplique la ligne « Ramette de papier ».': 'Dupliquez la ligne « Ramette de papier ».',
  'Supprime la ligne « À SUPPRIMER ».': 'Supprimez la ligne « À SUPPRIMER ».',
  'Recopie « DSI » dans le service des 4 lignes du dessous.': 'Recopiez « DSI » dans le service des 4 lignes du dessous.',
  'Sélectionne, puis ⌘/Ctrl + D recopie la première cellule vers le bas.': 'Sélectionnez, puis ⌘/Ctrl + D recopie la première cellule vers le bas.',
  'Oups, la ligne « Chaise de bureau » vient d’être supprimée. Fais-la revenir.': 'Oups, la ligne « Chaise de bureau » vient d’être supprimée. Faites-la revenir.',
  'Deux erreurs d’affilée : le prix de l’imprimante a été effacé, puis la ligne « Webcam » supprimée. Annule les deux.': 'Deux erreurs d’affilée : le prix de l’imprimante a été effacé, puis la ligne « Webcam » supprimée. Annulez les deux.',
  'Tu as annulé par erreur la nouvelle quantité de clés USB (40). Rétablis-la.': 'Vous avez annulé par erreur la nouvelle quantité de clés USB (40). Rétablissez-la.',
  'Va à la page suivante, « Fournisseurs ».': 'Allez à la page suivante, « Fournisseurs ».',
  'Ajoute une colonne « Fournisseur » juste à droite de « Prix ».': 'Ajoutez une colonne « Fournisseur » juste à droite de « Prix ».',
  'Ajoute une colonne « Réf » tout à gauche, avant « Article ».': 'Ajoutez une colonne « Réf » tout à gauche, avant « Article ».',
  'Renomme la colonne « B » en « Responsable ».': 'Renommez la colonne « B » en « Responsable ».',
  'Supprime la colonne « Inutile ».': 'Supprimez la colonne « Inutile ».',
  'Masque la colonne « Notes », sans la supprimer.': 'Masquez la colonne « Notes », sans la supprimer.',
  'Dans « Total », calcule Prix × Quantité.': 'Dans « Total », calculez Prix × Quantité.',
  'Dans « TTC », ajoute 20 % de TVA au prix.': 'Dans « TTC », ajoutez 20 % de TVA au prix.',
  'Dans « Stock bas », affiche True quand il reste moins de 5 unités.': 'Dans « Stock bas », affichez True quand il reste moins de 5 unités.',
  'Dans « Code », écris l’article en MAJUSCULES.': 'Dans « Code », écrivez l’article en MAJUSCULES.',
};

export const t = (fr: string, _en: string) => VOUS[fr] ?? fr;
