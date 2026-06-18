import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import {
  AppButton,
  AppText,
  Card,
  DisclaimerBanner,
  EmptyState,
  SafetyNotice,
  ScreenContainer,
  ScreenHero,
  SectionHeader,
  StatusPill,
} from '@/components';
import { getFoodLibrary } from '@/features/nutrition';
import { useApp } from '@/state/AppContext';
import { carbStatus, CarbLevel } from '@/state/selectors';
import { colors, radius, spacing } from '@/theme';
import { MealType } from '@/types';
import { formatTime, toISODate } from '@/utils';
import { Tone, TONES } from '@/components/StatusPill';

const MEAL_LABEL: Record<MealType, string> = { breakfast: 'Café', lunch: 'Almoço', dinner: 'Jantar', snack: 'Lanche' };
const MEAL_ICON: Record<MealType, string> = { breakfast: '🍳', lunch: '🍽️', dinner: '🌙', snack: '🍎' };
const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

const CARB_META: Record<CarbLevel, { tone: Tone; label: string }> = {
  under: { tone: 'info', label: 'abaixo da meta' },
  within: { tone: 'success', label: 'dentro da meta' },
  over: { tone: 'warning', label: 'acima da meta' },
};

function dayLabel(isoDate: string): string {
  const today = toISODate(new Date().toISOString());
  const yesterday = toISODate(new Date(Date.now() - 86400000).toISOString());
  if (isoDate === today) return 'Hoje';
  if (isoDate === yesterday) return 'Ontem';
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
}

/**
 * Tela de Alimentação: edita/adiciona refeições (com estimativa de carboidratos),
 * usa uma base de alimentos de referência e define a meta diária configurável.
 * O Dashboard apenas resume estes dados. Nada aqui sugere dose ou diagnóstico.
 */
