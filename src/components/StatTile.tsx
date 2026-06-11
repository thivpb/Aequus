import { StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

interface StatTileProps {
  value: string;
  label: string;
  unit?: string;
  /** Ícone opcional no canto superior. */
  icon?: string;
  /** Cor de destaque opcional para o valor. */
  valueColor?: string;
  style?: ViewStyle;
}

/** Bloco compacto de estatística (valor grande + rótulo), estilo dashboard. */
export function StatTile({ value, label, unit, icon, valueColor, style }: StatTileProps) {
  return (
    <View style={[styles.tile, style]}>
      {icon ? <AppText style={styles.icon}>{icon}</AppText> : null}
      <AppText variant="metricSm" color={valueColor} style={styles.value}>
        {value}
        {unit ? (
          <AppText variant="caption" color={colors.textMuted}>
            {' '}
            {unit}
          </AppText>
        ) : null}
      </AppText>
      <AppText variant="label">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: 3,
  },
  icon: { fontSize: 15, marginBottom: 1 },
  value: { fontSize: 21, lineHeight: 25 },
});
