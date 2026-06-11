import { describe, expect, it } from 'vitest';

import { DeviceReading, DeviceSyncResult } from '@/domain/devices';
import { InsulinEntry } from '@/types';

import { appReducer, createInitialState } from './appReducer';
import { sanitizeSnapshot } from './sanitize';
import { liveEntries, selectTodaySummary } from './selectors';

function freshBooted() {
  return appReducer(createInitialState(), { type: 'HYDRATE', payload: null });
}

const manualEntry: InsulinEntry = {
  id: 'm1',
  units: 8,
  type: 'rapid',
  takenAt: '2026-06-08T11:00:00.000Z',
};

describe('insulina', () => {
  it('ADD_INSULIN marca origem manual e permite desfazer', () => {
    let s = freshBooted();
    const before = s.insulinEntries.length;
    s = appReducer(s, { type: 'ADD_INSULIN', payload: { entry: manualEntry } });
    expect(s.insulinEntries.length).toBe(before + 1);
    const added = s.insulinEntries.find((e) => e.id === 'm1');
    expect(added?.source).toBe('manual');
    expect(added?.confidence).toBe('user_confirmed');
    expect(s.lastAddedId).toBe('m1');

    s = appReducer(s, { type: 'UNDO_LAST_INSULIN' });
    expect(s.insulinEntries.find((e) => e.id === 'm1')).toBeUndefined();
    expect(s.lastAddedId).toBeNull();
  });

  it('UPDATE_INSULIN aplica patch e carimba updatedAt', () => {
    let s = freshBooted();
    s = appReducer(s, { type: 'ADD_INSULIN', payload: { entry: manualEntry } });
    s = appReducer(s, { type: 'UPDATE_INSULIN', payload: { id: 'm1', patch: { units: 12 }, now: '2026-06-08T12:00:00.000Z' } });
    const e = s.insulinEntries.find((x) => x.id === 'm1');
    expect(e?.units).toBe(12);
    expect(e?.updatedAt).toBe('2026-06-08T12:00:00.000Z');
  });

  it('DELETE_INSULIN faz soft delete (marca deletedAt) e RESTORE_INSULIN volta', () => {
    let s = freshBooted();
    const target = s.insulinEntries[0].id;
    s = appReducer(s, { type: 'DELETE_INSULIN', payload: { id: target, now: '2026-06-09T00:00:00.000Z' } });
    const deleted = s.insulinEntries.find((e) => e.id === target);
    expect(deleted?.deletedAt).toBe('2026-06-09T00:00:00.000Z'); // permanece, marcado
    expect(liveEntries(s.insulinEntries).find((e) => e.id === target)).toBeUndefined(); // some do resumo

    s = appReducer(s, { type: 'RESTORE_INSULIN', payload: { id: target } });
    expect(s.insulinEntries.find((e) => e.id === target)?.deletedAt).toBeUndefined();
  });
});

function penResult(now: string, ids: string[]): DeviceSyncResult {
  const readings: DeviceReading[] = ids.map((id) => ({
    id,
    deviceId: 'pen-001',
    capability: 'insulin_pen',
    value: 6,
    unit: 'UI',
    takenAt: now,
    source: 'mock',
    confidence: 'device_reported',
  }));
  return { ok: true, deviceId: 'pen-001', syncedAt: now, readings };
}

