import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/state/AppContext';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { SectionHeader } from './SectionHeader';

interface ReportSheetProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * Folha (modal) com o relatório local em texto. Serve como primeiro backup
 * manual: o conteúdo é selecionável para copiar. Sem dependência de clipboard.
 */
export function ReportSheet({ visible, onClose }: ReportSheetProps) {
  const { exportReportText } = useApp();
  const insets = useSafeAreaInsets();
  const text = visible ? exportReportText() : '';

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fechar relatório" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.grabber} />
        <SectionHeader title="Relatório local" icon="🧾" iconTone="primary" subtitle="Selecione o texto para copiar · backup manual" />
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <AppText variant="caption" color={colors.textSecondary} selectable style={styles.mono}>
            {text}
          </AppText>
        </ScrollView>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" style={styles.closeBtn}>
          <AppText variant="bodyStrong" color={colors.textOnPrimary}>
            Fechar
          </AppText>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '82%',
    backgroundColor: colors.backgroundElevated,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    borderTopWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  grabber: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong, marginBottom: spacing.sm },
  scroll: {
    backgroundColor: colors.surfaceSunken,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scrollContent: { padding: spacing.md },
  mono: { lineHeight: 18 },
  closeBtn: { backgroundColor: colors.primary, borderRadius: radius.lg, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
});
