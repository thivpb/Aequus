import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radius, shadow, spacing } from '@/theme';

type CardVariant = 'elevated' | 'outlined' | 'tinted';

interface CardProps {
  children: ReactNode;
  /**
   * elevated (padrão): branco com sombra.
   * outlined: branco com borda, sem sombra (listas densas).
   * tinted: fundo de cor suave (use junto com `tint`).
   */
  variant?: CardVariant;
  /** Cor de fundo para a variante `tinted` (use as cores *Soft do tema). */
  tint?: string;
  /** Cor da borda (combina com tinted ou outlined). */
  borderColor?: string;
  /** Faixa de acento colorida na borda esquerda. */
  accentColor?: string;
  /** Remove o padding interno (quando o conteúdo controla o próprio espaço). */
  noPadding?: boolean;
  style?: ViewStyle;
}

/** Cartão genérico usado como base de outros cards. */
export function Card({
  children,
  variant = 'elevated',
  tint,
  borderColor,
  accentColor,
  noPadding,
  style,
}: CardProps) {
  return (
    <View
      style={[
        styles.base,
        variant === 'elevated' && styles.elevated,
        variant === 'outlined' && styles.outlined,
        variant === 'tinted' && [styles.tinted, tint ? { backgroundColor: tint } : null],
        borderColor ? { borderWidth: 1, borderColor } : null,
        accentColor ? { borderLeftWidth: 4, borderLeftColor: accentColor } : null,
        noPadding && styles.noPadding,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  elevated: {
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  tinted: {
    backgroundColor: colors.surfaceAlt,
  },
  noPadding: {
    padding: 0,
  },
});
