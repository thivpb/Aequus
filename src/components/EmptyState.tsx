import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

interface EmptyStateProps {
  icon: string;
  title: string;
  message?: string;
}

/**
 * Estado vazio / informativo reutilizável. Também serve como "safety state"
 * para reforçar mensagens calmas e educativas quando não há dados.
 */
export function EmptyState({ icon, title, message }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <AppText style={styles.icon}>{icon}</AppText>
      </View>
      <AppText variant="bodyStrong" style={styles.title}>
        {title}
      </AppText>
      {message ? (
        <AppText variant="caption" style={styles.message}>
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  icon: { fontSize: 24 },
  title: { textAlign: 'center' },
  message: { textAlign: 'center', maxWidth: 260 },
});
