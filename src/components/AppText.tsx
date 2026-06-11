import { Text, TextProps, StyleSheet } from 'react-native';

import { typography, TypographyVariant } from '@/theme';
import { useFontScale } from '@/state/AppContext';

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
}

/**
 * Texto padronizado do app, baseado nas variantes do tema.
 * Respeita o modo "leitura fácil" (escala de fonte) por acessibilidade.
 */
export function AppText({ variant = 'body', color, style, ...rest }: AppTextProps) {
  const scale = useFontScale();
  const base = typography[variant];
  const scaled =
    scale !== 1
      ? { fontSize: Math.round(base.fontSize * scale), lineHeight: Math.round(base.lineHeight * scale) }
      : null;

  return <Text style={[styles[variant], scaled, color ? { color } : null, style]} {...rest} />;
}

// Gera os estilos a partir das variantes do tema (evita dessincronizar).
const styles = StyleSheet.create(typography);
