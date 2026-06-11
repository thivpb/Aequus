import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  AppText,
  Card,
  DisclaimerBanner,
  FoodSummaryCard,
  HealthMetricCard,
  InsightCard,
  NotificationsSheet,
  PetCard,
  QuickActionButton,
  ScreenContainer,
  ScreenHero,
  SectionHeader,
  SkeletonCard,
  StatusBadge,
} from '@/components';
import { getWeather } from '@/features/health';
import { getLatestEntry, INSULIN_TYPE_LABEL } from '@/features/insulin';
import { getPet } from '@/features/pet';
import { useApp } from '@/state/AppContext';
import { liveEntries } from '@/state/selectors';
import { colors, radius, spacing } from '@/theme';
import { RootTabParamList } from '@/navigation/types';
import { formatLongDate, formatTime, greetingForHour, relativeFromNow, toISODate } from '@/utils';

type Nav = BottomTabNavigationProp<RootTabParamList>;

/** Rótulo honesto para o dia resumido no hero (Hoje/Ontem/data). */
function summaryDayLabel(dayLabel: string | null): string {
  if (!dayLabel) return 'Sem registros';
  const today = toISODate(new Date().toISOString());
  const yesterday = toISODate(new Date(Date.now() - 86_400_000).toISOString());
  if (dayLabel === today) return 'Hoje';
  if (dayLabel === yesterday) return 'Ontem';
  const d = new Date(`${dayLabel}T12:00:00`);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Tela inicial: visão geral viva do dia. PRIMEIRA tela do app (sem landing). */
export function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const { state, profile, meals, carbTargetG, todaySummary, dayStatusMeta, unreadCount, careStreak } = useApp();
  const [sheet, setSheet] = useState(false);

  const pet = getPet();
  const weather = getWeather();
  const lastEntry = getLatestEntry(liveEntries(state.insulinEntries));
  const v = state.vitals;
  const firstName = profile.name.split(' ')[0];

  return (
    <>
      <ScreenContainer
        hero={
          <ScreenHero
            eyebrow={`${greetingForHour()}, ${firstName} 👋`}
            title="Seu dia no Aequus"
            subtitle={formatLongDate()}
            trailing={
              <View style={styles.heroActions}>
                <Pressable
                  onPress={() => setSheet(true)}
                  accessibilityRole="button"
                  accessibilityLabel={`Lembretes e alertas. ${unreadCount} não lidos`}
                  accessibilityHint="Abre a lista de lembretes"
                  style={styles.bell}
                >
                  <AppText style={styles.bellIcon}>🔔</AppText>
                  {unreadCount > 0 ? (
                    <View style={styles.badge}>
                      <AppText style={styles.badgeText}>{unreadCount}</AppText>
                    </View>
                  ) : null}
                </Pressable>
                <View style={styles.avatar}>
                  <AppText style={styles.avatarEmoji}>{profile.avatarEmoji}</AppText>
                </View>
              </View>
            }
          >
            <View style={styles.glass}>
              <View style={styles.glassTop}>
                <AppText variant="label" color={colors.textOnDarkMuted}>
                  INSULINA REGISTRADA
                </AppText>
                <View style={styles.glassBadge}>
                  <AppText variant="label" color={colors.textOnDark}>
                    {summaryDayLabel(todaySummary.dayLabel)}
                  </AppText>
                </View>
              </View>

              <AppText variant="metric" color={colors.textOnDark} style={styles.glassValue}>
                {todaySummary.count > 0 ? todaySummary.total : '—'}
                {todaySummary.count > 0 ? (
                  <AppText variant="subtitle" color={colors.textOnDarkMuted}>
                    {' '}
                    {profile.insulinUnitLabel}
                  </AppText>
                ) : null}
              </AppText>

              <View style={styles.glassStats}>
                <GlassStat label="Aplicações" value={String(todaySummary.count)} />
                <GlassStat label="Média/aplic." value={`${todaySummary.average} ${profile.insulinUnitLabel}`} />
                <GlassStat label="Última" value={lastEntry ? formatTime(lastEntry.takenAt) : '—'} />
              </View>
            </View>
          </ScreenHero>
        }
      >
        {/* Status geral do dia (vivo, com ícone + texto, não só cor) */}
        <StatusBadge
          live
          tone={dayStatusMeta.tone}
          icon={dayStatusMeta.icon}
          label={dayStatusMeta.label}
          description={dayStatusMeta.sub}
        />

        {!state.booted ? (
          <SkeletonCard />
        ) : (
          <>
            {/* Ações rápidas */}
            <View style={styles.actions}>
              <QuickActionButton
                icon="💉"
                label="Registrar insulina"
                hint="Nova aplicação"
                tone="primary"
                onPress={() => navigation.navigate('Insulina')}
                accessibilityHint="Abre a tela de registro de insulina"
              />
              <QuickActionButton
                icon="🍽️"
                label="Anotar refeição"
                hint="O que você comeu"
                tone="accent"
                onPress={() => navigation.navigate('Alimentacao')}
                accessibilityHint="Abre a tela de alimentação"
              />
            </View>

            {/* Última aplicação */}
            {lastEntry ? (
              <Card variant="outlined" accentColor={colors.primary} style={styles.lastCard}>
                <View style={styles.lastRow}>
                  <View style={styles.lastIcon}>
                    <AppText style={styles.lastIconText}>💉</AppText>
                  </View>
                  <View style={styles.lastText}>
                    <AppText variant="bodyStrong">Última aplicação</AppText>
                    <AppText variant="caption">
                      {lastEntry.units} {profile.insulinUnitLabel} · {INSULIN_TYPE_LABEL[lastEntry.type]} ·{' '}
                      {relativeFromNow(lastEntry.takenAt)}
                    </AppText>
                  </View>
                </View>
              </Card>
            ) : null}

            {/* Pet */}
            <View>
              <SectionHeader
                title="Seu companheiro"
                icon="🦊"
                iconTone="accent"
                actionLabel="Ver pet"
                onActionPress={() => navigation.navigate('Pet')}
              />
              <View style={styles.sectionBody}>
                <PetCard pet={pet} />
              </View>
            </View>

            {/* Saúde e rotina (sinais ao vivo) */}
            <View>
              <SectionHeader
                title="Saúde e rotina"
                icon="❤️"
                iconTone="danger"
                subtitle={`Sinais de hoje, ao vivo${weather.locationLabel ? ` · clima em ${weather.locationLabel}` : ''}`}
                actionLabel="Detalhes"
                onActionPress={() => navigation.navigate('Saude')}
              />
              <View style={[styles.sectionBody, styles.metricsRow]}>
                <HealthMetricCard icon="😴" label="Sono" value={String(v.sleepHours)} unit="h" tone="primary" />
                <HealthMetricCard icon="👟" label="Passos" value={v.steps.toLocaleString('pt-BR')} tone="success" />
                <HealthMetricCard icon="❤️" label="FC repouso" value={String(v.heartRate)} unit="bpm" tone="danger" />
              </View>
              <View style={[styles.metricsRow, styles.weatherRow]}>
                <HealthMetricCard icon="🫁" label="SpO₂" value={String(v.spo2)} unit="%" tone="info" />
                <HealthMetricCard icon="🌡️" label="Temperatura" value={String(weather.temperatureC)} unit="°C" tone="warning" />
                <HealthMetricCard icon="💧" label="Umidade" value={String(weather.humidityPercent)} unit="%" tone="info" />
              </View>
            </View>

            {/* Alimentação */}
            <FoodSummaryCard
              meals={meals}
              carbTargetG={carbTargetG}
              actionLabel="Ver tudo"
              onActionPress={() => navigation.navigate('Alimentacao')}
            />

            {careStreak >= 2 ? (
              <InsightCard
                icon="✨"
                tone="primary"
                title={`${careStreak} dias seguidos de registros`}
                message="Continuar anotando ajuda você a enxergar seus próprios padrões ao longo do tempo — no seu ritmo."
              />
            ) : null}

            <DisclaimerBanner compact />
          </>
        )}
      </ScreenContainer>

      <NotificationsSheet visible={sheet} onClose={() => setSheet(false)} />
    </>
  );
}

function GlassStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.glassStat}>
      <AppText variant="bodyStrong" color={colors.textOnDark}>
        {value}
      </AppText>
      <AppText variant="label" color={colors.textOnDarkFaint}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bell: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellIcon: { fontSize: 20 },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.background,
  },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  avatarEmoji: { fontSize: 24 },

  glass: {
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    padding: spacing.lg,
    gap: spacing.xs,
  },
  glassTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  glassBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  glassValue: { marginTop: spacing.xs },
  glassStats: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, gap: spacing.md },
  glassStat: { flex: 1, gap: 2 },

  actions: { flexDirection: 'row', gap: spacing.sm },

  lastCard: { paddingVertical: spacing.md },
  lastRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  lastIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lastIconText: { fontSize: 19 },
  lastText: { flex: 1, gap: 1 },

  sectionBody: { marginTop: spacing.md },
  metricsRow: { flexDirection: 'row', gap: spacing.sm },
  weatherRow: { marginTop: spacing.sm },
});
