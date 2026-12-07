import type { ExerciceCode } from '@fg/exercices/types';
import { exerciceChampRapporte } from '../champ-rapporte';

export default exerciceChampRapporte({
  id: 'afficher-tarif',
  type: 'pas-a-pas',
  depart: { id: 'depart-afficher-tarif', base: { apres: 'relier-sport' } },
  champ: 'Tarif',
  nouvelleValeur: 135,
}) satisfies ExerciceCode;
