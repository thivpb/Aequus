import { ConnectedDevice, DeviceSyncRecord } from '@/domain/devices';
import { computeCareStreak, computeDayStatus } from '@/domain/status';
import { AppAlert, AlertCategory, DataSource, DayStatusLevel, InsulinEntry, InsulinType, MealEntry } from '@/types';
import { averageUnits, round, toISODate, totalUnits } from '@/utils';

import { AppState } from './appReducer';

/**
 * SELECTORS puros e testáveis sobre o estado global. Sem React/UI.
 *
 * Regra geral: resumos e contagens ignoram registros com soft delete
 * (`deletedAt`). Alertas "visíveis" ignoram resolvidos e adiados não vencidos.
 */

export interface TodaySummary {
  count: number;
  total: number;
  average: number;
  dayLabel: string | null;
}

/** Registros vivos (exclui soft-deleted). */
export function liveEntries(entries: InsulinEntry[]): InsulinEntry[] {
  return entries.filter((e) => !e.deletedAt);
}

/** Registros excluídos (soft delete). */
export function selectDeletedEntries(entries: InsulinEntry[]): InsulinEntry[] {
  return entries.filter((e) => !!e.deletedAt);
}

/** Resumo dos registros do dia mais recente (ignora deletados). */
export function selectTodaySummary(entries: InsulinEntry[]): TodaySummary {
  const live = liveEntries(entries);
  const latestDay = live[0] ? toISODate(live[0].takenAt) : null;
  const todays = latestDay ? live.filter((e) => toISODate(e.takenAt) === latestDay) : [];
  return {
    count: todays.length,
    total: totalUnits(todays),
    average: round(averageUnits(todays)),
    dayLabel: latestDay,
  };
}

// ---------------- Alertas ----------------

/** Alertas não resolvidos (inclui adiados). */
export function selectActiveAlerts(alerts: AppAlert[]): AppAlert[] {
  return alerts.filter((a) => !a.resolved);
}

/** Alertas VISÍVEIS: não resolvidos e não adiados (ou com adiamento vencido). */
export function selectVisibleAlerts(alerts: AppAlert[], now: Date = new Date()): AppAlert[] {
  const t = now.getTime();
  return alerts.filter((a) => !a.resolved && !(a.snoozedUntil && new Date(a.snoozedUntil).getTime() > t));
}

/** Quantidade de alertas visíveis e não lidos (badge do sino). */
export function selectUnreadCount(alerts: AppAlert[], now: Date = new Date()): number {
  return selectVisibleAlerts(alerts, now).filter((a) => !a.read).length;
}

/** Há algum aviso (warning) visível e ainda não lido? */
export function selectHasOpenWarning(alerts: AppAlert[], now: Date = new Date()): boolean {
  return selectVisibleAlerts(alerts, now).some((a) => a.tone === 'warning' && !a.read);
}

/** Alertas visíveis de uma categoria (categoria ausente = 'routine'). */
export function selectAlertsByCategory(alerts: AppAlert[], category: AlertCategory, now: Date = new Date()): AppAlert[] {
  return selectVisibleAlerts(alerts, now).filter((a) => (a.category ?? 'routine') === category);
}

/**
 * Status geral do dia (educativo, não clínico). Considera apenas registros de
 * HOJE de fato — registros de ontem não deixam o dia "em dia".
 */
export function selectDayStatus(state: AppState, now: Date = new Date()): DayStatusLevel {
  const summary = selectTodaySummary(state.insulinEntries);
  const entriesToday = summary.dayLabel === toISODate(now.toISOString()) ? summary.count : 0;
  return computeDayStatus({
    entriesToday,
    hasOpenWarning: selectHasOpenWarning(state.alerts),
  });
}

/** Dias consecutivos com registro, terminando no dia mais recente (valor REAL). */
export function selectCareStreak(entries: InsulinEntry[]): number {
  return computeCareStreak(liveEntries(entries));
}

// ---------------- Origem ----------------

/** Origem efetiva de um registro (sem source explícito = manual). */
export function entrySource(entry: InsulinEntry): DataSource {
  return entry.source ?? 'manual';
}

/** Registros vivos de uma origem específica. */
export function selectEntriesBySource(entries: InsulinEntry[], source: DataSource): InsulinEntry[] {
  return liveEntries(entries).filter((e) => entrySource(e) === source);
}

/** Contagem de registros vivos por origem. */
export function selectSourceCounts(entries: InsulinEntry[]): Record<DataSource, number> {
  const counts: Record<DataSource, number> = { manual: 0, device: 0, mock: 0 };
  for (const e of liveEntries(entries)) counts[entrySource(e)] += 1;
  return counts;
}

/** Distribuição por tipo de insulina (registros vivos). */
export function selectTypeDistribution(entries: InsulinEntry[]): Record<InsulinType, number> {
  const counts: Record<InsulinType, number> = { rapid: 0, long: 0, mixed: 0, other: 0 };
  for (const e of liveEntries(entries)) counts[e.type] += 1;
  return counts;
}

/** Contagem de registros sincronizados por dispositivo (origem device). */
export function selectSyncedByDevice(entries: InsulinEntry[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of liveEntries(entries)) {
    if (entrySource(e) === 'device' && e.deviceId) out[e.deviceId] = (out[e.deviceId] ?? 0) + 1;
  }
  return out;
}

