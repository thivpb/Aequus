import {
  ConnectedDevice,
  DeviceConnectionState,
  DeviceReading,
  DeviceSyncRecord,
  DeviceSyncResult,
  INITIAL_CONNECTION_STATE,
  deviceReadingKey,
  isBusyStatus,
} from '@/domain/devices';
import {
  DEVICE_ALERT_COOLDOWN_MS,
  makeContextualReminder,
  makeDeviceErrorAlert,
  makeDeviceSyncAlert,
  tickVitals,
} from '@/domain/status';
import { getHealthAverages, getLatestHealth } from '@/features/health';
import { getInsulinEntries } from '@/features/insulin';
import { getMeals } from '@/features/nutrition';
import { getProfile } from '@/features/profile';
import { insulinEntriesFromReadings } from '@/services/devices/mappers';
import {
  AppAlert,
  AppEvent,
  AppEventType,
  AppSettings,
  BluetoothPermissionStatus,
  InsulinEntry,
  LiveVitals,
  MealEntry,
  Reminder,
  UserProfile,
} from '@/types';

/** Campos editáveis de um registro de insulina. */
export type InsulinPatch = Partial<Pick<InsulinEntry, 'units' | 'type' | 'takenAt' | 'note'>>;
/** Campos editáveis do perfil (segurança: nada clínico/dose). */
export type ProfilePatch = Partial<Pick<UserProfile, 'name' | 'diabetesType' | 'insulinUnitLabel'>>;
/** Campos editáveis de uma refeição. */
export type MealPatch = Partial<Pick<MealEntry, 'description' | 'mealType' | 'carbsGrams' | 'eatenAt'>>;

/** Estado global vivo do app. Persistido localmente (sem backend). */
export interface AppState {
  booted: boolean;
  insulinEntries: InsulinEntry[];
  meals: MealEntry[];
  vitals: LiveVitals;
  alerts: AppAlert[];
  alertCooldowns: Record<string, string>;
  settings: AppSettings;
  profile: UserProfile;
  reminders: Reminder[];
  eventLog: AppEvent[];
  lastAddedId: string | null;
  tick: number;

  // --- Dispositivos (mock hoje, BLE no futuro) ---
  deviceConnection: DeviceConnectionState;
  knownDevices: ConnectedDevice[];
  deviceReadings: DeviceReading[];
  deviceSyncHistory: DeviceSyncRecord[];
  deviceLastError: string | null;
  deviceBusy: boolean;
  bluetoothPermission: BluetoothPermissionStatus;
}

export interface HydratePayload {
  insulinEntries?: InsulinEntry[];
  meals?: MealEntry[];
  settings?: Partial<AppSettings>;
  alerts?: AppAlert[];
  alertCooldowns?: Record<string, string>;
  knownDevices?: ConnectedDevice[];
  connectedDevice?: ConnectedDevice | null;
  deviceLastSyncAt?: string | null;
  deviceSyncHistory?: DeviceSyncRecord[];
  profile?: UserProfile;
  reminders?: Reminder[];
  eventLog?: AppEvent[];
}

