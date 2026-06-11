import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';
import { INSULIN_TYPE_LABEL } from '@/features/insulin';
import { useApp } from '@/state/AppContext';
import { entrySource, liveEntries } from '@/state/selectors';
import { DataSource, InsulinEntry, InsulinType, ReadingConfidence } from '@/types';
import {
  averageUnits,
  classifyInsulinLevel,
  colorForLevel,
  describeLevel,
  formatDateTime,
  formatTime,
  round,
  toISODate,
  totalUnits,
} from '@/utils';

import { AppText } from './AppText';
import { Card } from './Card';
import { EmptyState } from './EmptyState';
import { StatusPill, Tone } from './StatusPill';

interface InsulinHistoryProps {
  entries: InsulinEntry[];
  onEdit: (entry: InsulinEntry) => void;
  onDelete: (entry: InsulinEntry) => void;
  /** id em edição (destaca o item correspondente). */
  editingId?: string | null;
}

type TypeFilter = 'all' | InsulinType;
type SourceFilter = 'all' | DataSource;
type PeriodFilter = 'today' | '7d' | '30d' | 'all';

const PERIOD_FILTERS: { key: PeriodFilter; label: string; days: number | null }[] = [
  { key: 'today', label: 'Hoje', days: 1 },
  { key: '7d', label: '7 dias', days: 7 },
  { key: '30d', label: '30 dias', days: 30 },
  { key: 'all', label: 'Todos', days: null },
];

const TYPE_FILTERS: { key: TypeFilter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'rapid', label: 'Rápida' },
  { key: 'long', label: 'Lenta' },
  { key: 'mixed', label: 'Mista' },
  { key: 'other', label: 'Outra' },
];

const SOURCE_META: Record<DataSource, { label: string; icon: string; tone: Tone }> = {
  manual: { label: 'Manual', icon: '✍️', tone: 'neutral' },
  mock: { label: 'Exemplo', icon: '🧪', tone: 'info' },
  device: { label: 'Dispositivo', icon: '📶', tone: 'primary' },
};

const SOURCE_FILTERS: { key: SourceFilter; label: string }[] = [
  { key: 'all', label: 'Toda origem' },
  { key: 'manual', label: 'Manual' },
  { key: 'device', label: 'Dispositivo' },
  { key: 'mock', label: 'Exemplo' },
];

const CONFIDENCE_LABEL: Record<ReadingConfidence, string> = {
  user_confirmed: 'Confirmado por você',
  device_reported: 'Reportado pelo dispositivo',
  estimated: 'Estimado',
};

function dayLabel(isoDate: string): string {
  const today = toISODate(new Date().toISOString());
  const yesterday = toISODate(new Date(Date.now() - 86400000).toISOString());
  if (isoDate === today) return 'Hoje';
  if (isoDate === yesterday) return 'Ontem';
  const d = new Date(`${isoDate}T12:00:00`);
  return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
}

