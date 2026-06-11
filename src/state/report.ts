import { VERSIONS } from '@/constants/version';
import { INSULIN_TYPE_LABEL } from '@/features/insulin';

import { AppState } from './appReducer';
import {
  entrySource,
  liveEntries,
  selectAuditCounts,
  selectMonthlyInsulinSummary,
  selectVisibleAlerts,
  selectWeeklyInsulinSummary,
} from './selectors';

/**
 * Relatório/EXPORTAÇÃO local (sem backend). Serve como primeiro backup manual
 * e base para futura importação. Funções PURAS.
 *
 * Importante: é um resumo de ACOMPANHAMENTO. Não contém recomendação de dose
 * nem diagnóstico.
 */

/** Estrutura serializável do relatório (também usada como backup JSON). */
export interface LocalReport {
  generatedAt: string;
  versions: typeof VERSIONS;
  profile: { name: string; diabetesType?: string; insulinUnitLabel: string };
  summary: {
    last7Days: ReturnType<typeof selectWeeklyInsulinSummary>;
    last30Days: ReturnType<typeof selectMonthlyInsulinSummary>;
    counts: ReturnType<typeof selectAuditCounts>;
  };
  insulinEntries: AppState['insulinEntries'];
  activeAlerts: AppState['alerts'];
  recentSyncs: AppState['deviceSyncHistory'];
}

export function buildLocalReport(state: AppState, now: Date = new Date()): LocalReport {
  return {
    generatedAt: now.toISOString(),
    versions: VERSIONS,
    profile: {
      name: state.profile.name,
      diabetesType: state.profile.diabetesType,
      insulinUnitLabel: state.profile.insulinUnitLabel,
    },
    summary: {
      last7Days: selectWeeklyInsulinSummary(state.insulinEntries, now),
      last30Days: selectMonthlyInsulinSummary(state.insulinEntries, now),
      counts: selectAuditCounts(state),
    },
    insulinEntries: state.insulinEntries,
    activeAlerts: selectVisibleAlerts(state.alerts, now),
    recentSyncs: state.deviceSyncHistory.slice(0, 10),
  };
}

/** Backup completo em JSON (inclui registros deletados, marcados como tal). */
export function buildLocalReportJSON(state: AppState, now: Date = new Date()): string {
  return JSON.stringify(buildLocalReport(state, now), null, 2);
}

/** Relatório legível em texto (para visualizar/copiar). */
export function buildLocalReportText(state: AppState, now: Date = new Date()): string {
  const r = buildLocalReport(state, now);
  const unit = r.profile.insulinUnitLabel;
  const lines: string[] = [];

  lines.push('AEQUUS — RELATÓRIO LOCAL');
  lines.push(`Gerado em: ${now.toLocaleString('pt-BR')}`);
  lines.push(`App ${r.versions.app} · storage ${r.versions.storage} · schema ${r.versions.schema}`);
  lines.push('');
  lines.push(`Pessoa: ${r.profile.name}${r.profile.diabetesType ? ` · ${r.profile.diabetesType}` : ''}`);
  lines.push('');
  lines.push('RESUMO');
  lines.push(`- 7 dias: ${r.summary.last7Days.count} registros · ${r.summary.last7Days.total} ${unit} · ${r.summary.last7Days.activeDays} dias ativos`);
  lines.push(`- 30 dias: ${r.summary.last30Days.count} registros · ${r.summary.last30Days.total} ${unit} · ${r.summary.last30Days.activeDays} dias ativos`);
  lines.push(`- Origem: manual ${r.summary.counts.manual} · dispositivo ${r.summary.counts.device} · exemplo ${r.summary.counts.mock}`);
  lines.push(`- Excluídos (soft delete): ${r.summary.counts.deleted}`);
  lines.push('');
  lines.push('HISTÓRICO (vivos)');
  for (const e of liveEntries(r.insulinEntries).slice(0, 50)) {
    lines.push(`- ${e.takenAt} · ${e.units} ${unit} · ${INSULIN_TYPE_LABEL[e.type]} · ${entrySource(e)}${e.note ? ` · ${e.note}` : ''}`);
  }
  lines.push('');
  lines.push('ALERTAS ATIVOS');
  for (const a of r.activeAlerts.slice(0, 20)) lines.push(`- [${a.tone}] ${a.title}: ${a.message}`);
  lines.push('');
  lines.push('ÚLTIMAS SINCRONIZAÇÕES');
  for (const s of r.recentSyncs) lines.push(`- ${s.syncedAt} · ${s.ok ? 'ok' : 'erro'} · +${s.insulinAdded} registros${s.error ? ` · ${s.error}` : ''}`);
  lines.push('');
  lines.push('Observação: relatório educativo de acompanhamento. Não substitui orientação médica nem sugere doses.');

  return lines.join('\n');
}
