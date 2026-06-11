import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

interface MetricRowProps {
  /** Emoji/ícone no chip à esquerda. */
  icon: string;
  label: string;
  /** Descrição secundária opcional sob o rótulo. */
  hint?: string;
  /** Valor principal à direita (string ou nó customizado, ex.: StatusPill). */
  value?: string;
  unit?: string;
  trailing?: ReactNode;
  /** Remove a linha divisória inferior (último item da lista). */
  last?: boolean;
}

/** Linha de métrica reutilizável: ícone + rótulo + valor à direita. */
export function MetricRow({ icon, label, hint, value, unit, trailing, last }: MetricRowProps) {
  return (
    <View style={[styles.row, !last && styles.divider]}>
      <View style={styles.iconChip}>
        <AppText style={styles.icon}>{icon}</AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong">{label}</AppText>
        {hint ? <AppText variant="caption">{hint}</AppText> : null}
      </View>
      {trailing ?? (
        <AppText variant="bodyStrong">
          {value}
          {unit ? (
            <AppText variant="caption" color={colors.textMuted}>
              {' '}
              {unit}
            </AppText>
          ) : null}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md - 2,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  iconChip: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 19 },
  text: { flex: 1, gap: 1 },
});
