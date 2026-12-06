import type { ExerciceCode } from '@fg/exercices/types';
import { exerciceChampRapporte } from '../champ-rapporte';

export default exerciceChampRapporte({
  id: 'afficher-horaire',
  type: 'a-vous',
  depart: { id: 'depart-afficher-horaire', base: { apres: 'afficher-tarif' } },
  champ: 'Horaire',
  nouvelleValeur: 'Jeudi 18h',
  dejaLa: ['Tarif'],
}) satisfies ExerciceCode;
