import { FoodItem } from '@/types';

/**
 * Base de alimentos de REFERÊNCIA (seed). Valores de carboidrato são
 * estimativas aproximadas por porção comum — apenas para adicionar refeições
 * rapidamente. Não é tabela nutricional oficial nem orientação clínica.
 */
export const mockFoods: FoodItem[] = [
  { id: 'food-pao', name: 'Pão integral (2 fatias)', carbsGrams: 24, mealType: 'breakfast' },
  { id: 'food-tapioca', name: 'Tapioca com queijo', carbsGrams: 35, mealType: 'breakfast' },
  { id: 'food-aveia', name: 'Aveia com banana', carbsGrams: 30, mealType: 'breakfast' },
  { id: 'food-arroz-feijao', name: 'Arroz e feijão (prato)', carbsGrams: 50, mealType: 'lunch' },
  { id: 'food-macarrao', name: 'Macarrão ao molho', carbsGrams: 60, mealType: 'dinner' },
  { id: 'food-salada', name: 'Salada com frango', carbsGrams: 12, mealType: 'lunch' },
  { id: 'food-iogurte', name: 'Iogurte com frutas', carbsGrams: 20, mealType: 'snack' },
  { id: 'food-fruta', name: 'Fruta (1 unidade)', carbsGrams: 15, mealType: 'snack' },
  { id: 'food-castanhas', name: 'Castanhas (punhado)', carbsGrams: 6, mealType: 'snack' },
];
