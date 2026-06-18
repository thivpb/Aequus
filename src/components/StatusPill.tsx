import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

interface ToneStyle {
  bg: string;
  fg: string;
  border: string;
}

/** Mapeia cada tom para fundo suave, cor de texto e borda do tema. */
export const TONES: Record<Tone, ToneStyle> = {
  neutral: { bg: colors.neutralSoft, fg: colors.textSecondary, border: colors.neutralBorder },
  primary: { bg: colors.primarySoft, fg: colors.primaryBright, border: colors.primaryBorder },
  success: { bg: colors.successSoft, fg: colors.success, border: colors.successBorder },
  warning: { bg: colors.warningSoft, fg: colors.warning, border: colors.warningBorder },
  danger: { bg: colors.dangerSoft, fg: colors.danger, border: colors.dangerBorder },
  info: { bg: colors.infoSoft, fg: colors.info, border: colors.infoBorder },
  accent: { bg: colors.accentSoft, fg: colors.accentDark, border: colors.accentBorder },
};

interface StatusPillProps {
  label: string;
  tone?: Tone;
  /** Mostra um ponto colorido antes do texto. */
  dot?: boolean;
  /** Emoji/ícone opcional antes do texto. */
  icon?: string;
  style?: StyleProp<ViewStyle>;
}

/** Pílula de status reutilizável (badge) com tons semânticos. */
export function StatusPill({ label, tone = 'neutral', dot, icon, style }: StatusPillProps) {
  const t = TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      {dot ? <View style={[styles.dot, { backgroundColor: t.fg }]} /> : null}
      {icon ? <AppText style={styles.icon}>{icon}</AppText> : null}
      <AppText variant="label" color={t.fg} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  dot: { width: 7, height: 7, borderRadius: radius.pill },
  icon: { fontSize: 12 },
  label: { letterSpacing: 0.2 },
});
