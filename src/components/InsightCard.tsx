import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Tone, TONES } from './StatusPill';

interface InsightCardProps {
  icon: string;
  title: string;
  message: string;
  /** Define o tingimento e a cor do ícone. */
  tone?: Tone;
}

/**
 * Cartão de "insight" tingido: um destaque calmo com ícone, título e texto.
 * Usado para microcopy de produto (padrões, dicas de rotina) — nunca para
 * recomendação médica.
 */
export function InsightCard({ icon, title, message, tone = 'primary' }: InsightCardProps) {
  const t = TONES[tone];
  return (
    <View style={[styles.card, { backgroundColor: t.bg, borderColor: t.border }]}>
      <View style={[styles.iconChip, { backgroundColor: colors.surface }]}>
        <AppText style={styles.icon}>{icon}</AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong" color={t.fg}>
          {title}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {message}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  iconChip: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 18 },
  text: { flex: 1, gap: 2 },
});
