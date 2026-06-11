import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';
import { useDrawer } from '@/navigation/DrawerContext';

import { AppText } from './AppText';

interface ScreenHeroProps {
  /** Linha curta acima do título (saudação, contexto). */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Elemento à direita, na barra superior (ações, avatar). */
  trailing?: ReactNode;
  /** Conteúdo extra abaixo do cabeçalho, ainda dentro do gradiente. */
  children?: ReactNode;
}

/**
 * Cabeçalho padrão dentro da faixa em gradiente do ScreenContainer.
 * Inclui o botão de menu (abre a gaveta de navegação) na barra superior.
 */
export function ScreenHero({ eyebrow, title, subtitle, trailing, children }: ScreenHeroProps) {
  const drawer = useDrawer();

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <Pressable
          onPress={drawer.open}
          accessibilityRole="button"
          accessibilityLabel="Abrir menu"
          accessibilityHint="Abre o menu de navegação"
          hitSlop={6}
          style={styles.menuBtn}
        >
          <AppText style={styles.menuIcon}>☰</AppText>
        </Pressable>
        {trailing ?? <View />}
      </View>

      <View style={styles.text}>
        {eyebrow ? (
          <AppText variant="label" color={colors.textOnDarkMuted} style={styles.eyebrow}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="heroTitle">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color={colors.textOnDarkMuted} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  menuBtn: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIcon: { fontSize: 20, color: '#FFFFFF', fontWeight: '700', lineHeight: 22 },
  text: { gap: 3 },
  eyebrow: { letterSpacing: 0.4 },
  subtitle: { marginTop: 2, maxWidth: '94%' },
});