/** ids que aparecem mais de uma vez (diagnóstico de duplicatas). */
export function selectDuplicateEntryIds(entries: InsulinEntry[]): string[] {
  const seen = new Set<string>();
  const dups = new Set<string>();
  for (const e of entries) {
    if (seen.has(e.id)) dups.add(e.id);
    else seen.add(e.id);
  }
  return Array.from(dups);
}

// ---------------- Resumos / métricas ----------------

export interface DailyInsulinSummary {
  date: string;
  count: number;
  total: number;
  average: number;
  entries: InsulinEntry[];
}

/** Agrupa registros vivos por dia (mais recente primeiro). */
export function selectDailySummaries(entries: InsulinEntry[]): DailyInsulinSummary[] {
  const map = new Map<string, InsulinEntry[]>();
  for (const e of liveEntries(entries)) {
    const day = toISODate(e.takenAt);
    const arr = map.get(day) ?? [];
    arr.push(e);
    map.set(day, arr);
  }
  return Array.from(map.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, items]) => ({
      date,
      count: items.length,
      total: totalUnits(items),
      average: round(averageUnits(items)),
      entries: items,
    }));
}

export interface PeriodInsulinSummary {
  days: number;
  count: number;
  total: number;
  average: number;
  activeDays: number;
  /** média por dia ativo. */
  perActiveDay: number;
}

/** Resumo de uma janela de `days` dias a partir de `now` (registros vivos). */
export function selectPeriodSummary(entries: InsulinEntry[], days: number, now: Date = new Date()): PeriodInsulinSummary {
  const cutoff = now.getTime() - days * 86_400_000;
  const recent = liveEntries(entries).filter((e) => new Date(e.takenAt).getTime() >= cutoff);
  const activeDays = new Set(recent.map((e) => toISODate(e.takenAt))).size;
  const total = totalUnits(recent);
  return {
    days,
    count: recent.length,
    total,
    average: round(averageUnits(recent)),
    activeDays,
    perActiveDay: activeDays ? round(total / activeDays) : 0,
  };
}

/** Atalhos de 7 e 30 dias. */
export function selectWeeklyInsulinSummary(entries: InsulinEntry[], now: Date = new Date()): PeriodInsulinSummary {
  return selectPeriodSummary(entries, 7, now);
}
export function selectMonthlyInsulinSummary(entries: InsulinEntry[], now: Date = new Date()): PeriodInsulinSummary {
  return selectPeriodSummary(entries, 30, now);
}

// ---------------- Alimentação ----------------

export interface TodayCarbs {
  total: number;
  count: number;
  dayLabel: string | null;
}

/** Carboidratos do dia mais recente registrado (não soma dias anteriores). */
export function selectTodayCarbs(meals: MealEntry[]): TodayCarbs {
  const sorted = [...meals].sort((a, b) => new Date(b.eatenAt).getTime() - new Date(a.eatenAt).getTime());
  const latestDay = sorted[0] ? toISODate(sorted[0].eatenAt) : null;
  const todays = latestDay ? sorted.filter((m) => toISODate(m.eatenAt) === latestDay) : [];
  return {
    total: todays.reduce((acc, m) => acc + (m.carbsGrams ?? 0), 0),
    count: todays.length,
    dayLabel: latestDay,
  };
}

/** Total de carboidratos de uma lista de refeições. */
export function sumCarbs(meals: MealEntry[]): number {
  return meals.reduce((acc, m) => acc + (m.carbsGrams ?? 0), 0);
}

/**
 * Status do total de carboidratos vs. a META configurável do usuário.
 * NÃO é julgamento clínico: apenas posiciona o total em relação à própria meta.
 *   under  -> bem abaixo da meta
 *   within -> dentro da meta
 *   over   -> acima da meta
 */
export type CarbLevel = 'under' | 'within' | 'over';

export function carbStatus(total: number, targetG: number): { level: CarbLevel; ratio: number } {
  if (!targetG || targetG <= 0) return { level: 'within', ratio: 0 };
  const ratio = total / targetG;
  if (ratio < 0.7) return { level: 'under', ratio };
  if (ratio <= 1) return { level: 'within', ratio };
  return { level: 'over', ratio };
}

// ---------------- Dispositivos ----------------

export function selectKnownDevices(state: AppState): ConnectedDevice[] {
  return state.knownDevices;
}
export function selectConnectedDevice(state: AppState): ConnectedDevice | null {
  return state.deviceConnection.device;
}
export function selectDeviceBusy(state: AppState): boolean {
  return state.deviceBusy;
}
export function selectLastSync(state: AppState): string | null {
  return state.deviceConnection.lastSyncAt;
}
export function selectDeviceSyncHistory(state: AppState): DeviceSyncRecord[] {
  return state.deviceSyncHistory;
}

// ---------------- Auditoria ----------------

export interface AuditCounts {
  totalEntries: number;
  manual: number;
  mock: number;
  device: number;
  deleted: number;
  duplicates: number;
  activeAlerts: number;
  syncs: number;
  events: number;
}

/** Contagens para a seção de "Saúde dos dados" / auditoria local. */
export function selectAuditCounts(state: AppState): AuditCounts {
  const counts = selectSourceCounts(state.insulinEntries);
  return {
    totalEntries: liveEntries(state.insulinEntries).length,
    manual: counts.manual,
    mock: counts.mock,
    device: counts.device,
    deleted: selectDeletedEntries(state.insulinEntries).length,
    duplicates: selectDuplicateEntryIds(state.insulinEntries).length,
    activeAlerts: selectVisibleAlerts(state.alerts).length,
    syncs: state.deviceSyncHistory.length,
    events: state.eventLog.length,
  };
}
