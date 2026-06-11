import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';

import { canStartOperation, ConnectedDevice, DeviceConnectionState, DeviceSyncRecord } from '@/domain/devices';
import { DAY_STATUS_META } from '@/domain/status';
import { deviceService } from '@/services/devices';
import {
  AppAlert,
  AppEvent,
  AppSettings,
  BluetoothPermissionStatus,
  DayStatusLevel,
  InsulinEntry,
  MealEntry,
  MealType,
  Reminder,
  ReminderType,
  UserProfile,
} from '@/types';
import { toAppError } from '@/utils';

import { appReducer, AppState, createInitialState, InsulinPatch, MealPatch, ProfilePatch } from './appReducer';
import { buildLocalReportJSON, buildLocalReportText } from './report';
import {
  selectCareStreak,
  selectDayStatus,
  selectTodayCarbs,
  selectTodaySummary,
  selectUnreadCount,
  selectVisibleAlerts,
  TodayCarbs,
  TodaySummary,
} from './selectors';
import { clearPersisted, loadPersistedDetailed, savePersisted } from './storage';

interface AppContextValue {
  state: AppState;
  // Derivados
  todaySummary: TodaySummary;
  dayStatus: DayStatusLevel;
  dayStatusMeta: (typeof DAY_STATUS_META)[DayStatusLevel];
  careStreak: number;
  unreadCount: number;
  activeAlerts: AppAlert[];
  fontScale: number;
  canUndo: boolean;
  profile: UserProfile;
  reminders: Reminder[];
  eventLog: AppEvent[];
  // Alimentação
  meals: MealEntry[];
  todayCarbs: TodayCarbs;
  carbTargetG: number;
  // Dispositivos (derivados)
  deviceConnection: DeviceConnectionState;
  knownDevices: ConnectedDevice[];
  deviceBusy: boolean;
  deviceLastError: string | null;
  lastSync: string | null;
  deviceSyncHistory: DeviceSyncRecord[];
  bluetoothPermission: BluetoothPermissionStatus;
  // Ações de insulina/alertas
  addInsulin: (entry: InsulinEntry) => void;
  updateInsulin: (id: string, patch: InsulinPatch) => void;
  deleteInsulin: (id: string) => void;
  restoreInsulin: (id: string) => void;
  undoLast: () => void;
  markRead: (id: string) => void;
  resolve: (id: string) => void;
  snooze: (id: string) => void;
  markAllRead: () => void;
  toggle: (key: keyof AppSettings) => void;
  // Perfil / lembretes / dados locais
  updateProfile: (patch: ProfilePatch) => void;
  addReminder: (input: { title: string; type: ReminderType; timeLabel: string }) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
  // Alimentação
  addMeal: (input: { description: string; mealType: MealType; carbsGrams?: number }) => void;
  updateMeal: (id: string, patch: MealPatch) => void;
  deleteMeal: (id: string) => void;
  setCarbTarget: (value: number) => void;
  resetLocalData: () => Promise<void>;
  restoreDemo: () => Promise<void>;
  exportReportText: () => string;
  exportReportJSON: () => string;
  // Dispositivo
  scanDevices: () => Promise<void>;
  connectDevice: (deviceId: string) => Promise<void>;
  reconnectLast: () => Promise<void>;
  disconnectDevice: () => Promise<void>;
  syncDevice: () => Promise<void>;
  clearDeviceError: () => void;
}

const INITIAL = createInitialState();

