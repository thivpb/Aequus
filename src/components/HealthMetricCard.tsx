import { StyleSheet, View } from 'react-native';

import { colors, radius, shadow, spacing } from '@/theme';

import { AppText } from './AppText';
import { Tone, TONES } from './StatusPill';

type Trend = 'up' | 'down' | 'steady';

interface HealthMetricCardProps {
  icon: string;
  label: string;
  value: string;
  unit?: string;
  /** Tom do chip do ícone (varia a cor entre cards). */
  tone?: Tone;
  /** Tendência opcional exibida como seta discreta. */
  trend?: Trend;
  /** Texto curto de contexto (ex.: "vs. ontem"). */
  trendHint?: string;
}

const TREND_ICON: Record<Trend, string> = { up: '↑', down: '↓', steady: '→' };
const TREND_COLOR: Record<Trend, string> = {
  up: colors.success,
  down: colors.info,
  steady: colors.textMuted,
};

/** Card compacto para um sinal de saúde/rotina (sono, passos, FC, etc.). */
export function HealthMetricCard({ icon, label, value, unit, tone = 'primary', trend, trendHint }: HealthMetricCardProps) {
  const t = TONES[tone];
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={[styles.iconChip, { backgroundColor: t.bg, borderColor: t.border }]}>
          <AppText style={styles.icon}>{icon}</AppText>
        </View>
        {trend ? (
          <AppText variant="label" color={TREND_COLOR[trend]} style={styles.trend}>
            {TREND_ICON[trend]} {trendHint}
          </AppText>
        ) : null}
      </View>
      <AppText variant="metricSm" style={styles.value}>
        {value}
        {unit ? (
          <AppText variant="caption" color={colors.textMuted}>
            {' '}
            {unit}
          </AppText>
        ) : null}
      </AppText>
      <AppText variant="label" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 96,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
    ...shadow.subtle,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 34 },
  iconChip: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  icon: { fontSize: 17 },
  trend: { fontSize: 11 },
  value: { fontSize: 20, lineHeight: 24, marginTop: spacing.xs },
});
