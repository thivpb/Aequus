import { describe, expect, it } from 'vitest';

import { cleanDevice, cleanEntry, cleanMeal, cleanSyncRecord, isISODate, sanitizeSnapshot } from './sanitize';

describe('sanitize', () => {
  it('isISODate valida datas', () => {
    expect(isISODate('2026-06-08T10:00:00.000Z')).toBe(true);
    expect(isISODate('not-a-date')).toBe(false);
    expect(isISODate(123)).toBe(false);
  });

  it('cleanEntry aceita registro válido e normaliza opcionais', () => {
    const e = cleanEntry({
      id: 'x',
      units: 6,
      type: 'rapid',
      takenAt: '2026-06-08T10:00:00.000Z',
      source: 'device',
      confidence: 'device_reported',
      deviceId: 'pen-001',
    });
    expect(e).not.toBeNull();
    expect(e!.source).toBe('device');
  });

  it('cleanEntry rejeita registros quebrados', () => {
    expect(cleanEntry({ id: 'x', units: 'NaN', type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z' })).toBeNull();
    expect(cleanEntry({ id: 'x', units: 6, type: 'invalid', takenAt: '2026-06-08T10:00:00.000Z' })).toBeNull();
    expect(cleanEntry({ id: 'x', units: 6, type: 'rapid', takenAt: 'bad' })).toBeNull();
    expect(cleanEntry({ units: 6, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z' })).toBeNull();
  });

  it('cleanEntry descarta source inválido mas mantém o registro', () => {
    const e = cleanEntry({ id: 'x', units: 6, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z', source: 'hacker' });
    expect(e).not.toBeNull();
    expect(e!.source).toBeUndefined();
  });

  it('sanitizeSnapshot filtra entradas e alertas inválidos', () => {
    const out = sanitizeSnapshot({
      insulinEntries: [
        { id: 'a', units: 6, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z' },
        { id: 'b', units: -1, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z' },
        { garbage: true },
      ],
      alerts: [{ id: 'al', title: 'ok' }, { nope: true }],
      settings: { reminders: false },
    });
    expect(out.insulinEntries).toHaveLength(1);
    expect(out.alerts).toHaveLength(1);
    expect(out.settings?.reminders).toBe(false);
  });

  it('sanitizeSnapshot tolera lixo total', () => {
    expect(sanitizeSnapshot(null)).toEqual({});
    expect(sanitizeSnapshot('xyz')).toEqual({});
  });

  it('ISO estrito rejeita datas malformadas que o Date.parse aceitaria', () => {
    expect(isISODate('2026-06-08T10:00:00.000Z')).toBe(true);
    expect(isISODate('2026-06-08')).toBe(true);
    expect(isISODate('06/08/2026')).toBe(false);
    expect(isISODate('June 8, 2026')).toBe(false);
  });

  it('coerência: source device sem deviceId é rebaixado para manual', () => {
    const e = cleanEntry({ id: 'x', units: 6, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z', source: 'device' });
    expect(e?.source).toBe('manual');
  });

  it('limita o tamanho da observação', () => {
    const long = 'a'.repeat(2000);
    const e = cleanEntry({ id: 'x', units: 6, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z', note: long });
    expect((e?.note ?? '').length).toBeLessThanOrEqual(500);
  });

  it('clampa bateria/sinal entre 0 e 100', () => {
    const d = cleanDevice({ id: 'pen', name: 'Pen', capabilities: ['insulin_pen'], batteryLevel: 200, signalStrength: -30 });
    expect(d?.batteryLevel).toBe(100);
    expect(d?.signalStrength).toBe(0);
  });

  it('cleanMeal valida tipo/data e clampa carboidratos', () => {
    expect(cleanMeal({ id: 'm', description: 'x', mealType: 'lunch', eatenAt: '2026-06-08T12:00:00.000Z', carbsGrams: 50 })?.carbsGrams).toBe(50);
    expect(cleanMeal({ id: 'm', description: 'x', mealType: 'invalid', eatenAt: '2026-06-08T12:00:00.000Z' })).toBeNull();
    expect(cleanMeal({ id: 'm', description: 'x', mealType: 'lunch', eatenAt: 'bad' })).toBeNull();
    expect(cleanMeal({ id: 'm', description: 'x', mealType: 'lunch', eatenAt: '2026-06-08T12:00:00.000Z', carbsGrams: -5 })?.carbsGrams).toBe(0);
  });

  it('cleanSettings clampa a meta de carboidratos', () => {
    const out = sanitizeSnapshot({ settings: { carbTargetG: 5000 } });
    expect(out.settings?.carbTargetG).toBe(600);
  });

  it('descarta capacidade inválida e impede contagens negativas no sync', () => {
    const d = cleanDevice({ id: 'pen', name: 'Pen', capabilities: ['insulin_pen', 'hacker'] });
    expect(d?.capabilities).toEqual(['insulin_pen']);
    const s = cleanSyncRecord({ id: 's', deviceId: 'pen', syncedAt: '2026-06-08T10:00:00.000Z', readingsCount: -5, insulinAdded: -2 });
    expect(s?.readingsCount).toBe(0);
    expect(s?.insulinAdded).toBe(0);
  });
});
