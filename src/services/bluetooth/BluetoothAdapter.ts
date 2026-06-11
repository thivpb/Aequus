import {
  ConnectedDevice,
  DeviceConnectionState,
  DeviceSyncResult,
} from '@/domain/devices';

/** Recebe o estado de conexão sempre que ele muda. */
export type ConnectionListener = (state: DeviceConnectionState) => void;

/**
 * CONTRATO de um adaptador Bluetooth.
 *
 * A UI e o estado do app falam apenas com esta interface — nunca com uma
 * biblioteca nativa diretamente. Isso permite trocar a implementação sem tocar
 * no resto do app:
 *   - hoje:   `MockBluetoothAdapter` (sem hardware, determinístico)
 *   - futuro: um `BlePlxAdapter` sobre `react-native-ble-plx` (ou equivalente)
 *
 * Nenhum método aqui faz julgamento clínico ou sugere dose; o adaptador apenas
 * transporta leituras genéricas e o estado de conexão.
 */
export interface BluetoothAdapter {
  /** Estado atual da conexão (síncrono). */
  getState(): DeviceConnectionState;
  /** Procura dispositivos ao alcance e retorna o que encontrou. */
  scan(): Promise<ConnectedDevice[]>;
  /** Conecta a um dispositivo pelo id. Rejeita em caso de falha. */
  connect(deviceId: string): Promise<ConnectedDevice>;
  /** Desconecta o dispositivo atual (no-op se já desconectado). */
  disconnect(): Promise<void>;
  /** Sincroniza leituras do dispositivo conectado. */
  sync(): Promise<DeviceSyncResult>;
  /** Inscreve-se em mudanças de estado. Retorna uma função para cancelar. */
  subscribe(listener: ConnectionListener): () => void;
}
