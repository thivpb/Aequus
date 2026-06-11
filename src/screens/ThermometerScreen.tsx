import { StyleSheet, View } from 'react-native';

import {
  AppText,
  Card,
  DisclaimerBanner,
  InsightCard,
  InsulinThermometer,
  ScreenContainer,
  ScreenHero,
  SectionHeader,
  StatusPill,
} from '@/components';
import { getInsulinSummary, INSULIN_TYPE_LABEL } from '@/features/insulin';
import { useApp } from '@/state/AppContext';
import { liveEntries } from '@/state/selectors';
import { colors, radius, spacing } from '@/theme';
import { classifyInsulinLevel, colorForLevel, describeLevel, formatDateTime } from '@/utils';

const SCALE_MAX = 40;

/**
 * Tela do termômetro de insulina.
 * Mostra o total do período e cada aplicação na escala visual azul→vermelho.
 */
export function ThermometerScreen() {
  const { state, profile } = useApp();
  const entries = liveEntries(state.insulinEntries);
  const summary = getInsulinSummary(entries);

  return (
    <ScreenContainer
      heroColors={colors.gradients.night}
      hero={
        <ScreenHero
          eyebrow="ESCALA VISUAL"
          title="Termômetro de insulina"
          subtitle="Uma forma calma de enxergar seus próprios registros: azul para pouca quantidade, vermelho para muita."
        />
      }
    >
      <Card>
        <View style={styles.heroHead}>
          <AppText variant="overline">Total registrado no período</AppText>
          <StatusPill tone="primary" label={`${summary.count} aplicações`} />
        </View>
        <InsulinThermometer units={summary.total} unitLabel={profile.insulinUnitLabel} scaleMax={SCALE_MAX} />
      </Card>

      {/* Como ler — explicação calma e educativa */}
      <InsightCard
        icon="🧭"
        tone="info"
        title="Como ler esta escala"
        message="A cor é uma referência relativa aos seus próprios registros, não um sinal de alerta. Ela ajuda a perceber padrões — qualquer decisão sobre dose continua sendo da sua equipe de saúde."
      />

      {/* Por aplicação */}
      <SectionHeader title="Por aplicação" icon="💉" subtitle="Do registro mais recente ao mais antigo" />
      <Card noPadding style={styles.list}>
        {entries.map((entry, i) => {
          const level = classifyInsulinLevel(entry.units);
          const color = colorForLevel(level);
          return (
            <View key={entry.id} style={[styles.row, i < entries.length - 1 && styles.rowDivider]}>
              <View style={[styles.swatch, { backgroundColor: color }]} />
              <View style={styles.rowText}>
                <AppText variant="bodyStrong">
                  {entry.units} {profile.insulinUnitLabel} · {INSULIN_TYPE_LABEL[entry.type]}
                </AppText>
                <AppText variant="caption">{describeLevel(level)}</AppText>
              </View>
              <AppText variant="caption" color={colors.textMuted}>
                {formatDateTime(entry.takenAt)}
              </AppText>
            </View>
          );
        })}
      </Card>

      <DisclaimerBanner />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  list: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  swatch: { width: 6, height: 38, borderRadius: radius.pill },
  rowText: { flex: 1, gap: 1 },
});
