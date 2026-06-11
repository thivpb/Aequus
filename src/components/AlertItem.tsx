import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';
import { AppAlert } from '@/types';

import { AppText } from './AppText';
import { Tone, TONES } from './StatusPill';

interface AlertItemProps {
  alert: AppAlert;
  onMarkRead?: (id: string) => void;
  onResolve?: (id: string) => void;
  onSnooze?: (id: string) => void;
}

const TONE_BY_ALERT: Record<AppAlert['tone'], Tone> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
};

/** Item de alerta/lembrete com estado de leitura e ações de rotina. */
export function AlertItem({ alert, onMarkRead, onResolve, onSnooze }: AlertItemProps) {
  const t = TONES[TONE_BY_ALERT[alert.tone]];
  const unread = !alert.read;

  return (
    <View
      style={[styles.card, { borderColor: t.border }, unread && styles.unread]}
      accessibilityLabel={`${unread ? 'Não lido. ' : ''}${alert.title}. ${alert.message}. ${alert.time}`}
    >
      <View style={[styles.iconChip, { backgroundColor: t.bg, borderColor: t.border }]}>
        <AppText style={styles.icon}>{alert.icon}</AppText>
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="bodyStrong" style={styles.title}>
            {alert.title}
          </AppText>
          {unread ? <View style={[styles.dot, { backgroundColor: t.fg }]} /> : null}
        </View>
        <AppText variant="caption" color={colors.textSecondary} style={styles.message}>
          {alert.message}
        </AppText>
        <AppText variant="label" color={colors.textMuted} style={styles.time}>
          {alert.time}
        </AppText>

        <View style={styles.actions}>
          {unread && onMarkRead ? (
            <Pressable
              onPress={() => onMarkRead(alert.id)}
              accessibilityRole="button"
              accessibilityLabel={`Marcar "${alert.title}" como lido`}
              hitSlop={8}
              style={styles.actionBtn}
            >
              <AppText variant="label" color={colors.primaryBright}>
                Marcar como lido
              </AppText>
            </Pressable>
          ) : null}
          {onSnooze ? (
            <Pressable
              onPress={() => onSnooze(alert.id)}
              accessibilityRole="button"
              accessibilityLabel={`Adiar "${alert.title}" por algumas horas`}
              accessibilityHint="Silencia este lembrete temporariamente"
              hitSlop={8}
              style={styles.actionBtn}
            >
              <AppText variant="label" color={colors.textSecondary}>
                ⏰ Adiar
              </AppText>
            </Pressable>
          ) : null}
          {onResolve ? (
            <Pressable
              onPress={() => onResolve(alert.id)}
              accessibilityRole="button"
              accessibilityLabel={`Concluir "${alert.title}"`}
              hitSlop={8}
              style={styles.actionBtn}
            >
              <AppText variant="label" color={colors.success}>
                ✓ Concluir
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  unread: { backgroundColor: colors.surfaceAlt },
  iconChip: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 18 },
  body: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  message: { lineHeight: 18 },
  time: { marginTop: 2 },
  actions: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm },
  actionBtn: { paddingVertical: 4, minHeight: 32, justifyContent: 'center' },
});