const FALLBACK: AppContextValue = {
  state: INITIAL,
  todaySummary: { count: 0, total: 0, average: 0, dayLabel: null },
  dayStatus: 'idle',
  dayStatusMeta: DAY_STATUS_META.idle,
  careStreak: 0,
  unreadCount: 0,
  activeAlerts: [],
  fontScale: 1,
  canUndo: false,
  profile: INITIAL.profile,
  reminders: INITIAL.reminders,
  eventLog: [],
  meals: INITIAL.meals,
  todayCarbs: { total: 0, count: 0, dayLabel: null },
  carbTargetG: INITIAL.settings.carbTargetG,
  deviceConnection: INITIAL.deviceConnection,
  knownDevices: [],
  deviceBusy: false,
  deviceLastError: null,
  lastSync: null,
  deviceSyncHistory: [],
  bluetoothPermission: 'granted',
  addInsulin: () => undefined,
  updateInsulin: () => undefined,
  deleteInsulin: () => undefined,
  restoreInsulin: () => undefined,
  undoLast: () => undefined,
  markRead: () => undefined,
  resolve: () => undefined,
  snooze: () => undefined,
  markAllRead: () => undefined,
  toggle: () => undefined,
  updateProfile: () => undefined,
  addReminder: () => undefined,
  toggleReminder: () => undefined,
  deleteReminder: () => undefined,
  addMeal: () => undefined,
  updateMeal: () => undefined,
  deleteMeal: () => undefined,
  setCarbTarget: () => undefined,
  resetLocalData: async () => undefined,
  restoreDemo: async () => undefined,
  exportReportText: () => '',
  exportReportJSON: () => '',
  scanDevices: async () => undefined,
  connectDevice: async () => undefined,
  reconnectLast: async () => undefined,
  disconnectDevice: async () => undefined,
  syncDevice: async () => undefined,
  clearDeviceError: () => undefined,
};

