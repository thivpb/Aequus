import { HealthMetrics } from '@/types';

import { daysAgoDate } from './seedTime';

/**
 * Amostras diárias de sinais gerais de rotina (sono, passos, FC de repouso),
 * geradas para os últimos 7 dias relativos a hoje. O registro de hoje traz o
 * sono da última noite e os passos parciais do dia (que evoluem ao vivo).
 */
export const mockHealthMetrics: HealthMetrics[] = [
  { date: daysAgoDate(0), restingHeartRateBpm: 64, sleepHours: 7.5, steps: 4200 },
  { date: daysAgoDate(1), restingHeartRateBpm: 67, sleepHours: 6.8, steps: 8100 },
  { date: daysAgoDate(2), restingHeartRateBpm: 63, sleepHours: 8.1, steps: 5600 },
  { date: daysAgoDate(3), restingHeartRateBpm: 70, sleepHours: 5.9, steps: 9700 },
  { date: daysAgoDate(4), restingHeartRateBpm: 66, sleepHours: 7.2, steps: 6800 },
  { date: daysAgoDate(5), restingHeartRateBpm: 65, sleepHours: 7.9, steps: 5100 },
  { date: daysAgoDate(6), restingHeartRateBpm: 68, sleepHours: 6.4, steps: 7300 },
];

/** Atalho para o registro de saúde mais recente (hoje). */
export const latestHealthMetrics: HealthMetrics = mockHealthMetrics[0];
