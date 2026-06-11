import { colors } from './colors';
import { radius, shadow, spacing } from './spacing';
import { typography } from './typography';

export { colors } from './colors';
export { spacing, radius, shadow } from './spacing';
export { typography } from './typography';
export type { TypographyVariant } from './typography';
export type { AppColors } from './colors';

/** Objeto único de tema, conveniente para importar tudo de uma vez. */
export const theme = {
  colors,
  spacing,
  radius,
  shadow,
  typography,
} as const;
