import { describe, expect, it } from 'vitest';

import { DeviceReading } from './types';
import { canStartOperation, deviceReadingKey } from './types';

const reading: DeviceReading = {
  id: 'r-1',
  deviceId: 'pen-001',
  capability: 'insulin_pen',
  value: 7,
  unit: 'UI',
  takenAt: '2026-06-08T10:00:00.000Z',
  source: 'mock',
};

describe('deviceReadingKey', () => {
  it('é estável e independe do id', () => {
    const a = deviceReadingKey(reading);
    const b = deviceReadingKey({ ...reading, id: 'r-999' });
    expect(a).toBe(b);
  });
  it('muda quando valor/instante mudam', () => {
    expect(deviceReadingKey(reading)).not.toBe(deviceReadingKey({ ...reading, value: 8 }));
  });
});

describe('canStartOperation', () => {
  it('bloqueia operações durante busy', () => {
    expect(canStartOperation('syncing', 'sync')).toBe(false);
    expect(canStartOperation('connecting', 'connect')).toBe(false);
    expect(canStartOperation('scanning', 'scan')).toBe(false);
  });
  it('sync exige conectado', () => {
    expect(canStartOperation('connected', 'sync')).toBe(true);
    expect(canStartOperation('disconnected', 'sync')).toBe(false);
  });
  it('connect/scan a partir de desconectado/erro', () => {
    expect(canStartOperation('disconnected', 'connect')).toBe(true);
    expect(canStartOperation('error', 'scan')).toBe(true);
  });
});
