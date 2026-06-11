import { describe, expect, it } from 'vitest';

import { AppAlert, LiveVitals } from '@/types';

import {
  computeCareStreak,
  computeDayStatus,
  makeContextualReminder,
  makeDeviceSyncAlert,
  tickVitals,
} from './status';

const baseVitals: LiveVitals = { heartRate: 64, sleepHours: 7, steps: 5000, spo2: 97, lastSyncMinutes: 0 };

describe('computeDayStatus', () => {
  it('attention quando há warning aberto', () => {
    expect(computeDayStatus({ entriesToday: 3, hasOpenWarning: true })).toBe('attention');
  });
  it('on_track quando há registros e sem warning', () => {
    expect(computeDayStatus({ entriesToday: 2, hasOpenWarning: false })).toBe('on_track');
  });
  it('idle quando não há registros', () => {
    expect(computeDayStatus({ entriesToday: 0, hasOpenWarning: false })).toBe('idle');
  });
});

describe('computeCareStreak', () => {
  it('conta dias consecutivos a partir do mais recente', () => {
    const entries = [
      { takenAt: '2026-06-08T10:00:00.000Z' },
      { takenAt: '2026-06-07T10:00:00.000Z' },
      { takenAt: '2026-06-06T10:00:00.000Z' },
      { takenAt: '2026-06-03T10:00:00.000Z' }, // quebra a sequência
    ];
    expect(computeCareStreak(entries)).toBe(3);
  });
  it('retorna 0 para histórico vazio', () => {
    expect(computeCareStreak([])).toBe(0);
  });
});

describe('tickVitals', () => {
  it('é determinístico para o mesmo step', () => {
    expect(tickVitals(baseVitals, 5)).toEqual(tickVitals(baseVitals, 5));
  });
  it('mantém valores dentro de faixas seguras', () => {
    for (let s = 0; s < 30; s += 1) {
      const v = tickVitals(baseVitals, s);
      expect(v.heartRate).toBeGreaterThanOrEqual(58);
      expect(v.heartRate).toBeLessThanOrEqual(78);
      expect(v.spo2).toBeGreaterThanOrEqual(95);
      expect(v.spo2).toBeLessThanOrEqual(99);
    }
  });

  it('passos são monotônicos: nunca diminuem ao longo dos ticks', () => {
    let v = baseVitals;
    let prev = v.steps;
    for (let s = 1; s <= 50; s += 1) {
      v = tickVitals(v, s);
      expect(v.steps).toBeGreaterThanOrEqual(prev);
      prev = v.steps;
    }
  });
});

describe('makeContextualReminder', () => {
  const now = new Date('2026-06-08T10:00:00.000Z');

  it('gera "Registro do dia" quando não há registros hoje', () => {
    const r = makeContextualReminder({ entriesToday: 0, vitals: baseVitals, alerts: [], now });
    expect(r?.title).toBe('Registro do dia');
  });

  it('não duplica alerta já aberto', () => {
    const open: AppAlert = {
      id: '1', tone: 'warning', icon: '💉', title: 'Registro do dia', message: '', time: '',
      read: false, resolved: false, createdAt: now.toISOString(),
    };
    const r = makeContextualReminder({ entriesToday: 0, vitals: baseVitals, alerts: [open], now });
    expect(r).toBeNull();
  });

  it('respeita o cooldown (não repete dentro da janela)', () => {
    const cooldowns = { 'Registro do dia': new Date('2026-06-08T09:00:00.000Z').toISOString() };
    const r = makeContextualReminder({ entriesToday: 0, vitals: baseVitals, alerts: [], cooldowns, now });
    expect(r).toBeNull();
  });
});

describe('makeDeviceSyncAlert', () => {
  it('é categoria device e tom success', () => {
    const a = makeDeviceSyncAlert(2, new Date('2026-06-08T10:00:00.000Z'));
    expect(a.category).toBe('device');
    expect(a.tone).toBe('success');
    expect(a.message).toContain('2');
  });

  it('gera ids únicos em instantes diferentes (evita colisão com ids persistidos)', () => {
    const a = makeDeviceSyncAlert(1, new Date('2026-06-08T10:00:00.000Z'));
    const b = makeDeviceSyncAlert(1, new Date('2026-06-08T11:00:00.000Z'));
    expect(a.id).not.toBe(b.id);
  });
});
