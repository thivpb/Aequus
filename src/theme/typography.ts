import type { TextStyle } from 'react-native';

import { colors } from './colors';

/**
 * Variantes tipográficas usadas pelo componente AppText.
 *
 * A escala segue uma hierarquia clara: display (herói) > title > subtitle >
 * body > caption > overline. As variantes `metric*` dão aos números um peso de
 * dashboard real (tabular, apertado), e `heroTitle` é pensada para texto sobre
 * os gradientes da marca.
 */
export const typography = {
  // Título grande de tela / herói claro
  display: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.6,
    color: colors.textPrimary,
  },
  // Título sobre gradiente escuro (herói da marca)
  heroTitle: {
    fontSize: 26,
    lineHeight: 31,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.textOnDark,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.textPrimary,
  },
  bodyStrong: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  /** Rótulo curto em maiúsculas, para cabeçalhos de seção e tags. */
  overline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: colors.textMuted,
  },
  /** Número grande de destaque (hero de métrica). */
  metric: {
    fontSize: 40,
    lineHeight: 44,
    fontWeight: '800',
    letterSpacing: -1.2,
    color: colors.textPrimary,
  },
  /** Número médio (tiles, cards de métrica). */
  metricSm: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    color: colors.textPrimary,
  },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
