import { ConnectedDevice, DeviceCapability, DeviceSyncRecord } from '@/domain/devices';
import {
  AppAlert,
  AppEvent,
  AppEventType,
  AppSettings,
  DataSource,
  InsulinEntry,
  InsulinType,
  MealEntry,
  MealType,
  Reminder,
  ReminderType,
  UserProfile,
} from '@/types';

/**
 * Sanitização PURA de dados lidos do disco (e antes de gravar).
 *
 * Objetivo: dados quebrados nunca chegam ao estado (e nunca são regravados).
 * Campos obrigatórios inválidos descartam o item; campos opcionais inválidos
 * são removidos. Sem dependência de AsyncStorage — testável.
 */

const INSULIN_TYPES = new Set<InsulinType>(['rapid', 'long', 'mixed', 'other']);
const SOURCES = new Set<DataSource>(['manual', 'device', 'mock']);
const CONFIDENCES = new Set(['user_confirmed', 'device_reported', 'estimated']);
const REMINDER_TYPES = new Set<ReminderType>(['insulin', 'meal', 'review', 'custom']);
const MEAL_TYPES = new Set<MealType>(['breakfast', 'lunch', 'dinner', 'snack']);
const MAX_CARBS = 1000;
const CARB_TARGET_MIN = 30;
const CARB_TARGET_MAX = 600;
const EVENT_TYPES = new Set<AppEventType>([
  'insulin_created',
  'insulin_updated',
  'insulin_deleted',
  'insulin_restored',
  'sync_started',
  'sync_completed',
  'device_error',
  'storage_migrated',
  'local_data_reset',
  'demo_reloaded',
  'alert_snoozed',
  'alert_resolved',
]);
const DEVICE_CAPABILITIES = new Set<DeviceCapability>([
  'insulin_pen',
  'glucose',
  'heart_rate',
  'steps',
  'spo2',
  'sleep',
]);

const MAX_UNITS = 1000;
const MAX_NOTE = 500;
const MAX_TITLE = 120;
const MAX_MESSAGE = 600;
const MAX_EVENTS = 100;

/** Snapshot persistível (v2). */
export interface PersistedSnapshot {
  insulinEntries: InsulinEntry[];
  settings: AppSettings;
  alerts: AppAlert[];
  alertCooldowns: Record<string, string>;
  knownDevices: ConnectedDevice[];
  connectedDevice: ConnectedDevice | null;
  deviceLastSyncAt: string | null;
  deviceSyncHistory: DeviceSyncRecord[];
  profile: UserProfile;
  reminders: Reminder[];
  eventLog: AppEvent[];
  meals: MealEntry[];
}

function isObject(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === 'object';
}

const ISO_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?)?$/;

/** ISO mais rígido que `Date.parse`: exige formato data/datetime + parse válido. */
export function isISODate(value: unknown): value is string {
  return typeof value === 'string' && ISO_RE.test(value) && !Number.isNaN(Date.parse(value));
}

function str(x: unknown, max: number): string | undefined {
  return typeof x === 'string' ? x.slice(0, max) : undefined;
}

function clampPct(x: unknown): number | undefined {
  if (typeof x !== 'number' || !Number.isFinite(x)) return undefined;
  return Math.min(100, Math.max(0, Math.round(x)));
}

function nonNegInt(x: unknown): number {
  if (typeof x !== 'number' || !Number.isFinite(x)) return 0;
  return Math.max(0, Math.round(x));
}

/** Limpa um registro de insulina; retorna null se inválido. */
export function cleanEntry(x: unknown): InsulinEntry | null {
  if (!isObject(x)) return null;
  if (typeof x.id !== 'string') return null;
  if (typeof x.units !== 'number' || !Number.isFinite(x.units) || x.units < 0 || x.units > MAX_UNITS) return null;
  if (!isISODate(x.takenAt)) return null;
  if (typeof x.type !== 'string' || !INSULIN_TYPES.has(x.type as InsulinType)) return null;

  const entry: InsulinEntry = { id: x.id, units: x.units, takenAt: x.takenAt, type: x.type as InsulinType };
  const note = str(x.note, MAX_NOTE);
  if (note !== undefined) entry.note = note;
  if (typeof x.source === 'string' && SOURCES.has(x.source as DataSource)) entry.source = x.source as DataSource;
  if (typeof x.deviceId === 'string') entry.deviceId = x.deviceId;
  if (isISODate(x.syncedAt)) entry.syncedAt = x.syncedAt;
  if (typeof x.confidence === 'string' && CONFIDENCES.has(x.confidence)) {
    entry.confidence = x.confidence as InsulinEntry['confidence'];
  }
  if (isISODate(x.createdAt)) entry.createdAt = x.createdAt;
  if (isISODate(x.updatedAt)) entry.updatedAt = x.updatedAt;
  if (isISODate(x.deletedAt)) entry.deletedAt = x.deletedAt;

  // Coerência de origem:
  //  - source 'device' exige deviceId (senão rebaixa para manual).
  if (entry.source === 'device' && !entry.deviceId) entry.source = 'manual';
  //  - deviceId sem syncedAt e sem origem de dispositivo é incoerente: descarta deviceId.
  if (entry.deviceId && !entry.syncedAt && entry.source !== 'device') delete entry.deviceId;

  return entry;
}