describe('dispositivos', () => {
  it('DEVICE_CONNECT_SUCCESS conecta e registra dispositivo conhecido', () => {
    let s = freshBooted();
    s = appReducer(s, {
      type: 'DEVICE_CONNECT_SUCCESS',
      payload: { device: { id: 'pen-001', name: 'Aequus Pen', capabilities: ['insulin_pen'] } },
    });
    expect(s.deviceConnection.status).toBe('connected');
    expect(s.deviceConnection.device?.id).toBe('pen-001');
    expect(s.knownDevices.map((d) => d.id)).toContain('pen-001');
    expect(s.deviceBusy).toBe(false);
  });

  it('DEVICE_SYNC_SUCCESS adiciona registros de caneta e grava histórico', () => {
    let s = freshBooted();
    const before = s.insulinEntries.length;
    s = appReducer(s, {
      type: 'DEVICE_SYNC_SUCCESS',
      payload: { result: penResult('2026-06-08T10:00:00.000Z', ['r-1', 'r-2']), deviceName: 'Aequus Pen', now: '2026-06-08T10:00:00.000Z' },
    });
    expect(s.insulinEntries.length).toBe(before + 2);
    const dev = s.insulinEntries.find((e) => e.id === 'dev-r-1');
    expect(dev?.source).toBe('mock');
    expect(dev?.deviceId).toBe('pen-001');
    expect(s.deviceSyncHistory[0].insulinAdded).toBe(2);
    expect(s.deviceConnection.lastSyncAt).toBe('2026-06-08T10:00:00.000Z');
    // Alerta de device foi criado.
    expect(s.alerts.some((a) => a.category === 'device')).toBe(true);
  });

  it('DEVICE_SYNC_SUCCESS não duplica leituras já importadas', () => {
    let s = freshBooted();
    const result = penResult('2026-06-08T10:00:00.000Z', ['r-1', 'r-2']);
    s = appReducer(s, { type: 'DEVICE_SYNC_SUCCESS', payload: { result, now: '2026-06-08T10:00:00.000Z' } });
    const afterFirst = s.insulinEntries.length;
    s = appReducer(s, { type: 'DEVICE_SYNC_SUCCESS', payload: { result, now: '2026-06-08T10:05:00.000Z' } });
    expect(s.insulinEntries.length).toBe(afterFirst); // nada novo
    expect(s.deviceSyncHistory[0].insulinAdded).toBe(0);
  });

  it('DEVICE_ERROR registra erro e DEVICE_CLEAR_ERROR limpa', () => {
    let s = freshBooted();
    s = appReducer(s, { type: 'DEVICE_ERROR', payload: { error: 'Falha', now: '2026-06-08T10:00:00.000Z' } });
    expect(s.deviceLastError).toBe('Falha');
    expect(s.deviceConnection.status).toBe('error');
    s = appReducer(s, { type: 'DEVICE_CLEAR_ERROR' });
    expect(s.deviceLastError).toBeNull();
    expect(s.deviceConnection.status).toBe('disconnected');
  });

  it('HYDRATE não força conexão: restaura device como conhecido e preserva a última sync', () => {
    const s = appReducer(createInitialState(), {
      type: 'HYDRATE',
      payload: {
        connectedDevice: { id: 'pen-001', name: 'Aequus Pen', capabilities: ['insulin_pen'] },
        deviceLastSyncAt: '2026-06-08T09:00:00.000Z',
      },
    });
    // Inicia desconectado (coerente com o adaptador, que sempre boota desconectado).
    expect(s.deviceConnection.status).toBe('disconnected');
    expect(s.deviceConnection.device).toBeNull();
    // O dispositivo vira "conhecido" para reconectar em um toque.
    expect(s.knownDevices.map((d) => d.id)).toContain('pen-001');
    // A última sincronização é preservada.
    expect(s.deviceConnection.lastSyncAt).toBe('2026-06-08T09:00:00.000Z');
    expect(s.booted).toBe(true);
  });

  it('DEVICE_SYNC_SUCCESS deduplica por chave composta (ids diferentes, mesma leitura)', () => {
    let s = freshBooted();
    s = appReducer(s, { type: 'DEVICE_SYNC_SUCCESS', payload: { result: penResult('2026-06-08T10:00:00.000Z', ['r-1']), now: '2026-06-08T10:00:00.000Z' } });
    const afterFirst = s.insulinEntries.length;
    // Mesma leitura (mesmo device/cap/takenAt/value/unit), id diferente:
    s = appReducer(s, { type: 'DEVICE_SYNC_SUCCESS', payload: { result: penResult('2026-06-08T10:00:00.000Z', ['r-99']), now: '2026-06-08T10:05:00.000Z' } });
    expect(s.insulinEntries.length).toBe(afterFirst);
    expect(s.deviceSyncHistory[0].insulinAdded).toBe(0);
  });
});

