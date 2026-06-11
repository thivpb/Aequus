import { mockFoods, mockMeals } from '@/data';
import { FoodItem, MealEntry } from '@/types';

/**
 * Feature de alimentação. As refeições "vivas" ficam no estado global
 * (editáveis/persistidas); estas funções fornecem apenas os SEEDS iniciais e a
 * base de alimentos de referência.
 */

/** Seed inicial de refeições (usado como estado inicial / demo). */
export function getMeals(): MealEntry[] {
  return mockMeals;
}

/** Base de alimentos de referência para adicionar refeições rapidamente. */
export function getFoodLibrary(): FoodItem[] {
  return mockFoods;
}