/** Limpa um alerta; retorna null se inválido. */
export function cleanAlert(x: unknown): AppAlert | null {
  if (!isObject(x)) return null;
  if (typeof x.id !== 'string' || typeof x.title !== 'string') return null;
  const a = x as Record<string, unknown>;
  return {
    id: x.id,
    title: str(x.title, MAX_TITLE) ?? '',
    tone: a.tone === 'success' || a.tone === 'warning' || a.tone === 'info' ? a.tone : 'info',
    icon: typeof a.icon === 'string' ? a.icon : 'ℹ️',
    message: str(a.message, MAX_MESSAGE) ?? '',
    time: typeof a.time === 'string' ? a.time : '',
    read: a.read === true,
    resolved: a.resolved === true,
    createdAt: isISODate(a.createdAt) ? (a.createdAt as string) : new Date(0).toISOString(),
    category:
      a.category === 'system' || a.category === 'device' || a.category === 'accessibility' || a.category === 'routine'
        ? a.category
        : undefined,
    priority: a.priority === 'low' || a.priority === 'high' || a.priority === 'normal' ? a.priority : undefined,
    snoozedUntil: isISODate(a.snoozedUntil) ? (a.snoozedUntil as string) : undefined,
  };
}

/** Limpa um dispositivo; retorna null se inválido. Clampa bateria/sinal 0–100. */
export function cleanDevice(x: unknown): ConnectedDevice | null {
  if (!isObject(x)) return null;
  if (typeof x.id !== 'string' || typeof x.name !== 'string') return null;
  const capabilities = Array.isArray(x.capabilities)
    ? x.capabilities.filter((c): c is DeviceCapability => typeof c === 'string' && DEVICE_CAPABILITIES.has(c as DeviceCapability))
    : [];
  const d: ConnectedDevice = { id: x.id, name: x.name, capabilities };
  if (typeof x.model === 'string') d.model = x.model;
  const battery = clampPct(x.batteryLevel);
  if (battery !== undefined) d.batteryLevel = battery;
  const signal = clampPct(x.signalStrength);
  if (signal !== undefined) d.signalStrength = signal;
  if (typeof x.firmware === 'string') d.firmware = x.firmware;
  if (isISODate(x.lastSyncAt)) d.lastSyncAt = x.lastSyncAt;
  return d;
}

/** Limpa um registro de sync; retorna null se inválido. */
export function cleanSyncRecord(x: unknown): DeviceSyncRecord | null {
  if (!isObject(x)) return null;
  if (typeof x.id !== 'string' || typeof x.deviceId !== 'string' || !isISODate(x.syncedAt)) return null;
  return {
    id: x.id,
    deviceId: x.deviceId,
    deviceName: typeof x.deviceName === 'string' ? x.deviceName : undefined,
    syncedAt: x.syncedAt,
    ok: x.ok === true,
    readingsCount: nonNegInt(x.readingsCount),
    insulinAdded: nonNegInt(x.insulinAdded),
    error: str(x.error, MAX_MESSAGE),
  };
}

/** Limpa um lembrete; retorna null se inválido. */
export function cleanReminder(x: unknown): Reminder | null {
  if (!isObject(x)) return null;
  if (typeof x.id !== 'string' || typeof x.title !== 'string') return null;
  const type = typeof x.type === 'string' && REMINDER_TYPES.has(x.type as ReminderType) ? (x.type as ReminderType) : 'custom';
  const nowISO = new Date(0).toISOString();
  return {
    id: x.id,
    title: str(x.title, MAX_TITLE) ?? '',
    type,
    timeLabel: str(x.timeLabel, 60) ?? '',
    enabled: x.enabled !== false,
    createdAt: isISODate(x.createdAt) ? (x.createdAt as string) : nowISO,
    updatedAt: isISODate(x.updatedAt) ? (x.updatedAt as string) : nowISO,
  };
}

/** Limpa um evento de log; retorna null se inválido. */
export function cleanEvent(x: unknown): AppEvent | null {
  if (!isObject(x)) return null;
  if (typeof x.id !== 'string') return null;
  if (typeof x.type !== 'string' || !EVENT_TYPES.has(x.type as AppEventType)) return null;
  return {
    id: x.id,
    type: x.type as AppEventType,
    message: str(x.message, MAX_MESSAGE) ?? '',
    createdAt: isISODate(x.createdAt) ? (x.createdAt as string) : new Date(0).toISOString(),
  };
}

