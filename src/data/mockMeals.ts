import { MealEntry } from '@/types';

import { daysAgoAt, hasPassedToday } from './seedTime';

/**
 * Registros de alimentação de exemplo, gerados RELATIVOS a agora — coerentes
 * com os horários das aplicações de insulina mockadas. As refeições de HOJE só
 * aparecem se o horário já passou.
 */
function buildSeedMeals(): MealEntry[] {
  const today: MealEntry[] = [];
  if (hasPassedToday(7, 20)) {
    today.push({ id: 'meal-008', description: 'Pão integral, ovos e café', mealType: 'breakfast', carbsGrams: 30, eatenAt: daysAgoAt(0, 7, 20) });
  }
  if (hasPassedToday(12, 30)) {
    today.push({ id: 'meal-009', description: 'Arroz, feijão, frango e salada', mealType: 'lunch', carbsGrams: 55, eatenAt: daysAgoAt(0, 12, 30) });
  }
  if (hasPassedToday(16, 0)) {
    today.push({ id: 'meal-010', description: 'Iogurte com frutas', mealType: 'snack', carbsGrams: 20, eatenAt: daysAgoAt(0, 16, 0) });
  }
  if (hasPassedToday(19, 50)) {
    today.push({ id: 'meal-011', description: 'Sopa de legumes com torradas', mealType: 'dinner', carbsGrams: 45, eatenAt: daysAgoAt(0, 19, 50) });
  }

  const previousDays: MealEntry[] = [
    // Ontem
    { id: 'meal-007', description: 'Macarrão com molho de tomate', mealType: 'dinner', carbsGrams: 65, eatenAt: daysAgoAt(1, 19, 55) },
    { id: 'meal-006', description: 'Fruta (1 unidade)', mealType: 'snack', carbsGrams: 15, eatenAt: daysAgoAt(1, 16, 10) },
    { id: 'meal-005', description: 'Arroz, feijão e carne moída', mealType: 'lunch', carbsGrams: 60, eatenAt: daysAgoAt(1, 12, 30) },
    { id: 'meal-004', description: 'Tapioca com queijo', mealType: 'breakfast', carbsGrams: 35, eatenAt: daysAgoAt(1, 7, 15) },
    // Anteontem
    { id: 'meal-003', description: 'Frango grelhado com legumes', mealType: 'dinner', carbsGrams: 40, eatenAt: daysAgoAt(2, 20, 0) },
    { id: 'meal-002', description: 'Salada com frango e pão', mealType: 'lunch', carbsGrams: 45, eatenAt: daysAgoAt(2, 12, 25) },
    { id: 'meal-001', description: 'Aveia com banana', mealType: 'breakfast', carbsGrams: 30, eatenAt: daysAgoAt(2, 7, 25) },
  ];

  // Mais recente primeiro.
  return [...today.reverse(), ...previousDays];
}

export const mockMeals: MealEntry[] = buildSeedMeals();