export type AppAction =
  | { type: 'HYDRATE'; payload: HydratePayload | null }
  | { type: 'ADD_INSULIN'; payload: { entry: InsulinEntry; now?: string } }
  | { type: 'UPDATE_INSULIN'; payload: { id: string; patch: InsulinPatch; now?: string } }
  | { type: 'DELETE_INSULIN'; payload: { id: string; now?: string } }
  | { type: 'RESTORE_INSULIN'; payload: { id: string } }
  | { type: 'UNDO_LAST_INSULIN' }
  | { type: 'TICK'; payload?: { now?: Date } }
  | { type: 'MARK_READ'; payload: { id: string } }
  | { type: 'RESOLVE'; payload: { id: string } }
  | { type: 'SNOOZE'; payload: { id: string; now?: string; minutes?: number } }
  | { type: 'MARK_ALL_READ' }
  | { type: 'TOGGLE'; payload: { key: keyof AppSettings } }
  | { type: 'UPDATE_PROFILE'; payload: { patch: ProfilePatch; now?: string } }
  | { type: 'ADD_REMINDER'; payload: { reminder: Reminder } }
  | { type: 'TOGGLE_REMINDER'; payload: { id: string } }
  | { type: 'DELETE_REMINDER'; payload: { id: string } }
  | { type: 'ADD_MEAL'; payload: { meal: MealEntry } }
  | { type: 'UPDATE_MEAL'; payload: { id: string; patch: MealPatch } }
  | { type: 'DELETE_MEAL'; payload: { id: string } }
  | { type: 'SET_CARB_TARGET'; payload: { value: number } }
  | { type: 'RESET_LOCAL_DATA'; payload?: { now?: string } }
  | { type: 'RESTORE_DEMO_DATA'; payload?: { now?: string } }
  | { type: 'LOG_EVENT'; payload: { event: AppEvent } }
  | { type: 'SET_BT_PERMISSION'; payload: { status: BluetoothPermissionStatus } }
  // --- Dispositivos ---
  | { type: 'DEVICE_STATE_CHANGED'; payload: { connection: DeviceConnectionState } }
  | { type: 'DEVICE_SCAN_START' }
  | { type: 'DEVICE_SCAN_SUCCESS'; payload: { devices: ConnectedDevice[] } }
  | { type: 'DEVICE_CONNECT_START' }
  | { type: 'DEVICE_CONNECT_SUCCESS'; payload: { device: ConnectedDevice } }
  | { type: 'DEVICE_DISCONNECT' }
  | { type: 'DEVICE_SYNC_START' }
  | { type: 'DEVICE_SYNC_SUCCESS'; payload: { result: DeviceSyncResult; deviceName?: string; now?: string } }
  | { type: 'DEVICE_SYNC_ERROR'; payload: { deviceId: string; deviceName?: string; error: string; now?: string } }
  | { type: 'DEVICE_ERROR'; payload: { error: string; now?: string } }
  | { type: 'DEVICE_CLEAR_ERROR' };

const REGISTRO_DO_DIA = 'Registro do dia';
const MAX_READINGS = 100;
const MAX_SYNC_HISTORY = 20;
const MAX_EVENTS = 100;
const DEFAULT_SNOOZE_MS = 1000 * 60 * 60 * 2; // 2h

/** Alertas de seed com horários RELATIVOS a agora (coerentes em qualquer dia). */
function makeSeedAlerts(now: Date = new Date()): AppAlert[] {
  const at = (daysAgo: number, hour: number, minute: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute, 0, 0);
    return d;
  };
  const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const morning = at(0, 8, 10) <= now ? at(0, 8, 10) : at(1, 8, 10);
  const morningLabel = morning.getDate() === now.getDate() ? `Hoje, ${hhmm(morning)}` : `Ontem, ${hhmm(morning)}`;
  const lastNight = at(1, 21, 30);
  return [
    {
      id: 'seed-1',
      tone: 'info',
      icon: '🧭',
      title: 'Dica de rotina',
      message: 'Anotar logo após aplicar deixa seu histórico mais fiel e fácil de revisar.',
      time: morningLabel,
      read: false,
      resolved: false,
      createdAt: morning.toISOString(),
      category: 'routine',
      priority: 'normal',
    },
    {
      id: 'seed-2',
      tone: 'success',
      icon: '🔥',
      title: 'Constância em dia',
      message: 'Você vem mantendo seus registros dia após dia. Seu pet agradece!',
      time: `Ontem, ${hhmm(lastNight)}`,
      read: true,
      resolved: false,
      createdAt: lastNight.toISOString(),
      category: 'routine',
      priority: 'low',
    },
  ];
}

const SEED_REMINDERS: Reminder[] = [
  { id: 'rem-1', title: 'Insulina da manhã', type: 'insulin', timeLabel: '07:30', enabled: true, createdAt: '2026-06-01T00:00:00.000Z', updatedAt: '2026-06-01T00:00:00.000Z' },
  { id: 'rem-2', title: 'Insulina da noite', type: 'insulin', timeLabel: '22:00', enabled: true, createdAt: '2026-06-01T00:00:00.000Z', updatedAt: '2026-06-01T00:00:00.000Z' },
  { id: 'rem-3', title: 'Anotar refeições', type: 'meal', timeLabel: 'Após as refeições', enabled: false, createdAt: '2026-06-01T00:00:00.000Z', updatedAt: '2026-06-01T00:00:00.000Z' },
];

