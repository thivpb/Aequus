import { ReactNode } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, shadow } from '@/theme';

import { AppText } from './AppText';

interface MobileFrameProps {
  children: ReactNode;
}

/**
 * Compõe a experiência mobile-first.
 * No nativo, ocupa a tela inteira. Na web, centraliza o app dentro de um
 * "telefone" sobre um fundo atmosférico — sem nenhum conteúdo fora da tela.
 */
export function MobileFrame({ children }: MobileFrameProps) {
  const { width, height } = useWindowDimensions();

  if (Platform.OS !== 'web') {
    return <View style={styles.native}>{children}</View>;
  }

  const phoneWidth = Math.min(width - 32, 430);
  const phoneHeight = Math.min(height - 36, 920);

  return (
    <View style={styles.webRoot}>
      {/* Fundo atmosférico (apenas decorativo, sem conteúdo) */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <LinearGradient colors={[colors.backgroundDeep, colors.background]} style={StyleSheet.absoluteFill} />
        <View style={[styles.glow, styles.glowIndigo]} />
        <View style={[styles.glow, styles.glowAmber]} />
        <View style={[styles.glow, styles.glowCyan]} />
      </View>

      <View style={styles.stage}>
        <View style={[styles.phone, { width: phoneWidth, height: phoneHeight }]}>
          {children}
          {/* Status bar fictícia (realismo) */}
          <View style={styles.statusBar} pointerEvents="none">
            <AppText variant="label" color={colors.textOnDarkMuted} style={styles.statusText}>
              {clock()}
            </AppText>
            <AppText variant="label" color={colors.textOnDarkMuted} style={styles.statusText}>
              5G · BLE · 88%
            </AppText>
          </View>
        </View>
      </View>
    </View>
  );
}

function clock(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  native: { flex: 1, backgroundColor: colors.background },
  webRoot: { flex: 1, backgroundColor: colors.backgroundDeep },
  glow: { position: 'absolute', borderRadius: 9999, opacity: 0.45 },
  glowIndigo: { width: 520, height: 520, backgroundColor: 'rgba(79,70,229,0.20)', top: -120, left: -60 },
  glowAmber: { width: 360, height: 360, backgroundColor: 'rgba(245,158,11,0.10)', top: 60, right: -40 },
  glowCyan: { width: 460, height: 460, backgroundColor: 'rgba(14,165,233,0.12)', bottom: -160, right: 40 },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  phone: {
    backgroundColor: colors.background,
    borderRadius: 38,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    overflow: 'hidden',
    ...shadow.raised,
  },
  statusBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    zIndex: 50,
  },
  statusText: { fontSize: 11 },
});
