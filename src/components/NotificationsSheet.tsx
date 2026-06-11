import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/theme';
import { useApp } from '@/state/AppContext';

import { AlertItem } from './AlertItem';
import { AppText } from './AppText';
import { EmptyState } from './EmptyState';
import { SectionHeader } from './SectionHeader';

interface NotificationsSheetProps {
  visible: boolean;
  onClose: () => void;
}

/** Folha (modal) com lembretes e alertas educativos do app. */
export function NotificationsSheet({ visible, onClose }: NotificationsSheetProps) {
  const { activeAlerts, unreadCount, markRead, resolve, snooze, markAllRead } = useApp();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Fechar lembretes"
      />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.grabber} />
        <SectionHeader
          title="Lembretes e alertas"
          icon="🔔"
          iconTone="warning"
          subtitle={`${unreadCount} não lidos · rotina e segurança`}
          actionLabel={unreadCount > 0 ? 'Ler tudo' : undefined}
          onActionPress={markAllRead}
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {activeAlerts.length === 0 ? (
            <EmptyState icon="✨" title="Tudo em dia" message="Você não tem lembretes pendentes agora." />
          ) : (
            activeAlerts.map((a) => (
              <AlertItem key={a.id} alert={a} onMarkRead={markRead} onResolve={resolve} onSnooze={snooze} />
            ))
          )}
        </ScrollView>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={styles.closeBtn}
        >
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
  grabber: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.borderStrong,
    marginBottom: spacing.sm,
  },
  list: { gap: spacing.sm, paddingVertical: spacing.sm },
  closeBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
