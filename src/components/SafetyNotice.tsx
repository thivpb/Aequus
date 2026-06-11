import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

interface SafetyNoticeProps {
  text: string;
  icon?: string;
}

/**
 * Aviso de segurança calmo e discreto (tom informativo, não alarmista).
 * Reforça que o Aequus apenas acompanha — sem sugerir dose. Para o aviso legal
 * completo use o DisclaimerBanner.
 */
export function SafetyNotice({ text, icon = '🛡️' }: SafetyNoticeProps) {
  return (
    <View style={styles.row}>
      <AppText style={styles.icon}>{icon}</AppText>
      <AppText variant="caption" color={colors.textSecondary} style={styles.text}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm + 1,
    paddingHorizontal: spacing.md,
  },
  icon: { fontSize: 14 },
  text: { flex: 1 },
});
