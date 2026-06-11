import { StyleSheet, View } from 'react-native';

import { VERSIONS } from '@/constants/version';
import { useApp } from '@/state/AppContext';
import { selectAuditCounts } from '@/state/selectors';
import { colors, spacing } from '@/theme';
import { formatDateTime } from '@/utils';

import { AppText } from './AppText';
import { Card } from './Card';
import { MetricRow } from './MetricRow';
import { StatusPill } from './StatusPill';

/**
 * "Saúde dos dados" — auditoria local. Mostra contagens, versões e metadados.
 * Tudo derivado de selectors puros; sem dado clínico.
 */
export function AuditCard() {
  const { state, lastSync } = useApp();
  const a = selectAuditCounts(state);

  return (
    <Card>
      <View style={styles.pills}>
        <StatusPill tone="primary" icon="📊" label={`${a.totalEntries} registros`} />
        {a.deleted > 0 ? <StatusPill tone="neutral" icon="🗑️" label={`${a.deleted} excluídos`} /> : null}
        {a.duplicates > 0 ? <StatusPill tone="warning" icon="⚠️" label={`${a.duplicates} duplicados`} /> : null}
      </View>

      <MetricRow icon="✍️" label="Manuais" value={`${a.manual}`} />
      <MetricRow icon="📶" label="De dispositivo" value={`${a.device}`} />
      <MetricRow icon="🧪" label="Exemplo (seed)" value={`${a.mock}`} />
      <MetricRow icon="🔔" label="Alertas ativos" value={`${a.activeAlerts}`} />
      <MetricRow icon="🔄" label="Sincronizações" value={`${a.syncs}`} />
      <MetricRow icon="🧾" label="Eventos no log" value={`${a.events}`} />
      <MetricRow icon="🕑" label="Última sincronização" value={lastSync ? formatDateTime(lastSync) : 'Nunca'} last />

      <View style={styles.versions}>
        <AppText variant="label" color={colors.textMuted}>
          app {VERSIONS.app} · storage {VERSIONS.storage} · schema {VERSIONS.schema} · adapter {VERSIONS.mockDeviceAdapter}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xs },
  versions: { marginTop: spacing.sm },
});
