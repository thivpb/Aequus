import { StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radius } from '@/theme';

interface ProgressBarProps {
  /** Progresso de 0 a 100. */
  value: number;
  color?: string;
  trackColor?: string;
  height?: number;
  style?: ViewStyle;
}

/** Barra de progresso horizontal reutilizável. */
export function ProgressBar({
  value,
  color = colors.primary,
  trackColor = colors.surfaceSunken,
  height = 10,
  style,
}: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), 100);
  return (
    <View style={[styles.track, { height, backgroundColor: trackColor }, style]}>
      <View style={[styles.fill, { width: `${clamped}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: radius.pill,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