const DEFAULT_SETTINGS: AppSettings = {
  reminders: true,
  easyRead: false,
  reduceMotion: false,
  shareWithTeam: false,
  localOnly: true,
  demoMode: true,
  carbTargetG: 250,
};

const CARB_TARGET_MIN = 30;
const CARB_TARGET_MAX = 600;

/** Dispositivo conhecido de demonstração (mesmo id do catálogo mock, p/ reconectar). */
const SEED_KNOWN_DEVICES: ConnectedDevice[] = [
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
];

/** Perfil neutro usado no estado LIMPO (após apagar dados locais). */
function blankProfile(nowISO: string): UserProfile {
  return { id: 'local-user', name: 'Você', avatarEmoji: '🙂', insulinUnitLabel: 'UI', createdAt: nowISO };
}

function initialVitals(): LiveVitals {
  const averages = getHealthAverages();
  const latest = getLatestHealth();
  return {
    heartRate: latest.restingHeartRateBpm ?? averages.heartRate,
    sleepHours: latest.sleepHours ?? averages.sleep,
    steps: latest.steps ?? averages.steps,
    spo2: 97,
    lastSyncMinutes: 0,
  };
}

/**
 * Estado base do app. Por padrão já vem com os dados de DEMONSTRAÇÃO (seeds),
 * para que a primeira execução e a restauração de demo compartilhem a mesma
 * fonte. O estado LIMPO é produzido por `RESET_LOCAL_DATA`.
 */
export function createInitialState(): AppState {
  return {
    booted: false,
    insulinEntries: getInsulinEntries(),
    meals: getMeals(),
    vitals: initialVitals(),
    alerts: makeSeedAlerts(),
    alertCooldowns: {},
    settings: { ...DEFAULT_SETTINGS },
    profile: getProfile(),
    reminders: SEED_REMINDERS,
    eventLog: [],
    lastAddedId: null,
    tick: 0,
    deviceConnection: { ...INITIAL_CONNECTION_STATE },
    knownDevices: SEED_KNOWN_DEVICES,
    deviceReadings: [],
    deviceSyncHistory: [],
    deviceLastError: null,
    deviceBusy: false,
    bluetoothPermission: 'granted',
  };
}

// ---------------- helpers ----------------

/** Data local (YYYY-MM-DD) — mesma regra de `utils/toISODate`. */
function toISODate(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Registros visíveis (não excluídos) para regras de domínio. */
function liveEntries(entries: InsulinEntry[]): InsulinEntry[] {
  return entries.filter((e) => !e.deletedAt);
}

/** Registros vivos feitos HOJE de fato (dia local de `now`). */
function countToday(entries: InsulinEntry[], now: Date = new Date()): number {
  const today = toISODate(now.toISOString());
  return liveEntries(entries).filter((e) => toISODate(e.takenAt) === today).length;
}

function sortEntries(entries: InsulinEntry[]): InsulinEntry[] {
  return [...entries].sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime());
}

function sortMeals(meals: MealEntry[]): MealEntry[] {
  return [...meals].sort((a, b) => new Date(b.eatenAt).getTime() - new Date(a.eatenAt).getTime());
}

function clampCarbTarget(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SETTINGS.carbTargetG;
  return Math.min(CARB_TARGET_MAX, Math.max(CARB_TARGET_MIN, Math.round(value)));
}

function upsertDevices(current: ConnectedDevice[], incoming: ConnectedDevice[]): ConnectedDevice[] {
  const byId = new Map(current.map((d) => [d.id, d]));
  for (const d of incoming) byId.set(d.id, { ...byId.get(d.id), ...d });
  return Array.from(byId.values());
}

let eventSeq = 0;
function makeEvent(type: AppEventType, message: string, now: Date, metadata?: AppEvent['metadata']): AppEvent {
  eventSeq += 1;
  return { id: `ev-${now.getTime()}-${eventSeq}`, type, message, createdAt: now.toISOString(), metadata };
}

function pushEvent(log: AppEvent[], event: AppEvent): AppEvent[] {
  return [event, ...log].slice(0, MAX_EVENTS);
}

