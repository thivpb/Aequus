import { DataSource, ReadingConfidence } from '@/types';

/**
 * Tipos de DOMÍNIO para dispositivos/sensores (ex.: caneta de insulina, CGM,
 * pulseira). Esta camada é independente de UI e de qualquer biblioteca nativa.
 *
 * Nada aqui faz julgamento clínico nem sugere dose — apenas descreve o estado
 * de conexão e leituras genéricas que um dispositivo poderia reportar.
 */

/** Estados possíveis da conexão com um dispositivo. */
export type DeviceConnectionStatus =
  | 'disconnected'
  | 'scanning'
  | 'connecting'
  | 'connected'
  | 'syncing'
  | 'error';

/** O que um dispositivo é capaz de reportar. */
export type DeviceCapability =
  | 'insulin_pen'
  | 'glucose'
  | 'heart_rate'
  | 'steps'
  | 'spo2'
  | 'sleep';

/** Um dispositivo pareado/conectado. */
export interface ConnectedDevice {
  id: string;
  name: string;
  model?: string;
  capabilities: DeviceCapability[];
  /** Nível de bateria em % (0–100). */
  batteryLevel?: number;
  /** Qualidade do sinal em % (0–100). */
  signalStrength?: number;
  firmware?: string;
  /** Última sincronização bem-sucedida (ISO) ou null se nunca sincronizou. */
  lastSyncAt?: string | null;
}

/** Uma leitura genérica vinda de um dispositivo. */
export interface DeviceReading {
  id: string;
  deviceId: string;
  capability: DeviceCapability;
  value: number;
  unit: string;
  takenAt: string; // ISO datetime
  /** Origem do canal de dados ('mock' no protótipo, 'device' no futuro real). */
  source: DataSource;
  confidence?: ReadingConfidence;
}

/** Resultado de uma tentativa de sincronização. */
export interface DeviceSyncResult {
  ok: boolean;
  deviceId: string;
  syncedAt: string; // ISO datetime
  readings: DeviceReading[];
  error?: string;
}

/**
 * Registro RESUMIDO de uma sincronização, guardado no histórico do estado.
 * Leve o bastante para ser persistido (não guarda as leituras cruas).
 */
export interface DeviceSyncRecord {
  id: string;
  deviceId: string;
  deviceName?: string;
  syncedAt: string; // ISO datetime
  ok: boolean;
  /** Total de leituras recebidas nesta sincronização. */
  readingsCount: number;
  /** Quantos registros de insulina foram adicionados ao histórico. */
  insulinAdded: number;
  error?: string;
}

/** Snapshot completo do estado de conexão (consumível por estado/UI futuros). */
export interface DeviceConnectionState {
  status: DeviceConnectionStatus;
  device: ConnectedDevice | null;
  lastSyncAt: string | null;
  error: string | null;
}

/** Estado inicial padrão: nada conectado. */
export const INITIAL_CONNECTION_STATE: DeviceConnectionState = {
  status: 'disconnected',
  device: null,
  lastSyncAt: null,
  error: null,
};

/** Rótulos pt-BR seguros para cada status (úteis para uma UI futura). */
export const CONNECTION_STATUS_LABEL: Record<DeviceConnectionStatus, string> = {
  disconnected: 'Desconectado',
  scanning: 'Procurando dispositivos',
  connecting: 'Conectando',
  connected: 'Conectado',
  syncing: 'Sincronizando',
  error: 'Erro de conexão',
};

/** Indica se o estado representa uma operação em andamento. */
export function isBusyStatus(status: DeviceConnectionStatus): boolean {
  return status === 'scanning' || status === 'connecting' || status === 'syncing';
}

/**
 * Chave COMPOSTA e estável de uma leitura, independente do `id` (que pode mudar
 * entre sessões). Usada para deduplicar leituras e entradas derivadas mesmo
 * após reload: duas leituras com o mesmo dispositivo, capacidade, instante,
 * valor e unidade são consideradas a mesma.
 */
export function deviceReadingKey(reading: DeviceReading): string {
  return [reading.deviceId, reading.capability, reading.takenAt, reading.value, reading.unit].join('|');
}

/**
 * Valida transições da máquina de estados de conexão. Bloqueia operações
 * inseguras (ex.: sincronizar sem estar conectado, conectar durante sync).
 */
export function canStartOperation(
  status: DeviceConnectionStatus,
  op: 'scan' | 'connect' | 'disconnect' | 'sync'
): boolean {
  if (isBusyStatus(status)) return false; // nada novo durante scanning/connecting/syncing
  switch (op) {
    case 'sync':
      return status === 'connected';
    case 'disconnect':
      return status === 'connected' || status === 'error';
    case 'scan':
    case 'connect':
      return status === 'disconnected' || status === 'connected' || status === 'error';
    default:
      return false;
  }
}
