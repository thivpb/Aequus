import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

interface AccessibleToggleProps {
  label: string;
  description?: string;
  icon?: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
  /** Esconde a linha divisória inferior (último item). */
  last?: boolean;
}

/**
 * Interruptor acessível com rótulo, descrição e estado textual (Ativado/
 * Desativado) — não depende apenas de cor. Área de toque ampla (linha inteira).
 */
export function AccessibleToggle({
  label,
  description,
  icon,
  value,
  onValueChange,
  last,
}: AccessibleToggleProps) {
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      accessibilityHint={description}
      style={[styles.row, !last && styles.divider]}
    >
      {icon ? (
        <View style={styles.iconChip}>
          <AppText style={styles.icon}>{icon}</AppText>
        </View>
      ) : null}
      <View style={styles.text}>
        <AppText variant="bodyStrong">{label}</AppText>
        {description ? (
          <AppText variant="caption" style={styles.desc}>
            {description}
          </AppText>
        ) : null}
        <AppText variant="label" color={value ? colors.success : colors.textMuted} style={styles.state}>
          {value ? '● Ativado' : '○ Desativado'}
        </AppText>
      </View>
      <View style={[styles.track, value ? styles.trackOn : styles.trackOff]}>
        <View style={[styles.knob, value ? styles.knobOn : styles.knobOff]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 64,
  },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  iconChip: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 18 },
  text: { flex: 1, gap: 2 },
  desc: { lineHeight: 17 },
  state: { marginTop: 2 },
  track: {
    width: 54,
    height: 32,
    borderRadius: radius.pill,
    padding: 4,
    justifyContent: 'center',
  },
  trackOn: { backgroundColor: colors.primary },
  trackOff: { backgroundColor: colors.surfaceSunken, borderWidth: 1, borderColor: colors.borderStrong },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF' },
  knobOn: { alignSelf: 'flex-end' },
  knobOff: { alignSelf: 'flex-start', backgroundColor: colors.textMuted },
});
