import { mockInsulinEntries } from '@/data';
import { InsulinEntry, InsulinType } from '@/types';
import { averageUnits, round, totalUnits } from '@/utils';

/**
 * Feature de insulina.
 *
 * Funções puras de acesso/derivação sobre uma lista de registros. A fonte
 * padrão são os dados mockados (seed); o estado global passa a lista real.
 * Resumos "do dia" e seleção do estado vivo ficam em `src/state/selectors`.
 */

/** Rótulos amigáveis para cada tipo de insulina (uso compartilhado nas telas). */
export const INSULIN_TYPE_LABEL: Record<InsulinType, string> = {
  rapid: 'Rápida',
  long: 'Lenta',
  mixed: 'Mista',
  other: 'Outra',
};

/** Lista de registros usada como seed inicial do estado. */
export function getInsulinEntries(): InsulinEntry[] {
  return mockInsulinEntries;
}

/** Registro mais recente, ou null se não houver nenhum. */
export function getLatestEntry(entries: InsulinEntry[] = mockInsulinEntries): InsulinEntry | null {
  if (entries.length === 0) return null;
  return [...entries].sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime())[0];
}

/** Estatísticas resumidas (contagem, total e média) de uma lista de registros. */
export function getInsulinSummary(entries: InsulinEntry[] = mockInsulinEntries) {
  return {
    count: entries.length,
    total: totalUnits(entries),
    average: round(averageUnits(entries)),
  };
}
