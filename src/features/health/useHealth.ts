import { latestHealthMetrics, mockHealthMetrics, mockWeather } from '@/data';
import { HealthMetrics, WeatherData } from '@/types';
import { average, round } from '@/utils';

/** Feature de saúde/rotina. Agrega sinais gerais e clima (mockados). */
export function getHealthHistory(): HealthMetrics[] {
  return mockHealthMetrics;
}

export function getLatestHealth(): HealthMetrics {
  return latestHealthMetrics;
}

export function getWeather(): WeatherData {
  return mockWeather;
}

/** Médias da semana para o resumo de rotina. */
export function getHealthAverages(history: HealthMetrics[] = mockHealthMetrics) {
  return {
    sleep: round(average(history.map((h) => h.sleepHours ?? 0))),
    steps: Math.round(average(history.map((h) => h.steps ?? 0))),
    heartRate: Math.round(average(history.map((h) => h.restingHeartRateBpm ?? 0))),
  };
}
