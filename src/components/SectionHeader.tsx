import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Tone, TONES } from './StatusPill';

interface SectionHeaderProps {
  title: string;
  /** Subtítulo curto opcional abaixo do título. */
  subtitle?: string;
  /** Ícone opcional num chip à esquerda do título. */
  icon?: string;
  /** Tom do chip do ícone. */
  iconTone?: Tone;
  /** Texto da ação à direita (ex.: "Ver tudo"). */
  actionLabel?: string;
  onActionPress?: () => void;
}

/** Cabeçalho de seção com ícone opcional, título, subtítulo e ação à direita. */
export function SectionHeader({
  title,
  subtitle,
  icon,
  iconTone = 'primary',
  actionLabel,
  onActionPress,
}: SectionHeaderProps) {
  const t = TONES[iconTone];
  return (
    <View style={styles.row}>
      {icon ? (
        <View style={[styles.iconChip, { backgroundColor: t.bg, borderColor: t.border }]}>
          <AppText style={styles.icon}>{icon}</AppText>
        </View>
      ) : null}
      <View style={styles.text}>
        <AppText variant="subtitle">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {actionLabel ? (
        <Pressable onPress={onActionPress} hitSlop={8} accessibilityRole="button" style={styles.action}>
          <AppText variant="label" color={colors.primary}>
            {actionLabel}
          </AppText>
          <AppText variant="label" color={colors.primary}>
            ›
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  iconChip: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  icon: { fontSize: 16 },
  text: { flex: 1, gap: 2 },
  subtitle: { marginTop: 1 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