function addAlertWithCooldown(
  state: AppState,
  alert: AppAlert,
  cooldownMs: number,
  now: Date
): Pick<AppState, 'alerts' | 'alertCooldowns'> {
  const last = state.alertCooldowns[alert.title];
  if (last && now.getTime() - new Date(last).getTime() < cooldownMs) {
    return { alerts: state.alerts, alertCooldowns: state.alertCooldowns };
  }
  return {
    alerts: [alert, ...state.alerts],
    alertCooldowns: { ...state.alertCooldowns, [alert.title]: now.toISOString() },
  };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'HYDRATE': {
      const p = action.payload;
      if (!p) return { ...state, booted: true };
      const restoredDevice = p.connectedDevice ?? null;
      const baseKnown = p.knownDevices ?? state.knownDevices;
      const knownDevices = restoredDevice ? upsertDevices(baseKnown, [restoredDevice]) : baseKnown;
      return {
        ...state,
        booted: true,
        insulinEntries: p.insulinEntries ? sortEntries(p.insulinEntries) : state.insulinEntries,
        meals: p.meals ? sortMeals(p.meals) : state.meals,
        alerts: p.alerts ?? state.alerts,
        alertCooldowns: p.alertCooldowns ?? state.alertCooldowns,
        settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) },
        profile: p.profile ?? state.profile,
        reminders: p.reminders ?? state.reminders,
        eventLog: p.eventLog ?? state.eventLog,
        knownDevices,
        deviceSyncHistory: p.deviceSyncHistory ?? state.deviceSyncHistory,
        deviceConnection: {
          status: 'disconnected',
          device: null,
          lastSyncAt: p.deviceLastSyncAt ?? null,
          error: null,
        },
      };
    }

    case 'ADD_INSULIN': {
      const now = new Date(action.payload.now ?? new Date().toISOString());
      const created = action.payload.now ?? action.payload.entry.takenAt;
      const entry: InsulinEntry = {
        ...action.payload.entry,
        source: action.payload.entry.source ?? 'manual',
        confidence: action.payload.entry.confidence ?? 'user_confirmed',
        createdAt: action.payload.entry.createdAt ?? created,
      };
      const entries = sortEntries([entry, ...state.insulinEntries]);
      const alerts = state.alerts.map((a) =>
        a.title === REGISTRO_DO_DIA && !a.resolved ? { ...a, read: true, resolved: true } : a
      );
      return {
        ...state,
        insulinEntries: entries,
        alerts,
        alertCooldowns: { ...state.alertCooldowns, [REGISTRO_DO_DIA]: entry.takenAt },
        lastAddedId: entry.id,
        eventLog: pushEvent(state.eventLog, makeEvent('insulin_created', `Registro de ${entry.units} criado`, now, { id: entry.id, source: entry.source ?? 'manual' })),
      };
    }

    case 'UPDATE_INSULIN': {
      const now = action.payload.now ?? new Date().toISOString();
      const entries = sortEntries(
        state.insulinEntries.map((e) =>
          e.id === action.payload.id ? { ...e, ...action.payload.patch, updatedAt: now } : e
        )
      );
      return {
        ...state,
        insulinEntries: entries,
        eventLog: pushEvent(state.eventLog, makeEvent('insulin_updated', 'Registro editado', new Date(now), { id: action.payload.id })),
      };
    }

    case 'DELETE_INSULIN': {
      // SOFT DELETE: marca deletedAt em vez de remover.
      const now = action.payload.now ?? new Date().toISOString();
      const entries = state.insulinEntries.map((e) =>
        e.id === action.payload.id ? { ...e, deletedAt: now } : e
      );
      return {
        ...state,
        insulinEntries: entries,
        lastAddedId: state.lastAddedId === action.payload.id ? null : state.lastAddedId,
        eventLog: pushEvent(state.eventLog, makeEvent('insulin_deleted', 'Registro excluído', new Date(now), { id: action.payload.id })),
      };
    }

    case 'RESTORE_INSULIN': {
      const now = new Date();
      const entries = state.insulinEntries.map((e) =>
        e.id === action.payload.id ? { ...e, deletedAt: undefined } : e
      );
      return {
        ...state,
        insulinEntries: entries,
        eventLog: pushEvent(state.eventLog, makeEvent('insulin_restored', 'Registro restaurado', now, { id: action.payload.id })),
      };
    }

    case 'UNDO_LAST_INSULIN': {
      if (!state.lastAddedId) return state;
      // Desfazer remove DEFINITIVAMENTE o registro recém-criado (não é soft delete).
      const entries = state.insulinEntries.filter((e) => e.id !== state.lastAddedId);
      return { ...state, insulinEntries: entries, lastAddedId: null };
    }

    case 'TICK': {
      const now = action.payload?.now ?? new Date();
      const tick = state.tick + 1;
      const vitals = tickVitals(state.vitals, tick);
      const reminder = state.settings.reminders
        ? makeContextualReminder({
            entriesToday: countToday(state.insulinEntries, now),
            vitals,
            alerts: state.alerts,
            cooldowns: state.alertCooldowns,
            now,
          })
        : null;
      if (!reminder) return { ...state, vitals, tick };
      return {
        ...state,
        vitals,
        tick,
        alerts: [reminder, ...state.alerts],
        alertCooldowns: { ...state.alertCooldowns, [reminder.title]: now.toISOString() },
      };
    }

    case 'MARK_READ':
      return {
        ...state,
        alerts: state.alerts.map((a) => (a.id === action.payload.id ? { ...a, read: true } : a)),
      };

    case 'RESOLVE': {
      const now = new Date();
      const target = state.alerts.find((a) => a.id === action.payload.id);
      return {
        ...state,
        alerts: state.alerts.map((a) =>
          a.id === action.payload.id ? { ...a, read: true, resolved: true } : a
        ),
        eventLog: target
          ? pushEvent(state.eventLog, makeEvent('alert_resolved', `Alerta resolvido: ${target.title}`, now))
          : state.eventLog,
      };
    }

    case 'SNOOZE': {
      // SNOOZE REAL: define snoozedUntil (não resolve). O alerta some até vencer.
      const now = new Date(action.payload.now ?? new Date().toISOString());
      const ms = (action.payload.minutes ? action.payload.minutes * 60 * 1000 : DEFAULT_SNOOZE_MS);
      const snoozedUntil = new Date(now.getTime() + ms).toISOString();
      const target = state.alerts.find((a) => a.id === action.payload.id);
      const alerts = state.alerts.map((a) =>
        a.id === action.payload.id ? { ...a, read: true, snoozedUntil } : a
      );
      return {
        ...state,
        alerts,
        eventLog: target
          ? pushEvent(state.eventLog, makeEvent('alert_snoozed', `Alerta adiado: ${target.title}`, now, { snoozedUntil }))
          : state.eventLog,
      };
    }

    case 'MARK_ALL_READ':
      return { ...state, alerts: state.alerts.map((a) => ({ ...a, read: true })) };

    case 'TOGGLE':
      return {
        ...state,
        settings: { ...state.settings, [action.payload.key]: !state.settings[action.payload.key] },
      };

    case 'UPDATE_PROFILE': {
      const now = action.payload.now ?? new Date().toISOString();
      return {
        ...state,
        profile: { ...state.profile, ...action.payload.patch },
        eventLog: pushEvent(state.eventLog, makeEvent('insulin_updated', 'Perfil atualizado', new Date(now))),
      };
    }

    case 'ADD_REMINDER':
      return { ...state, reminders: [...state.reminders, action.payload.reminder] };

    case 'TOGGLE_REMINDER': {
      const now = new Date().toISOString();
      return {
        ...state,
        reminders: state.reminders.map((r) =>
          r.id === action.payload.id ? { ...r, enabled: !r.enabled, updatedAt: now } : r
        ),
      };
    }

    case 'DELETE_REMINDER':
      return { ...state, reminders: state.reminders.filter((r) => r.id !== action.payload.id) };

    case 'ADD_MEAL':
      return { ...state, meals: sortMeals([action.payload.meal, ...state.meals]) };

    case 'UPDATE_MEAL':
      return {
        ...state,
        meals: sortMeals(
          state.meals.map((m) => (m.id === action.payload.id ? { ...m, ...action.payload.patch } : m))
        ),
      };

    case 'DELETE_MEAL':
      return { ...state, meals: state.meals.filter((m) => m.id !== action.payload.id) };

    case 'SET_CARB_TARGET':
      return { ...state, settings: { ...state.settings, carbTargetG: clampCarbTarget(action.payload.value) } };

    case 'RESET_LOCAL_DATA': {
      // Estado LIMPO: sem registros, alertas, lembretes, dispositivos nem perfil
      // real. Sai do modo demo. NÃO impede restaurar a demo depois.
      const now = new Date(action.payload?.now ?? new Date().toISOString());
      return {
        ...createInitialState(),
        booted: true,
        insulinEntries: [],
        meals: [],
        alerts: [],
        alertCooldowns: {},
        reminders: [],
        profile: blankProfile(now.toISOString()),
        knownDevices: [],
        deviceReadings: [],
        deviceSyncHistory: [],
        deviceConnection: { ...INITIAL_CONNECTION_STATE },
        settings: { ...DEFAULT_SETTINGS, demoMode: false },
        eventLog: [makeEvent('local_data_reset', 'Dados locais apagados', now)],
      };
    }

    case 'RESTORE_DEMO_DATA': {
      // Recria todos os seeds de demonstração (registros mock, alertas, perfil,
      // lembretes e dispositivos conhecidos). Será persistido pelo provider.
      const now = new Date(action.payload?.now ?? new Date().toISOString());
      return {
        ...createInitialState(),
        booted: true,
        settings: { ...DEFAULT_SETTINGS, demoMode: true },
        eventLog: [makeEvent('demo_reloaded', 'Dados de demonstração restaurados', now)],
      };
    }

    case 'LOG_EVENT':
      return { ...state, eventLog: pushEvent(state.eventLog, action.payload.event) };

    case 'SET_BT_PERMISSION':
      return { ...state, bluetoothPermission: action.payload.status };

    // ---------------- Dispositivos ----------------

    case 'DEVICE_STATE_CHANGED': {
      const connection = action.payload.connection;
      const knownDevices = connection.device
        ? upsertDevices(state.knownDevices, [connection.device])
        : state.knownDevices;
      let deviceLastError = state.deviceLastError;
      if (connection.status === 'error') deviceLastError = connection.error ?? deviceLastError;
      else if (connection.status === 'connected' || connection.status === 'disconnected') deviceLastError = null;
      return {
        ...state,
        deviceConnection: connection,
        knownDevices,
        deviceBusy: isBusyStatus(connection.status),
        deviceLastError,
      };
    }

    case 'DEVICE_SCAN_START':
      return {
        ...state,
        deviceBusy: true,
        deviceLastError: null,
        deviceConnection: { ...state.deviceConnection, status: 'scanning', error: null },
      };

    case 'DEVICE_SCAN_SUCCESS':
      return {
        ...state,
        deviceBusy: false,
        knownDevices: upsertDevices(state.knownDevices, action.payload.devices),
        deviceConnection: {
          ...state.deviceConnection,
          status: state.deviceConnection.device ? 'connected' : 'disconnected',
        },
      };

    case 'DEVICE_CONNECT_START':
      return {
        ...state,
        deviceBusy: true,
        deviceLastError: null,
        deviceConnection: { ...state.deviceConnection, status: 'connecting', error: null },
      };

    case 'DEVICE_CONNECT_SUCCESS':
      return {
        ...state,
        deviceBusy: false,
        knownDevices: upsertDevices(state.knownDevices, [action.payload.device]),
        deviceConnection: {
          status: 'connected',
          device: action.payload.device,
          lastSyncAt: state.deviceConnection.lastSyncAt,
          error: null,
        },
      };

    case 'DEVICE_DISCONNECT':
      return {
        ...state,
        deviceBusy: false,
        deviceConnection: {
          status: 'disconnected',
          device: null,
          lastSyncAt: state.deviceConnection.lastSyncAt,
          error: null,
        },
      };

    case 'DEVICE_SYNC_START':
      return {
        ...state,
        deviceBusy: true,
        deviceLastError: null,
        deviceConnection: { ...state.deviceConnection, status: 'syncing', error: null },
        eventLog: pushEvent(state.eventLog, makeEvent('sync_started', 'Sincronização iniciada', new Date())),
      };

    case 'DEVICE_SYNC_SUCCESS': {
      const { result, deviceName } = action.payload;
      const now = action.payload.now ? new Date(action.payload.now) : new Date();

      // Dedup por CHAVE COMPOSTA (estável entre sessões), não só por id.
      const existingKeys = new Set(state.deviceReadings.map(deviceReadingKey));
      const newReadings = result.readings.filter((r) => !existingKeys.has(deviceReadingKey(r)));

      const mapped = insulinEntriesFromReadings(newReadings);
      const existingIds = new Set(state.insulinEntries.map((e) => e.id));
      const newEntries = mapped
        .filter((e) => !existingIds.has(e.id))
        .map((e) => ({ ...e, createdAt: e.createdAt ?? e.syncedAt ?? e.takenAt }));

      const insulinEntries = sortEntries([...newEntries, ...state.insulinEntries]);
      const deviceReadings = [...newReadings, ...state.deviceReadings].slice(0, MAX_READINGS);

      const record: DeviceSyncRecord = {
        id: `sync-${result.syncedAt}-${result.deviceId}`,
        deviceId: result.deviceId,
        deviceName,
        syncedAt: result.syncedAt,
        ok: true,
        readingsCount: result.readings.length,
        insulinAdded: newEntries.length,
      };
      const deviceSyncHistory = [record, ...state.deviceSyncHistory].slice(0, MAX_SYNC_HISTORY);

      const alert = makeDeviceSyncAlert(newEntries.length, now);
      const withAlert = addAlertWithCooldown(state, alert, DEVICE_ALERT_COOLDOWN_MS, now);

      return {
        ...state,
        deviceBusy: false,
        deviceLastError: null,
        insulinEntries,
        deviceReadings,
        deviceSyncHistory,
        alerts: withAlert.alerts,
        alertCooldowns: withAlert.alertCooldowns,
        eventLog: pushEvent(state.eventLog, makeEvent('sync_completed', `Sincronização concluída (+${newEntries.length})`, now, { insulinAdded: newEntries.length })),
        deviceConnection: {
          ...state.deviceConnection,
          status: 'connected',
          lastSyncAt: result.syncedAt,
          error: null,
        },
      };
    }

    case 'DEVICE_SYNC_ERROR': {
      const now = action.payload.now ? new Date(action.payload.now) : new Date();
      const record: DeviceSyncRecord = {
        id: `sync-${now.toISOString()}-${action.payload.deviceId}`,
        deviceId: action.payload.deviceId,
        deviceName: action.payload.deviceName,
        syncedAt: now.toISOString(),
        ok: false,
        readingsCount: 0,
        insulinAdded: 0,
        error: action.payload.error,
      };
      const alert = makeDeviceErrorAlert(action.payload.error, now);
      const withAlert = addAlertWithCooldown(state, alert, DEVICE_ALERT_COOLDOWN_MS, now);
      return {
        ...state,
        deviceBusy: false,
        deviceLastError: action.payload.error,
        deviceSyncHistory: [record, ...state.deviceSyncHistory].slice(0, MAX_SYNC_HISTORY),
        alerts: withAlert.alerts,
        alertCooldowns: withAlert.alertCooldowns,
        eventLog: pushEvent(state.eventLog, makeEvent('device_error', `Erro de sync: ${action.payload.error}`, now)),
        deviceConnection: { ...state.deviceConnection, status: 'connected', error: action.payload.error },
      };
    }

    case 'DEVICE_ERROR': {
      const now = action.payload.now ? new Date(action.payload.now) : new Date();
      const alert = makeDeviceErrorAlert(action.payload.error, now);
      const withAlert = addAlertWithCooldown(state, alert, DEVICE_ALERT_COOLDOWN_MS, now);
      return {
        ...state,
        deviceBusy: false,
        deviceLastError: action.payload.error,
        deviceConnection: { ...state.deviceConnection, status: 'error', error: action.payload.error },
        alerts: withAlert.alerts,
        alertCooldowns: withAlert.alertCooldowns,
        eventLog: pushEvent(state.eventLog, makeEvent('device_error', action.payload.error, now)),
      };
    }

    case 'DEVICE_CLEAR_ERROR':
      return {
        ...state,
        deviceLastError: null,
        deviceConnection:
          state.deviceConnection.status === 'error'
            ? {
                ...state.deviceConnection,
                status: state.deviceConnection.device ? 'connected' : 'disconnected',
                error: null,
              }
            : { ...state.deviceConnection, error: null },
      };

    default:
      return state;
  }
}
