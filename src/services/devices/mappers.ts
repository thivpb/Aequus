import { DeviceReading } from '@/domain/devices';
import { InsulinEntry } from '@/types';

/**
 * Converte uma leitura de dispositivo (caneta de insulina) em um `InsulinEntry`
 * do app. Função PURA — a ponte entre a futura camada Bluetooth e o modelo de
 * dados existente.
 *
 * Preserva a origem real do canal em `source` ('mock' hoje, 'device' quando o
 * BLE real estiver ativo) e nunca infere dose: apenas transporta o valor
 * reportado pelo dispositivo.
 *
 * Retorna null para leituras que não representam aplicação de insulina.
 */
export function deviceReadingToInsulinEntry(reading: DeviceReading): InsulinEntry | null {
  if (reading.capability !== 'insulin_pen') return null;
  return {
    id: `dev-${reading.id}`,
    units: reading.value,
    type: 'other',
    takenAt: reading.takenAt,
    source: reading.source,
    deviceId: reading.deviceId,
    syncedAt: reading.takenAt,
    confidence: reading.confidence ?? 'device_reported',
  };
}

/** Mapeia todas as leituras de insulina de uma sincronização para entradas. */
export function insulinEntriesFromReadings(readings: DeviceReading[]): InsulinEntry[] {
  return readings
    .map(deviceReadingToInsulinEntry)
    .filter((entry): entry is InsulinEntry => entry !== null);
}