/** Histórico de insulina com filtros (tipo e origem), grupos por dia e detalhes. */
export function InsulinHistory({ entries, onEdit, onDelete, editingId }: InsulinHistoryProps) {
  const { profile } = useApp();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const period = PERIOD_FILTERS.find((p) => p.key === periodFilter);
    const cutoff = period?.days != null ? Date.now() - period.days * 86_400_000 : null;
    // Esconde registros excluídos (soft delete) por padrão.
    return liveEntries(entries).filter(
      (e) =>
        (typeFilter === 'all' || e.type === typeFilter) &&
        (sourceFilter === 'all' || entrySource(e) === sourceFilter) &&
        (cutoff == null || new Date(e.takenAt).getTime() >= cutoff)
    );
  }, [entries, typeFilter, sourceFilter, periodFilter]);

  const groups = useMemo(() => {
    const map = new Map<string, InsulinEntry[]>();
    for (const e of filtered) {
      const day = toISODate(e.takenAt);
      const arr = map.get(day) ?? [];
      arr.push(e);
      map.set(day, arr);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <View style={styles.wrap}>
      {/* Filtro por período */}
      <View style={styles.filters} accessibilityRole="tablist" accessibilityLabel="Filtrar por período">
        {PERIOD_FILTERS.map((f) => {
          const active = f.key === periodFilter;
          return (
            <Pressable
              key={f.key}
              onPress={() => setPeriodFilter(f.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Filtrar por período ${f.label}`}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <AppText variant="label" color={active ? colors.textOnPrimary : colors.textSecondary}>
                {f.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {/* Filtro por tipo */}
      <View style={styles.filters} accessibilityRole="tablist" accessibilityLabel="Filtrar por tipo">
        {TYPE_FILTERS.map((f) => {
          const active = f.key === typeFilter;
          return (
            <Pressable
              key={f.key}
              onPress={() => setTypeFilter(f.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Filtrar por tipo ${f.label}`}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <AppText variant="label" color={active ? colors.textOnPrimary : colors.textSecondary}>
                {f.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {/* Filtro por origem */}
      <View style={styles.filters} accessibilityRole="tablist" accessibilityLabel="Filtrar por origem">
        {SOURCE_FILTERS.map((f) => {
          const active = f.key === sourceFilter;
          return (
            <Pressable
              key={f.key}
              onPress={() => setSourceFilter(f.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Filtrar por origem ${f.label}`}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <AppText variant="label" color={active ? colors.textOnPrimary : colors.textSecondary}>
                {f.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {groups.length === 0 ? (
        <Card>
          <EmptyState icon="🗂️" title="Sem registros" message="Nenhum registro para este filtro ainda." />
        </Card>
      ) : (
        groups.map(([day, items]) => {
          const total = totalUnits(items);
          const avg = round(averageUnits(items));
          return (
            <Card key={day} noPadding style={styles.dayCard}>
              <View style={styles.dayHeader}>
                <View style={styles.dayTitle}>
                  <AppText variant="bodyStrong" style={styles.dayName}>
                    {dayLabel(day)}
                  </AppText>
                  <AppText variant="label" color={colors.textMuted}>
                    {items.length} {items.length === 1 ? 'registro' : 'registros'}
                  </AppText>
                </View>
                <View style={styles.daySummary}>
                  <DaySummaryItem value={`${total}`} unit={profile.insulinUnitLabel} label="Total" />
                  <View style={styles.summaryDivider} />
                  <DaySummaryItem value={`${avg}`} unit={profile.insulinUnitLabel} label="Média" />
                </View>
              </View>

              {items.map((entry, i) => {
                const level = classifyInsulinLevel(entry.units);
                const color = colorForLevel(level);
                const expanded = expandedId === entry.id;
                const isEditing = editingId === entry.id;
                const src = SOURCE_META[entrySource(entry)];
                return (
                  <View key={entry.id} style={[styles.item, i < items.length - 1 && styles.itemDivider, isEditing && styles.itemEditing]}>
                    <Pressable
                      onPress={() => setExpandedId(expanded ? null : entry.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`${entry.units} ${profile.insulinUnitLabel}, ${INSULIN_TYPE_LABEL[entry.type]}, origem ${src.label}, às ${formatTime(entry.takenAt)}`}
                      accessibilityHint="Toque para ver detalhes e ações"
                      accessibilityState={{ expanded }}
                      style={styles.itemHeader}
                    >
                      <View style={[styles.swatch, { backgroundColor: color }]} />
                      <View style={styles.itemText}>
                        <AppText variant="bodyStrong">
                          {entry.units} {profile.insulinUnitLabel} · {INSULIN_TYPE_LABEL[entry.type]}
                        </AppText>
                        <AppText variant="caption" color={colors.textMuted}>
                          {src.icon} {formatTime(entry.takenAt)}
                          {entry.note ? ` · ${entry.note}` : ''}
                        </AppText>
                      </View>
                      <AppText variant="label" color={colors.textMuted}>
                        {expanded ? '▲' : '▼'}
                      </AppText>
                    </Pressable>

                    {expanded ? (
                      <View style={styles.details}>
                        <View style={styles.detailPills}>
                          <StatusPill tone={src.tone} icon={src.icon} label={`Origem: ${src.label}`} />
                          <StatusPill tone="neutral" dot label={describeLevel(level)} />
                        </View>
                        {entry.note ? (
                          <AppText variant="caption" color={colors.textSecondary} style={styles.note}>
                            “{entry.note}”
                          </AppText>
                        ) : null}
                        {entry.deviceId ? (
                          <AppText variant="caption" color={colors.textMuted}>
                            Dispositivo: {entry.deviceId}
                          </AppText>
                        ) : null}
                        {entry.syncedAt ? (
                          <AppText variant="caption" color={colors.textMuted}>
                            Sincronizado: {formatDateTime(entry.syncedAt)}
                          </AppText>
                        ) : null}
                        {entry.confidence ? (
                          <AppText variant="caption" color={colors.textMuted}>
                            Confiança: {CONFIDENCE_LABEL[entry.confidence]}
                          </AppText>
                        ) : null}
                        <View style={styles.actions}>
                          <Pressable
                            onPress={() => onEdit(entry)}
                            accessibilityRole="button"
                            accessibilityLabel={`Editar registro de ${entry.units} ${profile.insulinUnitLabel}`}
                            style={styles.actionBtn}
                          >
                            <AppText variant="label" color={colors.primaryBright}>
                              ✏️ Editar
                            </AppText>
                          </Pressable>
                          <Pressable
                            onPress={() => onDelete(entry)}
                            accessibilityRole="button"
                            accessibilityLabel={`Excluir registro de ${entry.units} ${profile.insulinUnitLabel}`}
                            style={styles.actionBtn}
                          >
                            <AppText variant="label" color={colors.danger}>
                              🗑️ Excluir
                            </AppText>
                          </Pressable>
                        </View>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </Card>
          );
        })
      )}
    </View>
  );
}

function DaySummaryItem({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <View style={styles.summaryItem}>
      <AppText variant="bodyStrong">
        {value}
        {unit ? (
          <AppText variant="caption" color={colors.textMuted}>
            {' '}
            {unit}
          </AppText>
        ) : null}
      </AppText>
      <AppText variant="label" color={colors.textMuted}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 40,
    justifyContent: 'center',
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayCard: { overflow: 'hidden', marginTop: spacing.xs },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  dayTitle: { gap: 1 },
  dayName: { textTransform: 'capitalize' },
  daySummary: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryItem: { alignItems: 'flex-end', gap: 1 },
  summaryDivider: { width: StyleSheet.hairlineWidth, height: 28, backgroundColor: colors.borderStrong },
  item: { paddingHorizontal: spacing.md },
  itemDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  itemEditing: { backgroundColor: colors.primarySoft },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, minHeight: 56 },
  swatch: { width: 6, height: 34, borderRadius: radius.pill },
  itemText: { flex: 1, gap: 1 },
  details: { gap: spacing.sm, paddingBottom: spacing.md, paddingLeft: spacing.md + 6 },
  detailPills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  note: { fontStyle: 'italic' },
  actions: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.xs },
  actionBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.xs },
});
