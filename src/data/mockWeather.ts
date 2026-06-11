import { WeatherData } from '@/types';

import { daysAgoDate } from './seedTime';

/**
 * Dados de clima/umidade de exemplo — referem-se ao LOCAL onde a pessoa mora.
 * Por enquanto usamos Brasília como exemplo; no futuro virão do celular/de uma
 * integração externa (outro app), não de um sensor do Aequus.
 */
export const mockWeather: WeatherData = {
  date: daysAgoDate(0),
  temperatureC: 26,
  humidityPercent: 45,
  condition: 'sunny',
  locationLabel: 'Brasília',
};
