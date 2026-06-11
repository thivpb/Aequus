import { StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

interface SkeletonProps {
  height?: number;
  width?: number | `${number}%`;
  radiusSize?: number;
  style?: ViewStyle;
}

/** Bloco de carregamento (placeholder) com aparência neutra. */
export function Skeleton({ height = 16, width = '100%', radiusSize = radius.sm, style }: SkeletonProps) {
  return <View style={[styles.block, { height, width, borderRadius: radiusSize }, style]} />;
}

/** Cartão de carregamento pronto (usado enquanto o app "inicializa"). */
export function SkeletonCard() {
  return (
    <View style={styles.card} accessibilityLabel="Carregando" accessibilityRole="progressbar">
      <Skeleton height={14} width="46%" />
      <Skeleton height={34} width="64%" style={{ marginTop: spacing.sm }} />
      <View style={styles.row}>
        <Skeleton height={48} radiusSize={radius.md} />
        <Skeleton height={48} radiusSize={radius.md} />
        <Skeleton height={48} radiusSize={radius.md} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.surfaceAlt, opacity: 0.7 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
});
