import { describe, expect, it } from 'vitest';

import { MockBluetoothAdapter } from './MockBluetoothAdapter';

const fixedNow = () => new Date('2026-06-08T10:00:00.000Z');

describe('MockBluetoothAdapter', () => {
  it('começa desconectado', () => {
    const a = new MockBluetoothAdapter({ now: fixedNow });
    expect(a.getState().status).toBe('disconnected');
    expect(a.getState().device).toBeNull();
  });

  it('escaneia e conecta a um dispositivo do catálogo', async () => {
    const a = new MockBluetoothAdapter({ now: fixedNow });
    const found = await a.scan();
    expect(found.length).toBeGreaterThan(0);
    const device = await a.connect('pen-001');
    expect(device.id).toBe('pen-001');
    expect(a.getState().status).toBe('connected');
  });

  it('falha ao conectar em dispositivo inexistente', async () => {
    const a = new MockBluetoothAdapter({ now: fixedNow });
    await expect(a.connect('nao-existe')).rejects.toThrow();
    expect(a.getState().status).toBe('error');
  });

  it('sincroniza e gera leituras de caneta', async () => {
    const a = new MockBluetoothAdapter({ now: fixedNow });
    await a.connect('pen-001');
    const result = await a.sync();
    expect(result.ok).toBe(true);
    expect(result.deviceId).toBe('pen-001');
    expect(result.readings.some((r) => r.capability === 'insulin_pen')).toBe(true);
    expect(result.readings.every((r) => r.source === 'mock')).toBe(true);
  });

  it('sync sem dispositivo retorna erro (não lança)', async () => {
    const a = new MockBluetoothAdapter({ now: fixedNow });
    const result = await a.sync();
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('gera ids de leitura únicos entre sessões (evita colisão no dedupe após reload)', async () => {
    const a1 = new MockBluetoothAdapter({ now: () => new Date('2026-06-08T10:00:00.000Z') });
    await a1.connect('pen-001');
    const r1 = await a1.sync();
    // Simula um "reload": nova instância (contador reinicia) com relógio diferente.
    const a2 = new MockBluetoothAdapter({ now: () => new Date('2026-06-08T11:00:00.000Z') });
    await a2.connect('pen-001');
    const r2 = await a2.sync();
    const ids1 = new Set(r1.readings.map((r) => r.id));
    expect(r2.readings.filter((r) => ids1.has(r.id))).toHaveLength(0);
  });

  it('notifica assinantes em mudanças de estado', async () => {
    const a = new MockBluetoothAdapter({ now: fixedNow });
    const seen: string[] = [];
    const unsub = a.subscribe((s) => seen.push(s.status));
    await a.connect('pen-001');
    unsub();
    expect(seen).toContain('connecting');
    expect(seen).toContain('connected');
  });
});
