import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { colors } from '@/theme';

interface ProgressRingProps {
  /** Progresso de 0 a 100. */
  value: number;
  size?: number;
  thickness?: number;
  /** Cor sólida (ignorada se `gradient` for passado). */
  color?: string;
  trackColor?: string;
  /** Duas cores para preencher o arco com gradiente. */
  gradient?: readonly [string, string];
  /** Conteúdo central (número, ícone). */
  children?: ReactNode;
}

/** Anel de progresso circular (SVG) com trilha e arco preenchido. */
export function ProgressRing({
  value,
  size = 92,
  thickness = 9,
  color = colors.primary,
  trackColor = colors.surfaceSunken,
  gradient,
  children,
}: ProgressRingProps) {
  const clamped = Math.min(Math.max(value, 0), 100);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);
  const center = size / 2;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={gradient ? gradient[0] : color} />
            <Stop offset="1" stopColor={gradient ? gradient[1] : color} />
          </LinearGradient>
        </Defs>
        <Circle cx={center} cy={center} r={r} stroke={trackColor} strokeWidth={thickness} fill="none" />
        <Circle
          cx={center}
          cy={center}
          r={r}
          stroke="url(#ring)"
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          fill="none"
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      {children ? <View style={[styles.center, { width: size, height: size }]}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});
