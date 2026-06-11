import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Tone, TONES } from './StatusPill';

interface StatusBadgeProps {
  label: string;
  /** Texto auxiliar opcional abaixo do rótulo. */
  description?: string;
  tone?: Tone;
  /** Ícone/emoji exibido no chip. Sempre acompanha o texto (não só cor). */
  icon?: string;
  /** Ponto pulsante para indicar "ao vivo". */
  live?: boolean;
}

/**
 * Indicador de status claro: chip de ícone + texto + (opcional) descrição.
 * Nunca comunica estado apenas por cor — sempre há ícone e rótulo textual.
 */
export function StatusBadge({ label, description, tone = 'neutral', icon, live }: StatusBadgeProps) {
  const t = TONES[tone];
  return (
    <View
      style={[styles.wrap, { backgroundColor: t.bg, borderColor: t.border }]}
      accessibilityRole="text"
      accessibilityLabel={`Status: ${label}${description ? `. ${description}` : ''}`}
    >
      <View style={[styles.iconChip, { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: t.border }]}>
        {icon ? (
          <AppText style={styles.icon}>{icon}</AppText>
        ) : (
          <View style={[styles.dot, { backgroundColor: t.fg }]} />
        )}
        {live ? <View style={[styles.live, { backgroundColor: t.fg }]} /> : null}
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong" color={t.fg}>
          {label}
        </AppText>
        {description ? (
          <AppText variant="caption" color={colors.textSecondary} style={styles.desc}>
            {description}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  iconChip: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 18 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  live: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.surface,
  },
  text: { flex: 1, gap: 1 },
  desc: { lineHeight: 17 },
});