function cleanProfile(x: unknown): UserProfile | undefined {
  if (!isObject(x)) return undefined;
  if (typeof x.id !== 'string' || typeof x.name !== 'string') return undefined;
  const p: UserProfile = {
    id: x.id,
    name: str(x.name, MAX_TITLE) ?? '',
    avatarEmoji: typeof x.avatarEmoji === 'string' ? x.avatarEmoji : '🙂',
    insulinUnitLabel: str(x.insulinUnitLabel, 12) ?? 'UI',
    createdAt: isISODate(x.createdAt) ? (x.createdAt as string) : new Date(0).toISOString(),
  };
  const diabetesType = str(x.diabetesType, 60);
  if (diabetesType !== undefined) p.diabetesType = diabetesType;
  if (isISODate(x.birthDate)) p.birthDate = x.birthDate;
  if (typeof x.heightCm === 'number' && Number.isFinite(x.heightCm)) p.heightCm = x.heightCm;
  if (typeof x.weightKg === 'number' && Number.isFinite(x.weightKg)) p.weightKg = x.weightKg;
  return p;
}

/** Limpa uma refeição; retorna null se inválida. */
export function cleanMeal(x: unknown): MealEntry | null {
  if (!isObject(x)) return null;
  if (typeof x.id !== 'string' || typeof x.description !== 'string') return null;
  if (typeof x.mealType !== 'string' || !MEAL_TYPES.has(x.mealType as MealType)) return null;
  if (!isISODate(x.eatenAt)) return null;
  const meal: MealEntry = {
    id: x.id,
    description: str(x.description, MAX_TITLE) ?? '',
    mealType: x.mealType as MealType,
    eatenAt: x.eatenAt,
  };
  if (typeof x.carbsGrams === 'number' && Number.isFinite(x.carbsGrams)) {
    meal.carbsGrams = Math.min(MAX_CARBS, Math.max(0, Math.round(x.carbsGrams)));
  }
  return meal;
}

function cleanSettings(x: unknown): AppSettings | undefined {
  if (!isObject(x)) return undefined;
  const b = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
  const carbTarget =
    typeof x.carbTargetG === 'number' && Number.isFinite(x.carbTargetG)
      ? Math.min(CARB_TARGET_MAX, Math.max(CARB_TARGET_MIN, Math.round(x.carbTargetG)))
      : 250;
  return {
    reminders: b(x.reminders, true),
    easyRead: b(x.easyRead, false),
    reduceMotion: b(x.reduceMotion, false),
    shareWithTeam: b(x.shareWithTeam, false),
    localOnly: b(x.localOnly, true),
    demoMode: b(x.demoMode, true),
    carbTargetG: carbTarget,
  };
}

function cleanCooldowns(x: unknown): Record<string, string> | undefined {
  if (!isObject(x)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(x)) if (isISODate(v)) out[k] = v;
  return out;
}

/** Sanitiza o snapshot completo (v1 ou v2). Campos ausentes ficam de fora. */
export function sanitizeSnapshot(parsed: unknown): Partial<PersistedSnapshot> {
  if (!isObject(parsed)) return {};
  const out: Partial<PersistedSnapshot> = {};

  if (Array.isArray(parsed.insulinEntries)) {
    out.insulinEntries = parsed.insulinEntries.map(cleanEntry).filter((e): e is InsulinEntry => e !== null);
  }
  const settings = cleanSettings(parsed.settings);
  if (settings) out.settings = settings;
  if (Array.isArray(parsed.alerts)) {
    out.alerts = parsed.alerts.map(cleanAlert).filter((a): a is AppAlert => a !== null);
  }
  const cooldowns = cleanCooldowns(parsed.alertCooldowns);
  if (cooldowns) out.alertCooldowns = cooldowns;
  if (Array.isArray(parsed.knownDevices)) {
    out.knownDevices = parsed.knownDevices.map(cleanDevice).filter((d): d is ConnectedDevice => d !== null);
  }
  if (parsed.connectedDevice !== undefined) {
    out.connectedDevice = parsed.connectedDevice === null ? null : cleanDevice(parsed.connectedDevice);
  }
  if (isISODate(parsed.deviceLastSyncAt)) out.deviceLastSyncAt = parsed.deviceLastSyncAt;
  if (Array.isArray(parsed.deviceSyncHistory)) {
    out.deviceSyncHistory = parsed.deviceSyncHistory
      .map(cleanSyncRecord)
      .filter((r): r is DeviceSyncRecord => r !== null);
  }
  const profile = cleanProfile(parsed.profile);
  if (profile) out.profile = profile;
  if (Array.isArray(parsed.reminders)) {
    out.reminders = parsed.reminders.map(cleanReminder).filter((r): r is Reminder => r !== null);
  }
  if (Array.isArray(parsed.eventLog)) {
    out.eventLog = parsed.eventLog.map(cleanEvent).filter((e): e is AppEvent => e !== null).slice(0, MAX_EVENTS);
  }
  if (Array.isArray(parsed.meals)) {
    out.meals = parsed.meals.map(cleanMeal).filter((m): m is MealEntry => m !== null);
  }
  return out;
}
