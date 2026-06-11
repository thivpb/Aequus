import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadow, spacing } from '@/theme';

import { AppText } from './AppText';
import { Tone, TONES } from './StatusPill';

interface QuickActionButtonProps {
  icon: string;
  label: string;
  /** Texto auxiliar curto abaixo do rótulo. */
  hint?: string;
  tone?: Tone;
  onPress?: () => void;
  /** Dica de acessibilidade descrevendo o destino/efeito. */
  accessibilityHint?: string;
}

/** Atalho compacto (ícone + rótulo) para ações principais. */
export function QuickActionButton({ icon, label, hint, tone = 'primary', onPress, accessibilityHint }: QuickActionButtonProps) {
  const t = TONES[tone];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={hint ? `${label}. ${hint}` : label}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
    >
      <View style={[styles.iconChip, { backgroundColor: t.bg, borderColor: t.border }]}>
        <AppText style={styles.icon}>{icon}</AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {label}
        </AppText>
        {hint ? (
          <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
            {hint}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flex: 1,
    minWidth: 140,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow.subtle,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  iconChip: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  icon: { fontSize: 19 },
  text: { flex: 1, gap: 1 },
});
