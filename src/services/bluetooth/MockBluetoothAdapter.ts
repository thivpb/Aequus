import {
  ConnectedDevice,
  DeviceCapability,
  DeviceConnectionState,
  DeviceReading,
  DeviceSyncResult,
  INITIAL_CONNECTION_STATE,
} from '@/domain/devices';

import { BluetoothAdapter, ConnectionListener } from './BluetoothAdapter';

/** Opções para construir um mock previsível (ótimo para testes). */
export interface MockBluetoothOptions {
  /** Relógio injetável. Default: `() => new Date()`. */
  now?: () => Date;
  /** Catálogo de dispositivos "ao alcance". Default: catálogo de exemplo. */
  catalog?: ConnectedDevice[];
  /** Quando true, `connect` falha de propósito. */
  failConnect?: boolean;
  /** Quando true, `sync` falha de propósito. */
  failSync?: boolean;
  /**
   * Atraso simulado entre transições. Default: resolve imediatamente (testes
   * ficam síncronos). Em runtime pode-se injetar um delay real, se desejado.
   */
  delay?: () => Promise<void>;
}

/** Catálogo padrão de dispositivos simulados. */
const DEFAULT_CATALOG: ConnectedDevice[] = [
  {
    id: 'pen-001',
    name: 'Aequus Pen',
    model: 'AP-1',
    capabilities: ['insulin_pen'],
    batteryLevel: 86,
    signalStrength: 72,
    firmware: '1.4.2',
    lastSyncAt: null,
  },
  {
    id: 'cgm-001',
    name: 'GlucoSense CGM',
    model: 'GS-9',
    capabilities: ['glucose', 'heart_rate'],
    batteryLevel: 64,
    signalStrength: 65,
    firmware: '3.0.1',
    lastSyncAt: null,
  },
];

/** Amostra DETERMINÍSTICA por capacidade (sem Math.random). */
function sampleFor(capability: DeviceCapability, step: number): { value: number; unit: string } {
  const wave = (period: number, amp: number, base: number) =>
    Math.round(base + Math.sin((step / period) * Math.PI * 2) * amp);
  switch (capability) {
    case 'glucose':
      return { value: wave(5, 18, 120), unit: 'mg/dL' };
    case 'insulin_pen':
      return { value: [5, 6, 7, 8][step % 4], unit: 'UI' };
    case 'heart_rate':
      return { value: wave(6, 5, 66), unit: 'bpm' };
    case 'steps':
      return { value: 1000 * (step % 9), unit: 'passos' };
    case 'spo2':
      return { value: wave(10, 1, 97), unit: '%' };
    case 'sleep':
      return { value: 7, unit: 'h' };
    default:
      return { value: 0, unit: '' };
  }
}

/**
 * Implementação MOCK do `BluetoothAdapter`, sem hardware e DETERMINÍSTICA.
 *
 * Simula a máquina de estados real (desconectado → procurando → conectando →
 * conectado → sincronizando → erro) e produz leituras previsíveis. Útil para
 * desenvolver e testar o app antes de existir BLE de verdade.
 */
export class MockBluetoothAdapter implements BluetoothAdapter {
  private state: DeviceConnectionState = { ...INITIAL_CONNECTION_STATE };
  private readonly listeners = new Set<ConnectionListener>();
  private readonly now: () => Date;
  private readonly catalog: ConnectedDevice[];
  private readonly delay: () => Promise<void>;
  private readonly failConnect: boolean;
  private readonly failSync: boolean;
  private syncCount = 0;
  private readingSeq = 0;

  constructor(opts: MockBluetoothOptions = {}) {
    this.now = opts.now ?? (() => new Date());
    this.catalog = (opts.catalog ?? DEFAULT_CATALOG).map((d) => ({ ...d }));
    this.delay = opts.delay ?? (() => Promise.resolve());
    this.failConnect = opts.failConnect ?? false;
    this.failSync = opts.failSync ?? false;
  }

  getState(): DeviceConnectionState {
    return this.state;
  }

  subscribe(listener: ConnectionListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setState(next: DeviceConnectionState): void {
    this.state = next;
    for (const listener of this.listeners) listener(this.state);
  }

  async scan(): Promise<ConnectedDevice[]> {
    this.setState({ ...this.state, status: 'scanning', error: null });
    await this.delay();
    // Volta ao estado lógico anterior (conectado se já havia device).
    this.setState({ ...this.state, status: this.state.device ? 'connected' : 'disconnected' });
    return this.catalog.map((d) => ({ ...d }));
  }

  async connect(deviceId: string): Promise<ConnectedDevice> {
    this.setState({ ...this.state, status: 'connecting', error: null });
    await this.delay();

    const found = this.catalog.find((d) => d.id === deviceId);
    if (!found || this.failConnect) {
      const error = !found ? 'Dispositivo não encontrado' : 'Falha ao conectar';
      this.setState({ ...this.state, status: 'error', error });
      throw new Error(error);
    }

    const device: ConnectedDevice = { ...found };
    this.setState({ status: 'connected', device, lastSyncAt: this.state.lastSyncAt, error: null });
    return device;
  }

  async disconnect(): Promise<void> {
    this.setState({ status: 'disconnected', device: null, lastSyncAt: this.state.lastSyncAt, error: null });
    await this.delay();
  }

  async sync(): Promise<DeviceSyncResult> {
    const device = this.state.device;
    if (!device) {
      const error = 'Nenhum dispositivo conectado';
      this.setState({ ...this.state, status: 'error', error });
      return { ok: false, deviceId: '', syncedAt: this.now().toISOString(), readings: [], error };
    }

    this.setState({ ...this.state, status: 'syncing', error: null });
    await this.delay();

    if (this.failSync) {
      const error = 'Falha na sincronização';
      this.setState({ ...this.state, status: 'error', error });
      return { ok: false, deviceId: device.id, syncedAt: this.now().toISOString(), readings: [], error };
    }

    this.syncCount += 1;
    const syncedAt = this.now().toISOString();
    const readings = this.buildReadings(device, syncedAt);

    // Bateria cai de forma determinística; registra a última sincronização.
    const batteryLevel =
      typeof device.batteryLevel === 'number' ? Math.max(0, device.batteryLevel - 1) : undefined;
    const updated: ConnectedDevice = { ...device, batteryLevel, lastSyncAt: syncedAt };

    this.setState({ status: 'connected', device: updated, lastSyncAt: syncedAt, error: null });
    return { ok: true, deviceId: device.id, syncedAt, readings };
  }

  private buildReadings(device: ConnectedDevice, syncedAt: string): DeviceReading[] {
    return device.capabilities.map((capability) => {
      this.readingSeq += 1;
      const { value, unit } = sampleFor(capability, this.syncCount);
      return {
        // Inclui o horário da sincronização para que o id seja único entre
        // sessões. Sem ele, o contador reinicia em cada reload e geraria os
        // mesmos ids (ex.: `r-1`), fazendo o dedupe descartar leituras novas.
        id: `r-${syncedAt}-${this.readingSeq}`,
        deviceId: device.id,
        capability,
        value,
        unit,
        takenAt: syncedAt,
        source: 'mock',
        confidence: 'device_reported',
      };
    });
  }
}