describe('alertas (snooze real) e dados locais', () => {
  it('SNOOZE define snoozedUntil e NÃO resolve', () => {
    let s = freshBooted();
    const id = s.alerts[0].id;
    s = appReducer(s, { type: 'SNOOZE', payload: { id, now: '2026-06-08T10:00:00.000Z', minutes: 120 } });
    const a = s.alerts.find((x) => x.id === id);
    expect(a?.resolved).toBe(false);
    expect(a?.read).toBe(true);
    expect(a?.snoozedUntil).toBe('2026-06-08T12:00:00.000Z');
  });

  it('RESET_LOCAL_DATA deixa estado limpo (sem registros, alertas, lembretes, devices) e sai do demo', () => {
    let s = freshBooted();
    s = appReducer(s, { type: 'RESET_LOCAL_DATA', payload: { now: '2026-06-09T00:00:00.000Z' } });
    expect(s.insulinEntries).toHaveLength(0);
    expect(s.alerts).toHaveLength(0);
    expect(s.reminders).toHaveLength(0);
    expect(s.knownDevices).toHaveLength(0);
    expect(s.settings.demoMode).toBe(false);
    expect(s.eventLog.some((e) => e.type === 'local_data_reset')).toBe(true);
  });

  it('RESTORE_DEMO_DATA recria seeds, marca demoMode e registros ficam source mock', () => {
    let s = appReducer(freshBooted(), { type: 'RESET_LOCAL_DATA' });
    s = appReducer(s, { type: 'RESTORE_DEMO_DATA', payload: { now: '2026-06-09T00:00:00.000Z' } });
    expect(s.insulinEntries.length).toBeGreaterThan(0);
    expect(s.insulinEntries.every((e) => e.source === 'mock')).toBe(true);
    expect(s.alerts.length).toBeGreaterThan(0);
    expect(s.reminders.length).toBeGreaterThan(0);
    expect(s.knownDevices.length).toBeGreaterThan(0);
    expect(s.settings.demoMode).toBe(true);
    expect(s.eventLog.some((e) => e.type === 'demo_reloaded')).toBe(true);
  });

  it('apagar dados locais NÃO impede restaurar a demo depois', () => {
    let s = appReducer(freshBooted(), { type: 'RESET_LOCAL_DATA' });
    expect(s.insulinEntries).toHaveLength(0);
    s = appReducer(s, { type: 'RESTORE_DEMO_DATA' });
    expect(s.insulinEntries.length).toBeGreaterThan(0);
  });

  it('RESTORE_DEMO_DATA gera um snapshot persistível válido', () => {
    const s = appReducer(freshBooted(), { type: 'RESTORE_DEMO_DATA' });
    const snapshot = sanitizeSnapshot({
      insulinEntries: s.insulinEntries,
      settings: s.settings,
      alerts: s.alerts,
      alertCooldowns: s.alertCooldowns,
      knownDevices: s.knownDevices,
      connectedDevice: s.deviceConnection.device,
      deviceLastSyncAt: s.deviceConnection.lastSyncAt,
      deviceSyncHistory: s.deviceSyncHistory,
      profile: s.profile,
      reminders: s.reminders,
      eventLog: s.eventLog,
    });
    expect((snapshot.insulinEntries ?? []).length).toBe(s.insulinEntries.length);
    expect(snapshot.settings?.demoMode).toBe(true);
    expect(snapshot.profile?.name).toBeTruthy();
  });

  it('soft delete não aparece no resumo e some/volta corretamente', () => {
    let s = freshBooted();
    const id = s.insulinEntries[0].id;
    s = appReducer(s, { type: 'DELETE_INSULIN', payload: { id, now: '2026-06-09T00:00:00.000Z' } });
    expect(liveEntries(s.insulinEntries).some((e) => e.id === id)).toBe(false);
    expect(selectTodaySummary(s.insulinEntries).count).toBe(
      // o dia mais recente vivo não inclui o deletado
      selectTodaySummary(liveEntries(s.insulinEntries)).count
    );
  });
});
