import { StyleSheet, View } from 'react-native';

import {
  AppText,
  Card,
  DisclaimerBanner,
  HealthMetricCard,
  ProgressBar,
  ScreenContainer,
  ScreenHero,
  SectionHeader,
  StatusBadge,
  StatusPill,
} from '@/components';
import { getHealthAverages, getHealthHistory, getWeather } from '@/features/health';
import { useApp } from '@/state/AppContext';
import { colors, radius, spacing } from '@/theme';
import { WeatherData } from '@/types';

const WEATHER_META: Record<WeatherData['condition'], { icon: string; label: string }> = {
  sunny: { icon: '☀️', label: 'Ensolarado' },
  cloudy: { icon: '⛅', label: 'Nublado' },
  rainy: { icon: '🌧️', label: 'Chuvoso' },
  stormy: { icon: '⛈️', label: 'Tempestade' },
  snowy: { icon: '❄️', label: 'Neve' },
};

type Trend = 'up' | 'down' | 'steady';

function trendOf(latest?: number, prev?: number): { trend: Trend; hint: string } {
  if (latest == null || prev == null) return { trend: 'steady', hint: '' };
  const diff = latest - prev;
  if (Math.abs(diff) < prev * 0.03) return { trend: 'steady', hint: 'estável' };
  return diff > 0 ? { trend: 'up', hint: 'subindo' } : { trend: 'down', hint: 'caindo' };
}

/** Resumo de saúde e rotina: sinais ao vivo, tendências, clima e histórico. */
export function HealthSummaryScreen() {
  const { state } = useApp();
  const history = getHealthHistory();
  const averages = getHealthAverages();
  const weather = getWeather();
  const condition = WEATHER_META[weather.condition];
  const v = state.vitals;

  const [latest, prev] = history;
  const sleepTrend = trendOf(latest?.sleepHours, prev?.sleepHours);
  const stepsTrend = trendOf(latest?.steps, prev?.steps);
  const hrTrend = trendOf(latest?.restingHeartRateBpm, prev?.restingHeartRateBpm);

  const maxSteps = Math.max(...history.map((d) => d.steps ?? 0), 1);

  return (
    <ScreenContainer
      heroColors={colors.gradients.health}
      hero={
        <ScreenHero
          eyebrow="SAÚDE E ROTINA"
          title="Seu panorama"
          subtitle="Sinais gerais dão contexto aos seus padrões — não são diagnóstico."
        />
      }
    >
      {/* Status textual geral (não depende só de cor) */}
      <StatusBadge
        live
        tone="success"
        icon="🟢"
        label="Sinais dentro da sua rotina habitual"
        description="Comparado às suas próprias médias da semana. Isto não é uma avaliação médica."
      />

      {/* Agora — sinais ao vivo */}
      <SectionHeader title="Agora" icon="📡" iconTone="info" subtitle={v.lastSyncMinutes === 0 ? 'Sincronizado agora' : `Sincronizado há ${v.lastSyncMinutes} min`} />
      <View style={styles.row}>
        <HealthMetricCard icon="❤️" label="FC repouso" value={String(v.heartRate)} unit="bpm" tone="danger" />
        <HealthMetricCard icon="🫁" label="SpO₂" value={String(v.spo2)} unit="%" tone="info" />
        <HealthMetricCard icon="👟" label="Passos" value={v.steps.toLocaleString('pt-BR')} tone="success" />
      </View>

      {/* Médias da semana com tendência */}
      <SectionHeader title="Médias da semana" icon="📊" iconTone="success" subtitle="Comparado ao dia anterior" />
      <View style={styles.row}>
        <HealthMetricCard icon="😴" label="Sono" value={String(averages.sleep)} unit="h" tone="primary" trend={sleepTrend.trend} trendHint={sleepTrend.hint} />
        <HealthMetricCard icon="👟" label="Passos" value={averages.steps.toLocaleString('pt-BR')} tone="success" trend={stepsTrend.trend} trendHint={stepsTrend.hint} />
        <HealthMetricCard icon="❤️" label="FC repouso" value={String(averages.heartRate)} unit="bpm" tone="danger" trend={hrTrend.trend} trendHint={hrTrend.hint} />
      </View>

      {/* Ambiente agora */}
      <SectionHeader title="Ambiente agora" icon="🌤️" iconTone="info" />
      <Card>
        <View style={styles.weatherTop}>
          <View style={styles.weatherMain}>
            <AppText style={styles.weatherIcon}>{condition.icon}</AppText>
            <View>
              <AppText variant="metric" color={colors.textPrimary} style={styles.temp}>
                {weather.temperatureC}°
              </AppText>
              <AppText variant="caption">{condition.label}</AppText>
            </View>
          </View>
          {weather.locationLabel ? <StatusPill tone="info" icon="📍" label={weather.locationLabel} /> : null}
        </View>
        <View style={styles.weatherStats}>
          <View style={styles.weatherStat}>
            <AppText variant="label">Umidade</AppText>
            <AppText variant="bodyStrong">{weather.humidityPercent}%</AppText>
          </View>
          <View style={styles.weatherDivider} />
          <View style={styles.weatherStat}>
            <AppText variant="label">Sensação</AppText>
            <AppText variant="bodyStrong">{condition.label}</AppText>
          </View>
        </View>
      </Card>

      {/* Histórico diário */}
      <SectionHeader title="Histórico diário" icon="📅" iconTone="primary" subtitle="Passos relativos à melhor marca da semana" />
      <Card>
        {history.map((day, i) => {
          const ratio = ((day.steps ?? 0) / maxSteps) * 100;
          const label = new Date(`${day.date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric' });
          return (
            <View key={day.date} style={[styles.dayRow, i < history.length - 1 && styles.dayDivider]}>
              <AppText variant="label" style={styles.dayDate}>
                {label}
              </AppText>
              <View style={styles.dayBar}>
                <ProgressBar value={ratio} height={8} color={colors.success} />
              </View>
              <View style={styles.dayMetrics}>
                <AppText variant="caption" color={colors.textSecondary}>
                  👟 {(day.steps ?? 0).toLocaleString('pt-BR')}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  😴 {day.sleepHours ?? '—'}h · ❤️ {day.restingHeartRateBpm ?? '—'}
                </AppText>
              </View>
            </View>
          );
        })}
      </Card>

      <DisclaimerBanner />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  weatherTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weatherMain: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  weatherIcon: { fontSize: 46 },
  temp: { fontSize: 38, lineHeight: 42 },
  weatherStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  weatherStat: { flex: 1, gap: 2, alignItems: 'center' },
  weatherDivider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch', backgroundColor: colors.borderStrong },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm + 2 },
  dayDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  dayDate: { width: 52, textTransform: 'capitalize' },
  dayBar: { flex: 1 },
  dayMetrics: { width: 118, alignItems: 'flex-end', gap: 1 },
});
