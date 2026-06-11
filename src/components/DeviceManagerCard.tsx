import { StyleSheet, View } from 'react-native';

import { CONNECTION_STATUS_LABEL, DeviceConnectionStatus } from '@/domain/devices';
import { useApp } from '@/state/AppContext';
import { colors, radius, spacing } from '@/theme';
import { formatDateTime } from '@/utils';

import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { Card } from './Card';
import { MetricRow } from './MetricRow';
import { SafetyNotice } from './SafetyNotice';
import { StatusBadge } from './StatusBadge';
import { StatusPill, Tone } from './StatusPill';

const STATUS_TONE: Record<DeviceConnectionStatus, Tone> = {
  disconnected: 'neutral',
  scanning: 'info',
  connecting: 'info',
  connected: 'success',
  syncing: 'primary',
  error: 'warning',
};

const STATUS_ICON: Record<DeviceConnectionStatus, string> = {
  disconnected: '🔌',
  scanning: '🔎',
  connecting: '🔗',
  connected: '✅',
  syncing: '🔄',
  error: '⚠️',
};

/**
 * Seção TÉCNICA (simulação) de dispositivos. Permite buscar, conectar,
 * sincronizar e desconectar um dispositivo mock — preparando a futura
 * integração Bluetooth. Não sugere dose nem faz diagnóstico.
 */
export function DeviceManagerCard() {
  const {
    deviceConnection,
    knownDevices,
    deviceBusy,
    deviceLastError,
    lastSync,
    deviceSyncHistory,
    bluetoothPermission,
    scanDevices,
    connectDevice,
    reconnectLast,
    disconnectDevice,
    syncDevice,
    clearDeviceError,
  } = useApp();

  const status = deviceConnection.status;
  const device = deviceConnection.device;
  const connected = !!device;
  const lastKnown = knownDevices[knownDevices.length - 1];

  return (
    <Card>
      <StatusBadge
        live={deviceBusy}
        tone={STATUS_TONE[status]}
        icon={STATUS_ICON[status]}
        label={CONNECTION_STATUS_LABEL[status]}
        description={
          connected
            ? `${device?.name}${device?.model ? ` · ${device.model}` : ''}`
            : 'Nenhum dispositivo conectado. Simulação técnica — sem Bluetooth real.'
        }
      />

      {/* Erro (com ícone + texto, não só cor) */}
      {deviceLastError ? (
        <View style={styles.errorBox} accessibilityRole="alert">
          <AppText style={styles.errorIcon}>⚠️</AppText>
          <AppText variant="caption" color={colors.warning} style={styles.errorText}>
            {deviceLastError}
          </AppText>
          <AppButton
            label="OK"
            variant="ghost"
            size="sm"
            onPress={clearDeviceError}
            accessibilityLabel="Dispensar erro do dispositivo"
          />
        </View>
      ) : null}

      {/* Dispositivo conectado */}
      {connected && device ? (
        <View style={styles.block}>
          <MetricRow
            icon="🔋"
            label="Bateria"
            value={device.batteryLevel != null ? `${device.batteryLevel}` : '—'}
            unit={device.batteryLevel != null ? '%' : undefined}
          />
          <MetricRow
            icon="📶"
            label="Sinal"
            value={device.signalStrength != null ? `${device.signalStrength}` : '—'}
            unit={device.signalStrength != null ? '%' : undefined}
          />
          <MetricRow
            icon="🕑"
            label="Última sincronização"
            value={lastSync ? formatDateTime(lastSync) : 'Nunca'}
            last
          />
          <View style={styles.actions}>
            <AppButton
              label="Sincronizar"
              icon="🔄"
              onPress={syncDevice}
              disabled={deviceBusy}
              style={styles.flexBtn}
              accessibilityLabel="Sincronizar dispositivo"
              accessibilityHint="Busca novas leituras do dispositivo simulado"
            />
            <AppButton
              label="Desconectar"
              variant="secondary"
              onPress={disconnectDevice}
              disabled={deviceBusy}
              style={styles.flexBtn}
              accessibilityLabel="Desconectar dispositivo"
            />
          </View>
        </View>
      ) : (
        <View style={styles.block}>
          {lastKnown ? (
            <AppButton
              label={`Reconectar a ${lastKnown.name}`}
              icon="🔁"
              variant="secondary"
              fullWidth
              onPress={reconnectLast}
              disabled={deviceBusy}
              accessibilityLabel={`Reconectar ao último dispositivo, ${lastKnown.name}`}
              accessibilityHint="Conecta novamente ao último dispositivo conhecido"
            />
          ) : null}

          <AppButton
            label={deviceBusy ? 'Procurando…' : 'Buscar dispositivos'}
            icon="🔎"
            fullWidth
            onPress={scanDevices}
            disabled={deviceBusy}
            accessibilityLabel="Buscar dispositivos"
            accessibilityHint="Procura dispositivos próximos (simulação)"
          />

          {knownDevices.length > 0 ? (
            <View style={styles.list}>
              <AppText variant="overline">Dispositivos conhecidos</AppText>
              {knownDevices.map((d) => (
                <View key={d.id} style={styles.deviceRow}>
                  <View style={styles.deviceInfo}>
                    <AppText variant="bodyStrong">{d.name}</AppText>
                    <AppText variant="caption" color={colors.textMuted}>
                      {d.model ?? d.id}
                      {d.batteryLevel != null ? ` · 🔋 ${d.batteryLevel}%` : ''}
                    </AppText>
                  </View>
                  <AppButton
                    label="Conectar"
                    size="sm"
                    onPress={() => connectDevice(d.id)}
                    disabled={deviceBusy}
                    accessibilityLabel={`Conectar a ${d.name}`}
                  />
                </View>
              ))}
            </View>
          ) : null}
        </View>
      )}

      {/* Histórico de sincronizações */}
      {deviceSyncHistory.length > 0 ? (
        <View style={styles.block}>
          <AppText variant="overline">Últimas sincronizações</AppText>
          {deviceSyncHistory.slice(0, 4).map((s) => (
            <View key={s.id} style={styles.syncRow}>
              <AppText style={styles.syncIcon}>{s.ok ? '✅' : '⚠️'}</AppText>
              <View style={styles.deviceInfo}>
                <AppText variant="caption" color={colors.textPrimary}>
                  {formatDateTime(s.syncedAt)}
                </AppText>
                <AppText variant="label" color={colors.textMuted}>
                  {s.ok ? `+${s.insulinAdded} ${s.insulinAdded === 1 ? 'registro' : 'registros'} · ${s.readingsCount} leituras` : (s.error ?? 'erro')}
                </AppText>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.pills}>
        <StatusPill tone="info" icon="🧪" label="Simulação técnica" />
        <StatusPill
          tone={bluetoothPermission === 'granted' ? 'success' : 'warning'}
          icon="🔐"
          label={`Permissão: ${bluetoothPermission === 'granted' ? 'concedida' : bluetoothPermission}`}
        />
      </View>
      <SafetyNotice text="Esta área é uma simulação para preparar a futura conexão Bluetooth. Nenhum dado aqui sugere dose ou diagnóstico." />
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  flexBtn: { flex: 1 },
  list: { gap: spacing.sm, marginTop: spacing.xs },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  deviceInfo: { flex: 1, gap: 1 },
  syncRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  syncIcon: { fontSize: 14 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: colors.warningBorder,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  errorIcon: { fontSize: 14 },
  errorText: { flex: 1 },
});
