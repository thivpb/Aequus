import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, radius, shadow, spacing } from '@/theme';

import { AppText } from './AppText';

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  /** Ocupa toda a largura disponível. */
  fullWidth?: boolean;
  /** Emoji/ícone opcional exibido antes do texto. */
  icon?: string;
  disabled?: boolean;
  /** Rótulo de acessibilidade (padrão: o próprio label). */
  accessibilityLabel?: string;
  /** Dica de acessibilidade descrevendo o resultado da ação. */
  accessibilityHint?: string;
  style?: ViewStyle;
}

const GRADIENTS: Record<'primary' | 'accent', readonly string[]> = {
  primary: colors.gradients.brand,
  accent: colors.gradients.amber,
};

/** Botão reutilizável: primário/acento em gradiente, secundário e ghost. */
export function AppButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  fullWidth,
  icon,
  disabled,
  accessibilityLabel,
  accessibilityHint,
  style,
}: AppButtonProps) {
  const isGradient = variant === 'primary' || variant === 'accent';
  const textColor = isGradient ? colors.textOnPrimary : colors.primary;

  const content = (
    <View style={styles.content}>
      {icon ? <AppText style={styles.icon}>{icon}</AppText> : null}
      <AppText variant="bodyStrong" color={textColor} style={size === 'sm' && styles.smLabel}>
        {label}
      </AppText>
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        fullWidth && styles.fullWidth,
        isGradient && shadow.brand,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {isGradient ? (
        <LinearGradient
          colors={GRADIENTS[variant as 'primary' | 'accent'] as string[]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, sizeStyles[size]]}
        >
          {content}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.base,
            sizeStyles[size],
            variant === 'secondary' && styles.secondary,
            variant === 'ghost' && styles.ghost,
          ]}
        >
          {content}
        </View>
      )}
    </Pressable>
  );
}

const sizeStyles = StyleSheet.create({
  sm: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.md },
  md: { paddingVertical: spacing.md + 1, paddingHorizontal: spacing.xl, borderRadius: radius.lg },
  lg: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xl, borderRadius: radius.lg },
});

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  icon: { fontSize: 16 },
  smLabel: { fontSize: 13 },
  secondary: { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primaryBorder },
  ghost: { backgroundColor: 'transparent' },
  fullWidth: { alignSelf: 'stretch' },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.4 },
});
