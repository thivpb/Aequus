import { colors } from '@/theme';
import { InsulinEntry, InsulinLevel } from '@/types';

import { average } from './stats';

/**
 * Lógica APENAS VISUAL do termômetro de insulina.
 *
 * Esta função NÃO recomenda dosagem. Ela apenas classifica um valor dentro de
 * uma escala relativa (definida pelo usuário) para escolher uma cor: azul para
 * pouca quantidade, vermelho para muita. Decisões clínicas são do profissional
 * de saúde.
 */

/** Faixa máxima padrão da escala visual, em unidades. Ajustável pelo usuário. */
export const DEFAULT_SCALE_MAX = 20;

/** Classifica uma quantidade de unidades em uma faixa visual. */
export function classifyInsulinLevel(units: number, scaleMax = DEFAULT_SCALE_MAX): InsulinLevel {
  const ratio = Math.min(Math.max(units / scaleMax, 0), 1);
  if (ratio < 0.2) return 'low';
  if (ratio < 0.4) return 'mediumLow';
  if (ratio < 0.6) return 'medium';
  if (ratio < 0.8) return 'mediumHigh';
  return 'high';
}

/** Cor correspondente a uma faixa visual. */
export function colorForLevel(level: InsulinLevel): string {
  return colors.insulin[level];
}

/**
 * Rótulo curto e SEGURO para uma faixa visual. Descreve apenas a posição
 * relativa do registro na escala do próprio usuário — nunca um julgamento
 * clínico ("alto demais", "perigoso", etc.).
 */
export const LEVEL_LABEL: Record<InsulinLevel, string> = {
  low: 'Registro baixo na sua escala',
  mediumLow: 'Abaixo do meio da escala',
  medium: 'Próximo ao meio da escala',
  mediumHigh: 'Acima do meio da escala',
  high: 'Registro alto na sua escala',
};

/** Descreve a faixa visual com um texto curto e seguro. */
export function describeLevel(level: InsulinLevel): string {
  return LEVEL_LABEL[level];
}

/** Proporção 0..1 de preenchimento do termômetro para um valor. */
export function fillRatio(units: number, scaleMax = DEFAULT_SCALE_MAX): number {
  return Math.min(Math.max(units / scaleMax, 0), 1);
}

/** Total de unidades aplicadas em um conjunto de registros. */
export function totalUnits(entries: InsulinEntry[]): number {
  return entries.reduce((acc, e) => acc + e.units, 0);
}

/** Média de unidades por aplicação. */
export function averageUnits(entries: InsulinEntry[]): number {
  return average(entries.map((e) => e.units));
}