export function NutritionScreen() {
  const { meals, todayCarbs, carbTargetG, addMeal, deleteMeal, setCarbTarget } = useApp();
  const library = getFoodLibrary();

  const [description, setDescription] = useState('');
  const [mealType, setMealType] = useState<MealType>('breakfast');
  const [carbs, setCarbs] = useState(20);

  const status = CARB_META[carbStatus(todayCarbs.total, carbTargetG).level];

  const handleAdd = () => {
    if (!description.trim()) return;
    addMeal({ description: description.trim(), mealType, carbsGrams: carbs });
    setDescription('');
    setCarbs(20);
  };

  const visible = meals.slice(0, 20);

  return (
    <ScreenContainer
      heroColors={colors.gradients.health}
      hero={
        <ScreenHero
          eyebrow="ALIMENTAÇÃO"
          title="Suas refeições"
          subtitle="Anote o que comeu e os carboidratos estimados. Você define sua meta — nada é julgado como certo ou errado."
        />
      }
    >
      {/* Resumo do dia + meta configurável */}
      <Card>
        <SectionHeader title="Carboidratos de hoje" icon="🌾" iconTone="warning" />
        <View style={styles.summaryRow}>
          <AppText variant="metric" color={colors.textPrimary}>
            {todayCarbs.total}
            <AppText variant="subtitle" color={colors.textMuted}>
              {' '}
              / {carbTargetG} g
            </AppText>
          </AppText>
          <StatusPill tone={status.tone} dot label={status.label} />
        </View>

        <View style={styles.targetRow}>
          <AppText variant="label">Meta diária</AppText>
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepBtn}
              accessibilityRole="button"
              accessibilityLabel="Diminuir meta de carboidratos"
              onPress={() => setCarbTarget(carbTargetG - 10)}
            >
              <AppText variant="subtitle" color={colors.primaryBright}>−</AppText>
            </Pressable>
            <AppText variant="bodyStrong" style={styles.targetValue}>{carbTargetG} g</AppText>
            <Pressable
              style={styles.stepBtn}
              accessibilityRole="button"
              accessibilityLabel="Aumentar meta de carboidratos"
              onPress={() => setCarbTarget(carbTargetG + 10)}
            >
              <AppText variant="subtitle" color={colors.primaryBright}>+</AppText>
            </Pressable>
          </View>
        </View>
        <AppText variant="caption" color={colors.textMuted}>
          A meta é só uma referência sua. O Aequus não recomenda valores nem doses.
        </AppText>
      </Card>

      {/* Base de alimentos (adicionar rápido) */}
      <SectionHeader title="Base de alimentos" icon="📋" iconTone="info" subtitle="Toque para adicionar rapidamente" />
      <Card>
        <View style={styles.chips}>
          {library.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => addMeal({ description: f.name, mealType: f.mealType, carbsGrams: f.carbsGrams })}
              accessibilityRole="button"
              accessibilityLabel={`Adicionar ${f.name}, ${f.carbsGrams} gramas de carboidrato`}
              style={styles.foodChip}
            >
              <AppText variant="label" color={colors.textPrimary}>
                {MEAL_ICON[f.mealType]} {f.name}
              </AppText>
              <AppText variant="label" color={colors.textMuted}>
                {f.carbsGrams} g
              </AppText>
            </Pressable>
          ))}
        </View>
      </Card>

      {/* Adicionar refeição personalizada */}
      <SectionHeader title="Adicionar refeição" icon="➕" iconTone="success" />
      <Card>
        <AppText variant="overline">Descrição</AppText>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Ex.: Sanduíche natural"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          accessibilityLabel="Descrição da refeição"
        />

        <AppText variant="overline">Tipo</AppText>
        <View style={styles.typeRow}>
          {MEAL_TYPES.map((t) => {
            const active = t === mealType;
            return (
              <Pressable
                key={t}
                onPress={() => setMealType(t)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Tipo ${MEAL_LABEL[t]}`}
                style={[styles.typeChip, active && styles.typeChipActive]}
              >
                <AppText variant="label" color={active ? colors.textOnPrimary : colors.textSecondary}>
                  {MEAL_ICON[t]} {MEAL_LABEL[t]}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <AppText variant="overline">Carboidratos estimados</AppText>
        <View style={styles.stepper}>
          <Pressable style={styles.stepBtn} accessibilityRole="button" accessibilityLabel="Diminuir carboidratos" onPress={() => setCarbs((c) => Math.max(0, c - 5))}>
            <AppText variant="subtitle" color={colors.primaryBright}>−5</AppText>
          </Pressable>
          <AppText variant="bodyStrong" style={styles.targetValue}>{carbs} g</AppText>
          <Pressable style={styles.stepBtn} accessibilityRole="button" accessibilityLabel="Aumentar carboidratos" onPress={() => setCarbs((c) => c + 5)}>
            <AppText variant="subtitle" color={colors.primaryBright}>+5</AppText>
          </Pressable>
        </View>

        <AppButton
          label="Adicionar refeição"
          icon="➕"
          fullWidth
          disabled={!description.trim()}
          onPress={handleAdd}
          accessibilityLabel="Adicionar refeição"
          accessibilityHint="Salva a refeição no seu histórico de alimentação"
        />
      </Card>

      {/* Lista de refeições */}
      <SectionHeader title="Refeições registradas" icon="🍽️" iconTone="warning" subtitle={`${meals.length} no total`} />
      <Card noPadding style={styles.listCard}>
        {visible.length === 0 ? (
          <View style={styles.emptyWrap}>
            <EmptyState icon="🍽️" title="Nada registrado" message="Use a base de alimentos ou adicione uma refeição." />
          </View>
        ) : (
          visible.map((m, i) => (
            <View key={m.id} style={[styles.mealRow, i < visible.length - 1 && styles.divider]}>
              <View style={styles.mealIconChip}>
                <AppText style={styles.mealIcon}>{MEAL_ICON[m.mealType]}</AppText>
              </View>
              <View style={styles.mealText}>
                <AppText variant="bodyStrong" numberOfLines={1}>{m.description}</AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {MEAL_LABEL[m.mealType]} · {dayLabel(toISODate(m.eatenAt))} {formatTime(m.eatenAt)}
                  {m.carbsGrams != null ? ` · ${m.carbsGrams} g` : ''}
                </AppText>
              </View>
              <Pressable
                onPress={() => deleteMeal(m.id)}
                accessibilityRole="button"
                accessibilityLabel={`Excluir ${m.description}`}
                hitSlop={8}
                style={styles.deleteBtn}
              >
                <AppText variant="label" color={colors.danger}>🗑️</AppText>
              </Pressable>
            </View>
          ))
        )}
      </Card>

      <SafetyNotice text="Os carboidratos são estimativas suas, para acompanhamento. O Aequus não calcula dose nem faz recomendação médica." />
      <DisclaimerBanner compact />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, flexWrap: 'wrap' },
  targetRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetValue: { minWidth: 56, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  foodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    minHeight: 40,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.textPrimary,
    fontSize: 15,
  },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  typeChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 40,
    justifyContent: 'center',
  },
  typeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  listCard: { overflow: 'hidden' },
  emptyWrap: { padding: spacing.md },
  mealRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2, minHeight: 56 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  mealIconChip: {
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
  mealText: { flex: 1, gap: 1 },
  deleteBtn: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
});
