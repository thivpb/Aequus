import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, radius, shadow, spacing } from '@/theme';
import { useApp } from '@/state/AppContext';
import { RootTabParamList } from '@/navigation/types';

import { AppText } from './AppText';
import { SafetyNotice } from './SafetyNotice';

interface DrawerItem {
  name: keyof RootTabParamList;
  label: string;
  icon: string;
  hint: string;
}

const ITEMS: DrawerItem[] = [
  { name: 'Dashboard', label: 'Início', icon: '🏠', hint: 'Visão geral do dia' },
  { name: 'Insulina', label: 'Insulina', icon: '💉', hint: 'Registrar aplicação' },
  { name: 'Termometro', label: 'Escala', icon: '🌡️', hint: 'Escala visual de insulina' },
  { name: 'Alimentacao', label: 'Alimentação', icon: '🍽️', hint: 'Refeições e carboidratos' },
  { name: 'Pet', label: 'Pet', icon: '🦊', hint: 'Sua rotina e constância' },
  { name: 'Saude', label: 'Saúde', icon: '❤️', hint: 'Painel de sinais' },
  { name: 'Perfil', label: 'Perfil', icon: '👤', hint: 'Configurações e acessibilidade' },
];

const PANEL_WIDTH = 296;

interface SideDrawerProps {
  open: boolean;
  active: keyof RootTabParamList;
  onClose: () => void;
  onNavigate: (name: keyof RootTabParamList) => void;
}

/** Gaveta de navegação lateral renderizada dentro da tela do app. */
export function SideDrawer({ open, active, onClose, onNavigate }: SideDrawerProps) {
  const insets = useSafeAreaInsets();
  const { unreadCount, state, profile } = useApp();
  const reduceMotion = state.settings.reduceMotion;

  const [mounted, setMounted] = useState(open);
  const progress = useRef(new Animated.Value(open ? 1 : 0)).current;

  useEffect(() => {
    if (open) {
      setMounted(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: reduceMotion ? 0 : 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else if (mounted) {
      Animated.timing(progress, {
        toValue: 0,
        duration: reduceMotion ? 0 : 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [open, reduceMotion, mounted, progress]);

  if (!mounted) return null;

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-(PANEL_WIDTH + 24), 0] });
  const backdropOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar menu"
          accessibilityHint="Toque para fechar o menu de navegação"
        />
      </Animated.View>

      <Animated.View
        style={[styles.panel, { width: PANEL_WIDTH, paddingTop: insets.top + spacing.lg, transform: [{ translateX }] }]}
        accessibilityViewIsModal
      >
        {/* Cabeçalho da marca */}
        <View style={styles.header}>
          <LinearGradient colors={[...colors.gradients.brand]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logo}>
            <AppText style={styles.logoText}>A</AppText>
          </LinearGradient>
          <View style={styles.brandText}>
            <AppText variant="subtitle">Aequus</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {profile.name.split(' ')[0]} · acompanhamento
            </AppText>
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar menu"
            hitSlop={8}
            style={styles.closeBtn}
          >
            <AppText style={styles.closeIcon}>✕</AppText>
          </Pressable>
        </View>

        {/* Itens */}
        <View style={styles.nav}>
          {ITEMS.map((item) => {
            const isActive = item.name === active;
            const badge = item.name === 'Dashboard' && unreadCount > 0 ? unreadCount : undefined;
            return (
              <Pressable
                key={item.name}
                onPress={() => onNavigate(item.name)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={`${item.label}. ${item.hint}`}
                accessibilityHint="Abre esta seção e fecha o menu"
                style={[styles.item, isActive && styles.itemActive]}
              >
                <View style={[styles.itemIcon, isActive && styles.itemIconActive]}>
                  <AppText style={styles.itemIconText}>{item.icon}</AppText>
                </View>
                <View style={styles.itemText}>
                  <AppText variant="bodyStrong" color={isActive ? colors.primaryBright : colors.textPrimary}>
                    {item.label}
                  </AppText>
                  <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
                    {item.hint}
                  </AppText>
                </View>
                {badge ? (
                  <View style={styles.badge}>
                    <AppText style={styles.badgeText}>{badge}</AppText>
                  </View>
                ) : null}
                {isActive ? <View style={styles.activeBar} /> : null}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.footer}>
          <SafetyNotice text="Ferramenta educativa de acompanhamento. Não substitui orientação médica nem sugere doses." />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)' },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.backgroundElevated,
    borderRightWidth: 1,
    borderColor: colors.borderStrong,
    borderTopRightRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    ...shadow.raised,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.xs, paddingBottom: spacing.lg },
  logo: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  brandText: { flex: 1, gap: 1 },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: { fontSize: 15, color: colors.textSecondary, fontWeight: '700' },
  nav: { gap: spacing.xs },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    minHeight: 60,
    overflow: 'hidden',
  },
  itemActive: { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primaryBorder },
  itemIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIconActive: { backgroundColor: 'rgba(99,102,241,0.18)', borderColor: colors.primaryBorder },
  itemIconText: { fontSize: 19 },
  itemText: { flex: 1, gap: 1 },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 10,
    bottom: 10,
    width: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: colors.primary,
  },
  footer: { marginTop: 'auto', paddingTop: spacing.lg },
});
