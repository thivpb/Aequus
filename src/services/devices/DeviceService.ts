import {
  ConnectedDevice,
  DeviceConnectionState,
  DeviceSyncResult,
} from '@/domain/devices';
import { BluetoothAdapter, bluetoothAdapter, ConnectionListener } from '@/services/bluetooth';
import { InsulinEntry } from '@/types';

import { insulinEntriesFromReadings } from './mappers';

/** Resultado de alto nível de uma sincronização: cru + já mapeado para o app. */
export interface SyncOutcome {
  result: DeviceSyncResult;
  /** Aplicações de insulina extraídas das leituras (prontas para o estado). */
  insulinEntries: InsulinEntry[];
}

/**
 * Serviço de DISPOSITIVOS — orquestra um `BluetoothAdapter` e traduz leituras
 * para os modelos do app. É a única porta que o estado/UID deveria usar para
 * falar com dispositivos. Desacoplado de UI e de BLE concreto.
 */
export interface DeviceService {
  getState(): DeviceConnectionState;
  subscribe(listener: ConnectionListener): () => void;
  scan(): Promise<ConnectedDevice[]>;
  connect(deviceId: string): Promise<ConnectedDevice>;
  disconnect(): Promise<void>;
  /** Sincroniza e já devolve as entradas de insulina derivadas das leituras. */
  sync(): Promise<SyncOutcome>;
}

/** Cria um `DeviceService` sobre um adaptador (mock por padrão). */
export function createDeviceService(adapter: BluetoothAdapter = bluetoothAdapter): DeviceService {
  return {
    getState: () => adapter.getState(),
    subscribe: (listener) => adapter.subscribe(listener),
    scan: () => adapter.scan(),
    connect: (deviceId) => adapter.connect(deviceId),
    disconnect: () => adapter.disconnect(),
    sync: async () => {
      const result = await adapter.sync();
      return { result, insulinEntries: insulinEntriesFromReadings(result.readings) };
    },
  };
}

/**
 * Serviço de dispositivos PADRÃO do app (sobre o adaptador mock).
 *
 * Ainda não está conectado à UI — existe para que a futura tela de
 * dispositivos e o estado global possam consumi-lo sem reescrever a camada.
 */
export const deviceService: DeviceService = createDeviceService();
