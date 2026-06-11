import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';
import { MealEntry, MealType } from '@/types';
import { carbStatus, CarbLevel, selectTodayCarbs } from '@/state/selectors';
import { formatTime, toISODate } from '@/utils';

import { AppText } from './AppText';
import { Card } from './Card';
import { EmptyState } from './EmptyState';
import { SectionHeader } from './SectionHeader';
import { Tone, TONES } from './StatusPill';

interface FoodSummaryCardProps {
  meals: MealEntry[];
  /** Meta diária de carboidratos (g) configurável. */
  carbTargetG?: number;
  /** Quantas refeições mostrar (padrão 4). */
  limit?: number;
  /** Ação opcional no cabeçalho. */
  actionLabel?: string;
  onActionPress?: () => void;
}

const CARB_META: Record<CarbLevel, { tone: Tone; label: string }> = {
  under: { tone: 'info', label: 'abaixo da meta' },
  within: { tone: 'success', label: 'dentro da meta' },
  over: { tone: 'warning', label: 'acima da meta' },
};

const MEAL_LABEL: Record<MealType, string> = {
  breakfast: 'Café',
  lunch: 'Almoço',
  dinner: 'Jantar',
  snack: 'Lanche',
};

const MEAL_ICON: Record<MealType, string> = {
  breakfast: '🍳',
  lunch: '🍽️',
  dinner: '🌙',
  snack: '🍎',
};

/** "07:30" para hoje; "Ontem · 20:00" ou "06/06 · 20:00" para dias anteriores. */
function mealTimeLabel(eatenAt: string): string {
  const day = toISODate(eatenAt);
  const today = toISODate(new Date().toISOString());
  if (day === today) return formatTime(eatenAt);
  const yesterday = toISODate(new Date(Date.now() - 86_400_000).toISOString());
  if (day === yesterday) return `Ontem · ${formatTime(eatenAt)}`;
  const d = new Date(eatenAt);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} · ${formatTime(eatenAt)}`;
}

/** Resumo das refeições registradas, com total estimado de carboidratos. */
export function FoodSummaryCard({ meals, carbTargetG = 250, limit = 4, actionLabel, onActionPress }: FoodSummaryCardProps) {
  const today = selectTodayCarbs(meals);
  const status = CARB_META[carbStatus(today.total, carbTargetG).level];
  const t = TONES[status.tone];
  const visible = [...meals]
    .sort((a, b) => new Date(b.eatenAt).getTime() - new Date(a.eatenAt).getTime())
    .slice(0, limit);

  return (
    <Card>
      <SectionHeader
        title="Alimentação"
        icon="🍽️"
        iconTone="warning"
        actionLabel={actionLabel}
        onActionPress={onActionPress}
      />

      {meals.length === 0 ? (
        <EmptyState
          icon="🍽️"
          title="Nada registrado ainda"
          message="Anote suas refeições para enxergar a relação com sua rotina."
        />
      ) : (
        <>
          <View style={[styles.totalBar, { backgroundColor: t.bg, borderColor: t.border }]}>
            <View style={styles.totalText}>
              <AppText variant="label">
                {today.dayLabel === toISODate(new Date().toISOString()) ? 'Carboidratos de hoje' : 'Carboidratos · último dia'}
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {status.label} · meta {carbTargetG} g
              </AppText>
            </View>
            <AppText variant="metricSm" color={t.fg}>
              {today.total}
              <AppText variant="caption" color={colors.textMuted}>
                {' '}
                / {carbTargetG} g
              </AppText>
            </AppText>
          </View>

          <View style={styles.list}>
            {visible.map((meal, i) => (
              <View key={meal.id} style={[styles.row, i < visible.length - 1 && styles.divider]}>
                <View style={styles.iconChip}>
                  <AppText style={styles.mealIcon}>{MEAL_ICON[meal.mealType]}</AppText>
                </View>
                <View style={styles.text}>
                  <AppText variant="bodyStrong" numberOfLines={1}>
                    {meal.description}
                  </AppText>
                  <AppText variant="caption">
                    {MEAL_LABEL[meal.mealType]} · {mealTimeLabel(meal.eatenAt)}
                  </AppText>
                </View>
                {meal.carbsGrams != null ? (
                  <AppText variant="bodyStrong" color={colors.textSecondary}>
                    {meal.carbsGrams}
                    <AppText variant="caption" color={colors.textMuted}>
                      {' '}
                      g
                    </AppText>
                  </AppText>
                ) : null}
              </View>
            ))}
          </View>
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  totalBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
  },
  totalText: { flex: 1 },
  list: { marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm + 2 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  iconChip: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealIcon: { fontSize: 18 },
  text: { flex: 1, gap: 1 },
});
