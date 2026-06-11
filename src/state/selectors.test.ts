import { describe, expect, it } from 'vitest';

import { AppAlert, InsulinEntry } from '@/types';

import {
  entrySource,
  liveEntries,
  selectAlertsByCategory,
  selectDailySummaries,
  selectDuplicateEntryIds,
  selectEntriesBySource,
  selectMonthlyInsulinSummary,
  selectSourceCounts,
  selectTodaySummary,
  selectTypeDistribution,
  selectVisibleAlerts,
  selectWeeklyInsulinSummary,
} from './selectors';

function entry(partial: Partial<InsulinEntry> & { id: string; takenAt: string }): InsulinEntry {
  return { units: 6, type: 'rapid', ...partial };
}

const entries: InsulinEntry[] = [
  entry({ id: 'a', takenAt: '2026-06-08T10:00:00.000Z', units: 6, source: 'manual' }),
  entry({ id: 'b', takenAt: '2026-06-08T08:00:00.000Z', units: 4, source: 'device' }),
  entry({ id: 'c', takenAt: '2026-06-07T08:00:00.000Z', units: 10, source: 'mock' }),
];

describe('entrySource', () => {
  it('assume manual quando ausente', () => {
    expect(entrySource(entry({ id: 'x', takenAt: '2026-06-08T10:00:00.000Z' }))).toBe('manual');
  });
});

describe('selectTodaySummary', () => {
  it('resume o dia mais recente', () => {
    const s = selectTodaySummary(entries);
    expect(s.dayLabel).toBe('2026-06-08');
    expect(s.count).toBe(2);
    expect(s.total).toBe(10);
    expect(s.average).toBe(5);
  });
  it('lida com histórico vazio', () => {
    expect(selectTodaySummary([])).toEqual({ count: 0, total: 0, average: 0, dayLabel: null });
  });
});

describe('selectEntriesBySource / counts', () => {
  it('filtra por origem', () => {
    expect(selectEntriesBySource(entries, 'device').map((e) => e.id)).toEqual(['b']);
  });
  it('conta por origem', () => {
    expect(selectSourceCounts(entries)).toEqual({ manual: 1, device: 1, mock: 1 });
  });
});

describe('selectDailySummaries', () => {
  it('agrupa por dia com resumo', () => {
    const days = selectDailySummaries(entries);
    expect(days).toHaveLength(2);
    expect(days[0].date).toBe('2026-06-08');
    expect(days[0].total).toBe(10);
  });
});

describe('selectWeeklyInsulinSummary', () => {
  it('considera só os últimos 7 dias', () => {
    const now = new Date('2026-06-08T12:00:00.000Z');
    const s = selectWeeklyInsulinSummary(entries, now);
    expect(s.count).toBe(3);
    expect(s.activeDays).toBe(2);
  });
});

describe('selectDuplicateEntryIds', () => {
  it('detecta ids repetidos', () => {
    const dup = [...entries, entry({ id: 'a', takenAt: '2026-06-08T10:00:00.000Z' })];
    expect(selectDuplicateEntryIds(dup)).toEqual(['a']);
  });
});

describe('soft delete + métricas', () => {
  const withDeleted: InsulinEntry[] = [
    ...entries,
    entry({ id: 'd', takenAt: '2026-06-08T09:00:00.000Z', units: 9, deletedAt: '2026-06-08T12:00:00.000Z' }),
  ];

  it('liveEntries ignora deletados', () => {
    expect(liveEntries(withDeleted).some((e) => e.id === 'd')).toBe(false);
  });
  it('resumos ignoram deletados', () => {
    expect(selectSourceCounts(withDeleted).manual).toBe(1); // 'd' não conta
    expect(selectTodaySummary(withDeleted).count).toBe(2);
  });
  it('distribuição por tipo (vivos)', () => {
    expect(selectTypeDistribution(entries)).toEqual({ rapid: 3, long: 0, mixed: 0, other: 0 });
  });
  it('resumo mensal por dia ativo', () => {
    const now = new Date('2026-06-08T12:00:00.000Z');
    const m = selectMonthlyInsulinSummary(entries, now);
    expect(m.count).toBe(3);
    expect(m.activeDays).toBe(2);
    expect(m.perActiveDay).toBeGreaterThan(0);
  });
});

describe('selectVisibleAlerts (snooze-aware)', () => {
  const now = new Date('2026-06-08T10:00:00.000Z');
  const base: AppAlert = { id: '1', tone: 'info', icon: 'i', title: 'A', message: '', time: '', read: false, resolved: false, createdAt: '' };
  it('esconde alertas adiados até o horário vencer', () => {
    const snoozed = { ...base, snoozedUntil: '2026-06-08T11:00:00.000Z' };
    expect(selectVisibleAlerts([snoozed], now)).toHaveLength(0);
  });
  it('mostra novamente quando o adiamento vence', () => {
    const expired = { ...base, snoozedUntil: '2026-06-08T09:00:00.000Z' };
    expect(selectVisibleAlerts([expired], now)).toHaveLength(1);
  });
});

describe('selectAlertsByCategory', () => {
  it('filtra por categoria, default routine', () => {
    const alerts: AppAlert[] = [
      { id: '1', tone: 'info', icon: 'i', title: 'A', message: '', time: '', read: false, resolved: false, createdAt: '', category: 'device' },
      { id: '2', tone: 'info', icon: 'i', title: 'B', message: '', time: '', read: false, resolved: false, createdAt: '' },
    ];
    expect(selectAlertsByCategory(alerts, 'device').map((a) => a.id)).toEqual(['1']);
    expect(selectAlertsByCategory(alerts, 'routine').map((a) => a.id)).toEqual(['2']);
  });
});
