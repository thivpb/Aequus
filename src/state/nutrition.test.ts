import { describe, expect, it } from 'vitest';

import { MealEntry } from '@/types';

import { appReducer, createInitialState } from './appReducer';
import { carbStatus, selectTodayCarbs, sumCarbs } from './selectors';

function meal(p: Partial<MealEntry> & { id: string; eatenAt: string }): MealEntry {
  return { description: 'x', mealType: 'snack', carbsGrams: 10, ...p };
}

const meals: MealEntry[] = [
  meal({ id: 'm1', eatenAt: '2026-06-08T08:00:00.000Z', carbsGrams: 30 }),
  meal({ id: 'm2', eatenAt: '2026-06-08T12:00:00.000Z', carbsGrams: 50 }),
  meal({ id: 'm3', eatenAt: '2026-06-07T20:00:00.000Z', carbsGrams: 65 }),
];

describe('carboidratos', () => {
  it('selectTodayCarbs soma apenas o dia mais recente', () => {
    const t = selectTodayCarbs(meals);
    expect(t.dayLabel).toBe('2026-06-08');
    expect(t.total).toBe(80); // 30 + 50, não inclui o dia 07
    expect(t.count).toBe(2);
  });

  it('sumCarbs soma tudo', () => {
    expect(sumCarbs(meals)).toBe(145);
  });

  it('carbStatus posiciona vs. meta (sem julgamento fixo)', () => {
    expect(carbStatus(100, 250).level).toBe('under');
    expect(carbStatus(220, 250).level).toBe('within');
    expect(carbStatus(300, 250).level).toBe('over');
    // 205 g só é "acima" se a meta for menor que isso:
    expect(carbStatus(205, 250).level).toBe('within');
    expect(carbStatus(205, 150).level).toBe('over');
  });
});

function freshBooted() {
  return appReducer(createInitialState(), { type: 'HYDRATE', payload: null });
}

describe('refeições no reducer', () => {
  it('ADD_MEAL adiciona e ordena por data desc', () => {
    let s = freshBooted();
    const before = s.meals.length;
    s = appReducer(s, { type: 'ADD_MEAL', payload: { meal: meal({ id: 'novo', eatenAt: '2030-01-01T10:00:00.000Z', carbsGrams: 12 }) } });
    expect(s.meals.length).toBe(before + 1);
    expect(s.meals[0].id).toBe('novo'); // mais recente primeiro
  });

  it('UPDATE_MEAL e DELETE_MEAL funcionam', () => {
    let s = freshBooted();
    const id = s.meals[0].id;
    s = appReducer(s, { type: 'UPDATE_MEAL', payload: { id, patch: { carbsGrams: 99 } } });
    expect(s.meals.find((m) => m.id === id)?.carbsGrams).toBe(99);
    s = appReducer(s, { type: 'DELETE_MEAL', payload: { id } });
    expect(s.meals.find((m) => m.id === id)).toBeUndefined();
  });

  it('SET_CARB_TARGET aplica clamp', () => {
    let s = freshBooted();
    s = appReducer(s, { type: 'SET_CARB_TARGET', payload: { value: 10 } });
    expect(s.settings.carbTargetG).toBe(30); // mínimo
    s = appReducer(s, { type: 'SET_CARB_TARGET', payload: { value: 9999 } });
    expect(s.settings.carbTargetG).toBe(600); // máximo
  });

  it('RESET limpa refeições e RESTORE_DEMO_DATA recria seeds', () => {
    let s = appReducer(freshBooted(), { type: 'RESET_LOCAL_DATA' });
    expect(s.meals).toHaveLength(0);
    s = appReducer(s, { type: 'RESTORE_DEMO_DATA' });
    expect(s.meals.length).toBeGreaterThan(0);
  });
});
