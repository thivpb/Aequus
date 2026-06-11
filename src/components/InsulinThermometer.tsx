import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, radius, spacing } from '@/theme';
import { classifyInsulinLevel, colorForLevel, describeLevel, fillRatio, DEFAULT_SCALE_MAX } from '@/utils';

import { AppText } from './AppText';
import { StatusPill } from './StatusPill';

interface InsulinThermometerProps {
  /** Valor a representar (ex.: total do dia ou de uma aplicação). */
  units: number;
  unitLabel?: string;
  scaleMax?: number;
}

const TRACK_HEIGHT = 196;
const TRACK_WIDTH = 44;

// Gradiente da escala, do topo (muita) para a base (pouca).
const SCALE_TOP_DOWN = [...colors.gradients.insulin].reverse();

/**
 * Termômetro VISUAL de insulina.
 * Azul = pouca quantidade, vermelho = muita. É apenas uma representação
 * relativa dos registros do usuário — não é orientação de dosagem.
 */
export function InsulinThermometer({ units, unitLabel = 'UI', scaleMax = DEFAULT_SCALE_MAX }: InsulinThermometerProps) {
  const level = classifyInsulinLevel(units, scaleMax);
  const color = colorForLevel(level);
  const ratio = fillRatio(units, scaleMax);
  const fillHeight = Math.max(ratio * TRACK_HEIGHT, ratio > 0 ? 14 : 0);

  return (
    <View style={styles.container}>
      <View style={styles.trackArea}>
        <View style={styles.track}>
          {/* Referência da escala (faint) */}
          <LinearGradient colors={SCALE_TOP_DOWN} style={styles.faint} />

          {/* Preenchimento atual (recortado a partir da base) */}
          <View style={[styles.fill, { height: fillHeight }]}>
            <LinearGradient colors={SCALE_TOP_DOWN} style={styles.fillGradient} />
          </View>

          {/* Marcador no nível atual */}
          {ratio > 0 ? <View style={[styles.marker, { bottom: fillHeight - 2 }]} /> : null}
        </View>

        {/* Régua de escala */}
        <View style={styles.scale}>
          <AppText variant="label">{scaleMax}</AppText>
          <AppText variant="label">{Math.round(scaleMax / 2)}</AppText>
          <AppText variant="label">0</AppText>
        </View>
      </View>

      <View style={styles.readout}>
        <AppText variant="metric" color={color} style={styles.value}>
          {units}
          <AppText variant="subtitle" color={colors.textMuted}>
            {' '}
            {unitLabel}
          </AppText>
        </AppText>
        <AppText variant="caption">de {scaleMax} {unitLabel} na escala visual</AppText>

        <StatusPill
          tone="neutral"
          dot
          label={describeLevel(level)}
          style={styles.levelPill}
        />

        <View style={styles.legend}>
          <Legend color={colors.insulin.low} label="Pouca" />
          <Legend color={colors.insulin.medium} label="Média" />
          <Legend color={colors.insulin.high} label="Muita" />
        </View>
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <AppText variant="label">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.xl },
  trackArea: { flexDirection: 'row', gap: spacing.sm, height: TRACK_HEIGHT },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  faint: { ...StyleSheet.absoluteFillObject, opacity: 0.14 },
  fill: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    borderRadius: radius.pill,
  },
  fillGradient: { position: 'absolute', left: 0, right: 0, bottom: 0, height: TRACK_HEIGHT },
  marker: {
    position: 'absolute',
    left: 4,
    right: 4,
    height: 3,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFF',
    opacity: 0.9,
  },
  scale: { height: TRACK_HEIGHT, justifyContent: 'space-between', paddingVertical: 2 },
  readout: { flex: 1, justifyContent: 'center', gap: spacing.xs },
  value: { fontSize: 40, lineHeight: 44 },
  levelPill: { marginTop: spacing.sm, backgroundColor: colors.surfaceAlt, borderColor: colors.border },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
