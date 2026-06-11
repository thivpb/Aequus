import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import {
  AppButton,
  AppText,
  Card,
  DisclaimerBanner,
  InsulinHistory,
  SafetyNotice,
  ScreenContainer,
  ScreenHero,
  SectionHeader,
  StatusPill,
} from '@/components';
import { useApp } from '@/state/AppContext';
import { colors, radius, spacing } from '@/theme';
import { InsulinEntry, InsulinType } from '@/types';
import { formatTime, toISODate } from '@/utils';

const TYPE_META: Record<InsulinType, { label: string; icon: string }> = {
  rapid: { label: 'Rápida', icon: '⚡' },
  long: { label: 'Lenta', icon: '🌙' },
  mixed: { label: 'Mista', icon: '🔀' },
  other: { label: 'Outra', icon: '🩹' },
};

const MOMENTS = ['Agora', 'Café', 'Almoço', 'Jantar', 'Lanche'] as const;
type Moment = (typeof MOMENTS)[number];

const MAX_UNITS = 150;
const STEP_MIN = 15 * 60 * 1000;

/** Contador para garantir ids únicos mesmo em salvamentos no mesmo milissegundo. */
let manualSeq = 0;

function timeDayLabel(ms: number): string {
  const iso = toISODate(new Date(ms).toISOString());
  const today = toISODate(new Date().toISOString());
  const yesterday = toISODate(new Date(Date.now() - 86400000).toISOString());
  if (iso === today) return 'Hoje';
  if (iso === yesterday) return 'Ontem';
  return new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

/**
 * Tela de registro de insulina. Fluxo funcional (cria/edita/exclui no histórico
 * persistido) com validação — e SEM qualquer sugestão de dose.
 */
export function InsulinEntryScreen() {
  const { state, profile, addInsulin, updateInsulin, deleteInsulin, undoLast, canUndo } = useApp();

  const [units, setUnits] = useState(6);
  const [type, setType] = useState<InsulinType>('rapid');
  const [moment, setMoment] = useState<Moment>('Agora');
  const [note, setNote] = useState('');
  const [takenAtMs, setTakenAtMs] = useState(() => Date.now());
  const [editingId, setEditingId] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [zeroConfirm, setZeroConfirm] = useState(false);
  const [confirmation, setConfirmation] = useState<{ text: string; undo: boolean } | null>(null);

  const isEditing = editingId != null;

  const resetForm = () => {
    setUnits(6);
    setType('rapid');
    setMoment('Agora');
    setNote('');
    setTakenAtMs(Date.now());
    setEditingId(null);
    setError(null);
    setZeroConfirm(false);
  };

  const touch = () => {
    setError(null);
    setZeroConfirm(false);
    setConfirmation(null);
  };

  const adjustTime = (deltaMs: number) => {
    setTakenAtMs((ms) => Math.min(ms + deltaMs, Date.now()));
    touch();
  };

  const buildNote = (): string | undefined => {
    const prefix = moment !== 'Agora' ? moment : '';
    const body = note.trim();
    const combined = [prefix, body].filter(Boolean).join('. ');
    return combined || undefined;
  };

  const handleSave = () => {
    // Validação de quantidade.
    if (!Number.isFinite(units) || units < 0) {
      setError('Informe uma quantidade válida.');
      return;
    }
    if (units > MAX_UNITS) {
      setError(`Quantidade muito alta (máx. ${MAX_UNITS}). Confira o valor.`);
      return;
    }
    if (units === 0 && !zeroConfirm) {
      setZeroConfirm(true);
      setError('Registrar 0? Toque em salvar novamente para confirmar.');
      return;
    }

    // Defesa extra: nunca grava um horário no futuro (além do clamp do stepper).
    const takenAt = new Date(Math.min(takenAtMs, Date.now())).toISOString();

    if (isEditing && editingId) {
      updateInsulin(editingId, { units, type, takenAt, note: buildNote() });
      setConfirmation({ text: `Alterações salvas · ${units} ${profile.insulinUnitLabel}`, undo: false });
    } else {
      manualSeq += 1;
      const entry: InsulinEntry = {
        id: `local-${Date.now()}-${manualSeq}`,
        units,
        type,
        takenAt,
        note: buildNote(),
      };
      addInsulin(entry);
      setConfirmation({ text: `Registrado · ${units} ${profile.insulinUnitLabel} · ${formatTime(entry.takenAt)}`, undo: true });
    }
    resetForm();
  };

  const handleEdit = (entry: InsulinEntry) => {
    setEditingId(entry.id);
    setUnits(entry.units);
    setType(entry.type);
    setMoment('Agora');
    setNote(entry.note ?? '');
    setTakenAtMs(new Date(entry.takenAt).getTime());
    setError(null);
    setZeroConfirm(false);
    setConfirmation(null);
  };

  const handleDelete = (entry: InsulinEntry) => {
    deleteInsulin(entry.id);
    if (editingId === entry.id) resetForm();
    setConfirmation({ text: `Registro de ${entry.units} ${profile.insulinUnitLabel} excluído`, undo: false });
  };

  return (
    <ScreenContainer
      hero={
        <ScreenHero
          eyebrow={isEditing ? 'EDITANDO REGISTRO' : 'NOVO REGISTRO'}
          title={isEditing ? 'Editar registro' : 'Registrar insulina'}
          subtitle="Você anota — o Aequus apenas organiza. Nunca sugerimos doses."
        />
      }
    >
      <Card accentColor={isEditing ? colors.accent : undefined}>
        {isEditing ? (
          <View style={styles.editingRow}>
            <StatusPill tone="accent" icon="✏️" label="Editando um registro existente" />
            <Pressable onPress={resetForm} accessibilityRole="button" accessibilityLabel="Cancelar edição" hitSlop={8}>
              <AppText variant="label" color={colors.textSecondary}>
                Cancelar
              </AppText>
            </Pressable>
          </View>
        ) : null}

        {/* Quantidade */}
        <AppText variant="overline">Quantidade aplicada</AppText>
        <View style={styles.stepper}>
          <Pressable
            style={[styles.stepBtn, units <= 0 && styles.stepBtnDisabled]}
            disabled={units <= 0}
            accessibilityRole="button"
            accessibilityLabel="Diminuir quantidade"
            accessibilityState={{ disabled: units <= 0 }}
            onPress={() => {
              setUnits((u) => Math.max(0, u - 1));
              touch();
            }}
          >
            <AppText variant="title" color={units <= 0 ? colors.textMuted : colors.primaryBright}>
              −
            </AppText>
          </Pressable>
          <View style={styles.unitsDisplay} accessibilityLabel={`${units} ${profile.insulinUnitLabel}`}>
            <AppText variant="metric" color={colors.primaryBright}>
              {units}
            </AppText>
            <AppText variant="label">{profile.insulinUnitLabel}</AppText>
          </View>
          <Pressable
            style={[styles.stepBtn, units >= MAX_UNITS && styles.stepBtnDisabled]}
            disabled={units >= MAX_UNITS}
            accessibilityRole="button"
            accessibilityLabel="Aumentar quantidade"
            accessibilityState={{ disabled: units >= MAX_UNITS }}
            onPress={() => {
              setUnits((u) => Math.min(MAX_UNITS, u + 1));
              touch();
            }}
          >
            <AppText variant="title" color={units >= MAX_UNITS ? colors.textMuted : colors.primaryBright}>
              +
            </AppText>
          </Pressable>
        </View>

        <View style={styles.divider} />

        {/* Horário editável */}
        <AppText variant="overline">Horário</AppText>
        <View style={styles.timeControls}>
          <Pressable
            style={styles.timeBtn}
            accessibilityRole="button"
            accessibilityLabel="15 minutos antes"
            onPress={() => adjustTime(-STEP_MIN)}
          >
            <AppText variant="bodyStrong" color={colors.primaryBright}>
              −15min
            </AppText>
          </Pressable>
          <View style={styles.timeDisplay}>
            <AppText variant="subtitle">{formatTime(new Date(takenAtMs).toISOString())}</AppText>
            <AppText variant="label" color={colors.textMuted}>
              {timeDayLabel(takenAtMs)}
            </AppText>
          </View>
          <Pressable
            style={styles.timeBtn}
            accessibilityRole="button"
            accessibilityLabel="15 minutos depois"
            onPress={() => adjustTime(STEP_MIN)}
          >
            <AppText variant="bodyStrong" color={colors.primaryBright}>
              +15min
            </AppText>
          </Pressable>
          <Pressable
            style={styles.nowBtn}
            accessibilityRole="button"
            accessibilityLabel="Definir horário para agora"
            onPress={() => {
              setTakenAtMs(Date.now());
              touch();
            }}
          >
            <AppText variant="label" color={colors.textSecondary}>
              Agora
            </AppText>
          </Pressable>
        </View>

        <View style={styles.divider} />

        {/* Tipo */}
        <AppText variant="overline">Tipo de insulina</AppText>
        <View style={styles.choiceGrid}>
          {(Object.keys(TYPE_META) as InsulinType[]).map((t) => {
            const active = t === type;
            return (
              <Pressable
                key={t}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Tipo ${TYPE_META[t].label}`}
                onPress={() => {
                  setType(t);
                  touch();
                }}
                style={[styles.choice, active && styles.choiceActive]}
              >
                <AppText style={styles.choiceIcon}>{TYPE_META[t].icon}</AppText>
                <AppText variant="bodyStrong" color={active ? colors.primaryBright : colors.textSecondary}>
                  {TYPE_META[t].label}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.divider} />

        {/* Momento */}
        <AppText variant="overline">Momento</AppText>
        <View style={styles.momentRow}>
          {MOMENTS.map((m) => {
            const active = m === moment;
            return (
              <Pressable
                key={m}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Momento ${m}`}
                onPress={() => {
                  setMoment(m);
                  touch();
                }}
                style={[styles.momentChip, active && styles.momentChipActive]}
              >
                <AppText variant="label" color={active ? colors.textOnPrimary : colors.textSecondary}>
                  {m}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.divider} />

        {/* Observação */}
        <AppText variant="overline">Observação (opcional)</AppText>
        <TextInput
          value={note}
          onChangeText={(t) => {
            setNote(t);
            touch();
          }}
          placeholder="Ex.: antes do café, dia mais agitado..."
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          multiline
          accessibilityLabel="Observação opcional"
        />

        {/* Erro de validação (ícone + texto, não só cor) */}
        {error ? (
          <View style={styles.errorBox} accessibilityLiveRegion="polite" accessibilityRole="alert">
            <AppText style={styles.errorIcon}>⚠️</AppText>
            <AppText variant="caption" color={colors.warning} style={styles.errorText}>
              {error}
            </AppText>
          </View>
        ) : null}

        <AppButton
          label={isEditing ? 'Salvar alterações' : zeroConfirm ? 'Confirmar registro de 0' : 'Salvar registro'}
          variant={zeroConfirm ? 'accent' : 'primary'}
          fullWidth
          onPress={handleSave}
          accessibilityLabel={isEditing ? 'Salvar alterações do registro' : 'Salvar registro'}
          accessibilityHint="Adiciona ou atualiza o registro no seu histórico. Não sugere dose."
        />
      </Card>

      {/* Confirmação visual */}
      {confirmation ? (
        <Card variant="tinted" tint={colors.successSoft} borderColor={colors.successBorder}>
          <View style={styles.confirmRow} accessibilityLiveRegion="polite">
            <StatusPill tone="success" icon="✅" label={confirmation.text} />
            {confirmation.undo && canUndo ? (
              <Pressable
                onPress={() => {
                  undoLast();
                  setConfirmation(null);
                }}
                accessibilityRole="button"
                accessibilityLabel="Desfazer último registro"
                hitSlop={8}
                style={styles.undoBtn}
              >
                <AppText variant="label" color={colors.primaryBright}>
                  ↩︎ Desfazer
                </AppText>
              </Pressable>
            ) : null}
          </View>
        </Card>
      ) : null}

      <SafetyNotice text="O Aequus registra apenas o que você informa. Decisões sobre dose são sempre da sua equipe de saúde." />

      {/* Histórico funcional */}
      <SectionHeader title="Histórico" icon="🗂️" subtitle={`${state.insulinEntries.length} registros · toque para detalhes`} />
      <InsulinHistory entries={state.insulinEntries} onEdit={handleEdit} onDelete={handleDelete} editingId={editingId} />

      <DisclaimerBanner compact />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  editingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginBottom: spacing.xs },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  stepBtn: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: { backgroundColor: colors.surfaceAlt, borderColor: colors.border, opacity: 0.6 },
  unitsDisplay: { alignItems: 'center', gap: 2 },
  timeControls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  timeBtn: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    minHeight: 44,
    justifyContent: 'center',
  },
  timeDisplay: { flex: 1, alignItems: 'center', minWidth: 80 },
  nowBtn: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 44,
    justifyContent: 'center',
  },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.sm },
  choiceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  choice: {
    flexGrow: 1,
    flexBasis: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    minHeight: 52,
  },
  choiceActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  choiceIcon: { fontSize: 18 },
  momentRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  momentChip: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 40,
    justifyContent: 'center',
  },
  momentChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  input: {
    minHeight: 68,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    padding: spacing.md,
    color: colors.textPrimary,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: colors.warningBorder,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
  },
  errorIcon: { fontSize: 14 },
  errorText: { flex: 1 },
  confirmRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  undoBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm },
});
