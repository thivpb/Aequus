import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

interface DisclaimerBannerProps {
  compact?: boolean;
}

/**
 * Aviso fixo de que o Aequus é uma ferramenta educativa/de acompanhamento e
 * NÃO substitui orientação médica. Deve aparecer em pontos-chave do app.
 */
export function DisclaimerBanner({ compact }: DisclaimerBannerProps) {
  return (
    <View style={[styles.banner, compact && styles.compact]}>
      <View style={styles.iconWrap}>
        <AppText style={styles.icon}>🛟</AppText>
      </View>
      <View style={styles.textWrap}>
        {!compact ? (
          <AppText variant="label" color={colors.warning} style={styles.heading}>
            Cuidado e segurança
          </AppText>
        ) : null}
        <AppText variant="caption" style={styles.text}>
          {compact
            ? 'Ferramenta educativa. Não substitui orientação médica.'
            : 'O Aequus apoia o acompanhamento e a educação. Ele não substitui avaliação, diagnóstico ou prescrição de profissionais de saúde — qualquer decisão sobre dose de insulina deve ser sempre tomada com sua equipe médica.'}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.warningBorder,
    padding: spacing.md,
    alignItems: 'center',
  },
  compact: { paddingVertical: spacing.sm + 2 },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.warningBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 17 },
  textWrap: { flex: 1, gap: 2 },
  heading: { color: colors.warning },
  text: { flex: 1, color: colors.textSecondary },
});
