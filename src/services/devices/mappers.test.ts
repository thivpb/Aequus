import { describe, expect, it } from 'vitest';

import { DeviceReading } from '@/domain/devices';

import { deviceReadingToInsulinEntry, insulinEntriesFromReadings } from './mappers';

function reading(partial: Partial<DeviceReading>): DeviceReading {
  return {
    id: 'r-1',
    deviceId: 'pen-001',
    capability: 'insulin_pen',
    value: 7,
    unit: 'UI',
    takenAt: '2026-06-08T10:00:00.000Z',
    source: 'mock',
    confidence: 'device_reported',
    ...partial,
  };
}

describe('deviceReadingToInsulinEntry', () => {
  it('converte leitura de caneta preservando origem e metadados', () => {
    const entry = deviceReadingToInsulinEntry(reading({}));
    expect(entry).not.toBeNull();
    expect(entry!.id).toBe('dev-r-1');
    expect(entry!.units).toBe(7);
    expect(entry!.source).toBe('mock');
    expect(entry!.deviceId).toBe('pen-001');
    expect(entry!.syncedAt).toBe('2026-06-08T10:00:00.000Z');
    expect(entry!.confidence).toBe('device_reported');
  });

  it('ignora leituras que não são de caneta de insulina', () => {
    expect(deviceReadingToInsulinEntry(reading({ capability: 'glucose' }))).toBeNull();
    expect(deviceReadingToInsulinEntry(reading({ capability: 'heart_rate' }))).toBeNull();
  });

  it('insulinEntriesFromReadings filtra apenas canetas', () => {
    const entries = insulinEntriesFromReadings([
      reading({ id: 'r-1', capability: 'insulin_pen' }),
      reading({ id: 'r-2', capability: 'glucose' }),
      reading({ id: 'r-3', capability: 'insulin_pen', value: 5 }),
    ]);
    expect(entries).toHaveLength(2);
    expect(entries.map((e) => e.id)).toEqual(['dev-r-1', 'dev-r-3']);
  });
});
