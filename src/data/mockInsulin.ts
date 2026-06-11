import { InsulinEntry } from '@/types';

import { daysAgoAt, hasPassedToday } from './seedTime';

/**
 * Registros de aplicação de insulina de exemplo, gerados RELATIVOS a agora.
 *
 * A rotina simulada é um esquema basal-bolus plausível: rápida antes das
 * refeições principais e lenta (basal) à noite. Os registros de HOJE só
 * aparecem se o horário já passou — abrir o app de manhã mostra só o café,
 * abrir à noite mostra o dia completo.
 *
 * Marcados com `source: 'mock'` para deixar claro que são dados de seed do
 * protótipo — distintos de registros `manual` (digitados) ou `device`
 * (futuramente vindos de Bluetooth).
 */
function buildSeedEntries(): InsulinEntry[] {
  const today: InsulinEntry[] = [];
  if (hasPassedToday(7, 30)) {
    today.push({ id: 'ins-009', units: 6, type: 'rapid', takenAt: daysAgoAt(0, 7, 30), note: 'Antes do café', source: 'mock' });
  }
  if (hasPassedToday(12, 40)) {
    today.push({ id: 'ins-010', units: 8, type: 'rapid', takenAt: daysAgoAt(0, 12, 40), note: 'Antes do almoço', source: 'mock' });
  }
  if (hasPassedToday(20, 5)) {
    today.push({ id: 'ins-011', units: 7, type: 'rapid', takenAt: daysAgoAt(0, 20, 5), note: 'Antes do jantar', source: 'mock' });
  }
  if (hasPassedToday(22, 10)) {
    today.push({ id: 'ins-012', units: 14, type: 'long', takenAt: daysAgoAt(0, 22, 10), note: 'Basal da noite', source: 'mock' });
  }

  const previousDays: InsulinEntry[] = [
    // Ontem
    { id: 'ins-008', units: 14, type: 'long', takenAt: daysAgoAt(1, 22, 10), note: 'Basal da noite', source: 'mock' },
    { id: 'ins-007', units: 7, type: 'rapid', takenAt: daysAgoAt(1, 20, 0), source: 'mock' },
    { id: 'ins-006', units: 8, type: 'rapid', takenAt: daysAgoAt(1, 12, 40), note: 'Almoço maior', source: 'mock' },
    { id: 'ins-005', units: 5, type: 'rapid', takenAt: daysAgoAt(1, 7, 25), source: 'mock' },
    // Anteontem
    { id: 'ins-004', units: 14, type: 'long', takenAt: daysAgoAt(2, 22, 5), note: 'Basal da noite', source: 'mock' },
    { id: 'ins-003', units: 7, type: 'rapid', takenAt: daysAgoAt(2, 12, 35), source: 'mock' },
    { id: 'ins-002', units: 6, type: 'rapid', takenAt: daysAgoAt(2, 7, 30), source: 'mock' },
    // 3 dias atrás
    { id: 'ins-001', units: 14, type: 'long', takenAt: daysAgoAt(3, 22, 15), note: 'Basal da noite', source: 'mock' },
  ];

  // Mais recente primeiro (os registros de hoje são gerados em ordem crescente).
  return [...today.reverse(), ...previousDays];
}

export const mockInsulinEntries: InsulinEntry[] = buildSeedEntries();
