import { StyleSheet, View } from 'react-native';

import {
  AppText,
  Card,
  DisclaimerBanner,
  InsightCard,
  MetricRow,
  PetCard,
  ScreenContainer,
  ScreenHero,
  SectionHeader,
  StatTile,
  StatusBadge,
  StatusPill,
} from '@/components';
import { getPet } from '@/features/pet';
import { useApp } from '@/state/AppContext';
import { colors, radius, spacing } from '@/theme';

/**
 * Tela do pet virtual. O pet representa a CONSTÂNCIA dos registros (rotina),
 * nunca a saúde clínica. Mensagens são sempre educativas e seguras.
 */
export function PetScreen() {
  const pet = getPet();
  const { careStreak, todaySummary } = useApp();

  // Hábitos refletem os registros (não saúde). O de insulina é dinâmico.
  const habits = [
    {
      icon: '💉',
      label: 'Registrar insulina',
      hint: todaySummary.count > 0 ? `${todaySummary.count} hoje` : 'Ainda não hoje',
      done: todaySummary.count > 0,
    },
    { icon: '🍽️', label: 'Anotar uma refeição', hint: 'Café da manhã registrado', done: true },
    { icon: '😴', label: 'Registrar o sono', hint: 'Ainda não anotado hoje', done: false },
  ];
  const doneCount = habits.filter((h) => h.done).length;

  return (
    <ScreenContainer
      heroColors={colors.gradients.pet}
      hero={
        <ScreenHero
          eyebrow="SEU COMPANHEIRO"
          title={pet.name}
          subtitle={`O ${pet.name} cresce com a constância dos seus registros — nunca com sua saúde clínica.`}
          trailing={
            <View style={styles.petBadge}>
              <AppText style={styles.petEmoji}>🦊</AppText>
            </View>
          }
        />
      }
    >
      <PetCard pet={pet} />

      <StatusBadge
        tone={doneCount === habits.length ? 'success' : 'warning'}
        icon={doneCount === habits.length ? '🎉' : '⏳'}
        label={`${doneCount} de ${habits.length} hábitos de hoje`}
        description={doneCount === habits.length ? 'Dia completo! O Lumo está radiante.' : 'Faltam alguns registros para completar o dia.'}
      />

      {/* Constância */}
      <SectionHeader title="Sua constância" icon="🔥" iconTone="warning" subtitle="Reflete seus registros, não sua saúde" />
      <View style={styles.statsRow}>
        <StatTile icon="🔥" label="Sequência" value={String(careStreak)} unit="dias" valueColor={colors.accent} />
        <StatTile icon="🗓️" label="Esta semana" value="12" unit="reg." />
        <StatTile icon="✅" label="Dias ativos" value="6/7" valueColor={colors.success} />
      </View>

      {/* Hábitos de hoje */}
      <Card>
        <SectionHeader title="Hábitos de hoje" icon="🎯" iconTone="primary" />
        <StatusPill
          tone={doneCount === habits.length ? 'success' : 'primary'}
          icon="✨"
          label={`${doneCount} de ${habits.length} concluídos`}
        />
        <View style={styles.habits}>
          {habits.map((h, i) => (
            <MetricRow
              key={h.label}
              icon={h.icon}
              label={h.label}
              hint={h.hint}
              last={i === habits.length - 1}
              trailing={<StatusPill tone={h.done ? 'success' : 'neutral'} label={h.done ? 'Feito' : 'Pendente'} dot />}
            />
          ))}
        </View>
      </Card>

      {/* Como funciona */}
      <InsightCard
        icon="💜"
        tone="accent"
        title={`Como o ${pet.name} funciona`}
        message={`Ele fica mais animado conforme você mantém seus registros em dia, celebra sua constância e manda lembretes gentis — nunca substitui sua equipe de saúde e jamais indica doses.`}
      />

      <DisclaimerBanner compact />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  petBadge: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  petEmoji: { fontSize: 28 },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  habits: { marginTop: spacing.xs },
});
