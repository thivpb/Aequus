import { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, shadow, spacing } from '@/theme';

// Compensa a status bar fictícia do MobileFrame na web.
const WEB_STATUSBAR = Platform.OS === 'web' ? 24 : 0;

interface ScreenContainerProps {
  children: ReactNode;
  /**
   * Conteúdo do herói, renderizado sobre uma faixa em gradiente que sangra de
   * ponta a ponta e passa por baixo da status bar. Os cartões abaixo sobem e
   * "flutuam" sobre a borda arredondada do herói.
   */
  hero?: ReactNode;
  /** Cores do gradiente do herói (padrão: gradiente da marca). */
  heroColors?: readonly string[];
  /** Quando true, envolve o conteúdo em ScrollView (padrão). */
  scroll?: boolean;
}

/** Wrapper de tela com fundo em camadas, safe-area e herói em gradiente. */
export function ScreenContainer({
  children,
  hero,
  heroColors = colors.gradients.brand,
  scroll = true,
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();

  // Sem herói: layout simples com padding padrão.
  if (!hero) {
    const contentStyle = [styles.content, { paddingTop: insets.top + spacing.lg + WEB_STATUSBAR }];
    if (!scroll) return <View style={[styles.root, contentStyle]}>{children}</View>;
    return (
      <ScrollView style={styles.root} contentContainerStyle={contentStyle} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    );
  }

  const Body = (
    <>
      <LinearGradient
        colors={heroColors as string[]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroBand, { paddingTop: insets.top + spacing.md + WEB_STATUSBAR }]}
      >
        {hero}
      </LinearGradient>

      <View style={styles.overlap}>{children}</View>
    </>
  );

  if (!scroll) {
    return <View style={styles.root}>{Body}</View>;
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {Body}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxxl,
  },
  heroBand: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl + spacing.md,
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
    ...shadow.brand,
  },
  overlap: {
    marginTop: -(spacing.xl + spacing.sm),
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
});