const AppContext = createContext<AppContextValue>(FALLBACK);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);

  // Hidratação: carrega dados locais (migrando v1→v2 se preciso) antes do estado final.
  useEffect(() => {
    let active = true;
    loadPersistedDetailed().then(({ snapshot, migratedFromV1 }) => {
      if (!active) return;
      dispatch({ type: 'HYDRATE', payload: snapshot });
      if (migratedFromV1) {
        dispatch({
          type: 'LOG_EVENT',
          payload: {
            event: {
              id: `ev-migrate-${Date.now()}`,
              type: 'storage_migrated',
              message: 'Dados migrados de v1 para v2',
              createdAt: new Date().toISOString(),
            },
          },
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Salvamento automático após mudanças relevantes (só depois do boot).
  const firstSave = useRef(true);
  useEffect(() => {
    if (!state.booted) return;
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    savePersisted({
      insulinEntries: state.insulinEntries,
      meals: state.meals,
      settings: state.settings,
      alerts: state.alerts,
      alertCooldowns: state.alertCooldowns,
      knownDevices: state.knownDevices,
      connectedDevice: state.deviceConnection.device,
      deviceLastSyncAt: state.deviceConnection.lastSyncAt,
      deviceSyncHistory: state.deviceSyncHistory,
      profile: state.profile,
      reminders: state.reminders,
      eventLog: state.eventLog,
    });
  }, [
    state.booted,
    state.insulinEntries,
    state.meals,
    state.settings,
    state.alerts,
    state.alertCooldowns,
    state.knownDevices,
    state.deviceConnection.device,
    state.deviceConnection.lastSyncAt,
    state.deviceSyncHistory,
    state.profile,
    state.reminders,
    state.eventLog,
  ]);

  // Simulação periódica.
  useEffect(() => {
    const id = setInterval(() => dispatch({ type: 'TICK' }), 6000);
    return () => clearInterval(id);
  }, []);

  // Espelha o status do serviço de dispositivos no estado global.
  useEffect(() => {
    const unsubscribe = deviceService.subscribe((connection) =>
      dispatch({ type: 'DEVICE_STATE_CHANGED', payload: { connection } })
    );
    return unsubscribe;
  }, []);

  const addInsulin = useCallback((entry: InsulinEntry) => dispatch({ type: 'ADD_INSULIN', payload: { entry } }), []);
  const updateInsulin = useCallback((id: string, patch: InsulinPatch) => dispatch({ type: 'UPDATE_INSULIN', payload: { id, patch } }), []);
  const deleteInsulin = useCallback((id: string) => dispatch({ type: 'DELETE_INSULIN', payload: { id } }), []);
  const restoreInsulin = useCallback((id: string) => dispatch({ type: 'RESTORE_INSULIN', payload: { id } }), []);
  const undoLast = useCallback(() => dispatch({ type: 'UNDO_LAST_INSULIN' }), []);
  const markRead = useCallback((id: string) => dispatch({ type: 'MARK_READ', payload: { id } }), []);
  const resolve = useCallback((id: string) => dispatch({ type: 'RESOLVE', payload: { id } }), []);
  const snooze = useCallback((id: string) => dispatch({ type: 'SNOOZE', payload: { id } }), []);
  const markAllRead = useCallback(() => dispatch({ type: 'MARK_ALL_READ' }), []);
  const toggle = useCallback((key: keyof AppSettings) => dispatch({ type: 'TOGGLE', payload: { key } }), []);

  const updateProfile = useCallback((patch: ProfilePatch) => dispatch({ type: 'UPDATE_PROFILE', payload: { patch } }), []);
  const addReminder = useCallback((input: { title: string; type: ReminderType; timeLabel: string }) => {
    const nowISO = new Date().toISOString();
    const reminder: Reminder = {
      id: `rem-${Date.now()}`,
      title: input.title,
      type: input.type,
      timeLabel: input.timeLabel,
      enabled: true,
      createdAt: nowISO,
      updatedAt: nowISO,
    };
    dispatch({ type: 'ADD_REMINDER', payload: { reminder } });
  }, []);
  const toggleReminder = useCallback((id: string) => dispatch({ type: 'TOGGLE_REMINDER', payload: { id } }), []);
  const deleteReminder = useCallback((id: string) => dispatch({ type: 'DELETE_REMINDER', payload: { id } }), []);

  const addMeal = useCallback((input: { description: string; mealType: MealType; carbsGrams?: number }) => {
    const meal: MealEntry = {
      id: `meal-${Date.now()}`,
      description: input.description,
      mealType: input.mealType,
      carbsGrams: input.carbsGrams,
      eatenAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_MEAL', payload: { meal } });
  }, []);
  const updateMeal = useCallback((id: string, patch: MealPatch) => dispatch({ type: 'UPDATE_MEAL', payload: { id, patch } }), []);
  const deleteMeal = useCallback((id: string) => dispatch({ type: 'DELETE_MEAL', payload: { id } }), []);
  const setCarbTarget = useCallback((value: number) => dispatch({ type: 'SET_CARB_TARGET', payload: { value } }), []);

  const resetLocalData = useCallback(async () => {
    await clearPersisted();
    dispatch({ type: 'RESET_LOCAL_DATA' });
  }, []);
  const restoreDemo = useCallback(async () => {
    await clearPersisted();
    dispatch({ type: 'RESTORE_DEMO_DATA' });
  }, []);

  const stateRef = useRef(state);
  stateRef.current = state;
  const exportReportText = useCallback(() => buildLocalReportText(stateRef.current), []);
  const exportReportJSON = useCallback(() => buildLocalReportJSON(stateRef.current), []);

  // Trava simples para evitar operações de dispositivo concorrentes.
  const opLock = useRef(false);

  const scanDevices = useCallback(async () => {
    if (opLock.current || !canStartOperation(deviceService.getState().status, 'scan')) return;
    opLock.current = true;
    dispatch({ type: 'DEVICE_SCAN_START' });
    try {
      const devices = await deviceService.scan();
      dispatch({ type: 'DEVICE_SCAN_SUCCESS', payload: { devices } });
    } catch (e) {
      dispatch({ type: 'DEVICE_ERROR', payload: { error: toAppError(e, 'device').userMessage } });
    } finally {
      opLock.current = false;
    }
  }, []);

  const connectDevice = useCallback(async (deviceId: string) => {
    if (opLock.current || !canStartOperation(deviceService.getState().status, 'connect')) return;
    opLock.current = true;
    dispatch({ type: 'DEVICE_CONNECT_START' });
    try {
      const device = await deviceService.connect(deviceId);
      dispatch({ type: 'DEVICE_CONNECT_SUCCESS', payload: { device } });
    } catch (e) {
      dispatch({ type: 'DEVICE_ERROR', payload: { error: toAppError(e, 'device').userMessage } });
    } finally {
      opLock.current = false;
    }
  }, []);

  const reconnectLast = useCallback(async () => {
    const last = stateRef.current.knownDevices[stateRef.current.knownDevices.length - 1];
    if (last) await connectDevice(last.id);
  }, [connectDevice]);

  const disconnectDevice = useCallback(async () => {
    if (opLock.current || !canStartOperation(deviceService.getState().status, 'disconnect')) return;
    opLock.current = true;
    try {
      await deviceService.disconnect();
      dispatch({ type: 'DEVICE_DISCONNECT' });
    } finally {
      opLock.current = false;
    }
  }, []);

  const syncDevice = useCallback(async () => {
    if (opLock.current) return;
    const current = deviceService.getState().device;
    if (!current || !canStartOperation(deviceService.getState().status, 'sync')) {
      dispatch({ type: 'DEVICE_ERROR', payload: { error: 'Nenhum dispositivo conectado' } });
      return;
    }
    opLock.current = true;
    dispatch({ type: 'DEVICE_SYNC_START' });
    try {
      const { result } = await deviceService.sync();
      if (result.ok) {
        dispatch({ type: 'DEVICE_SYNC_SUCCESS', payload: { result, deviceName: current.name } });
      } else {
        dispatch({
          type: 'DEVICE_SYNC_ERROR',
          payload: { deviceId: result.deviceId || current.id, deviceName: current.name, error: result.error ?? 'Falha na sincronização' },
        });
      }
    } catch (e) {
      dispatch({ type: 'DEVICE_ERROR', payload: { error: toAppError(e, 'device').userMessage } });
    } finally {
      opLock.current = false;
    }
  }, []);

  const clearDeviceError = useCallback(() => dispatch({ type: 'DEVICE_CLEAR_ERROR' }), []);

  const value = useMemo<AppContextValue>(() => {
    const todaySummary = selectTodaySummary(state.insulinEntries);
    const dayStatus = selectDayStatus(state);
    return {
      state,
      todaySummary,
      dayStatus,
      dayStatusMeta: DAY_STATUS_META[dayStatus],
      careStreak: selectCareStreak(state.insulinEntries),
      unreadCount: selectUnreadCount(state.alerts),
      activeAlerts: selectVisibleAlerts(state.alerts),
      fontScale: state.settings.easyRead ? 1.12 : 1,
      canUndo: !!state.lastAddedId,
      profile: state.profile,
      reminders: state.reminders,
      eventLog: state.eventLog,
      meals: state.meals,
      todayCarbs: selectTodayCarbs(state.meals),
      carbTargetG: state.settings.carbTargetG,
      deviceConnection: state.deviceConnection,
      knownDevices: state.knownDevices,
      deviceBusy: state.deviceBusy,
      deviceLastError: state.deviceLastError,
      lastSync: state.deviceConnection.lastSyncAt,
      deviceSyncHistory: state.deviceSyncHistory,
      bluetoothPermission: state.bluetoothPermission,
      addInsulin,
      updateInsulin,
      deleteInsulin,
      restoreInsulin,
      undoLast,
      markRead,
      resolve,
      snooze,
      markAllRead,
      toggle,
      updateProfile,
      addReminder,
      toggleReminder,
      deleteReminder,
      addMeal,
      updateMeal,
      deleteMeal,
      setCarbTarget,
      resetLocalData,
      restoreDemo,
      exportReportText,
      exportReportJSON,
      scanDevices,
      connectDevice,
      reconnectLast,
      disconnectDevice,
      syncDevice,
      clearDeviceError,
    };
  }, [
    state,
    addInsulin,
    updateInsulin,
    deleteInsulin,
    restoreInsulin,
    undoLast,
    markRead,
    resolve,
    snooze,
    markAllRead,
    toggle,
    updateProfile,
    addReminder,
    toggleReminder,
    deleteReminder,
    addMeal,
    updateMeal,
    deleteMeal,
    setCarbTarget,
    resetLocalData,
    restoreDemo,
    exportReportText,
    exportReportJSON,
    scanDevices,
    connectDevice,
    reconnectLast,
    disconnectDevice,
    syncDevice,
    clearDeviceError,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** Hook principal para acessar o estado vivo do app. */
export function useApp(): AppContextValue {
  return useContext(AppContext);
}

/** Escala de fonte (modo leitura fácil). Seguro fora do provider (= 1). */
export function useFontScale(): number {
  return useContext(AppContext).fontScale;
}
