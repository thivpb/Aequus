import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, radius, spacing } from '@/theme';
import { PetMood, PetState } from '@/types';

import { AppText } from './AppText';
import { Card } from './Card';
import { ProgressRing } from './ProgressRing';
import { StatusPill, Tone } from './StatusPill';

interface PetCardProps {
  pet: PetState;
  /** Esconde o balão de mensagem (quando a tela já mostra em outro lugar). */
  hideMessage?: boolean;
}

const MOOD_META: Record<PetMood, { emoji: string; label: string; tone: Tone }> = {
  happy: { emoji: '😄', label: 'Radiante', tone: 'success' },
  content: { emoji: '🙂', label: 'Tranquilo', tone: 'primary' },
  sleepy: { emoji: '😴', label: 'Soneca', tone: 'neutral' },
  concerned: { emoji: '🥺', label: 'Sentindo sua falta', tone: 'warning' },
};

const SPECIES_EMOJI: Record<string, string> = {
  fox: '🦊',
  blob: '🫧',
  cat: '🐱',
};

/**
 * Card do pet virtual (estilo Tamagotchi).
 * O pet reage à constância dos cuidados e dá mensagens amigáveis/educativas —
 * nunca recomendações médicas.
 */
export function PetCard({ pet, hideMessage }: PetCardProps) {
  const mood = MOOD_META[pet.mood];
  const speciesEmoji = SPECIES_EMOJI[pet.species] ?? '🦊';
  const ringGradient: readonly [string, string] =
    pet.careLevel >= 70
      ? [colors.success, '#34D399']
      : pet.careLevel >= 40
        ? [colors.primary, '#818CF8']
        : [colors.warning, colors.accent];

  return (
    <Card noPadding style={styles.card}>
      <View style={styles.body}>
        <View style={styles.header}>
          <LinearGradient
            colors={[...colors.gradients.pet]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}
          >
            <AppText style={styles.emoji}>{speciesEmoji}</AppText>
          </LinearGradient>
          <View style={styles.headerText}>
            <AppText variant="subtitle">{pet.name}</AppText>
            <StatusPill tone={mood.tone} icon={mood.emoji} label={mood.label} />
          </View>
          <ProgressRing value={pet.careLevel} size={66} thickness={8} gradient={ringGradient}>
            <AppText variant="metricSm" style={styles.ringValue}>
              {pet.careLevel}
            </AppText>
            <AppText variant="label" style={styles.ringUnit}>
              cuidado
            </AppText>
          </ProgressRing>
        </View>

        {!hideMessage ? (
          <View style={styles.bubble}>
            <AppText style={styles.quote}>“</AppText>
            <AppText variant="body" color={colors.textSecondary} style={styles.bubbleText}>
              {pet.message}
            </AppText>
          </View>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  body: { padding: spacing.lg, gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 30 },
  headerText: { flex: 1, gap: spacing.xs, alignItems: 'flex-start' },
  ringValue: { fontSize: 18, lineHeight: 20 },
  ringUnit: { fontSize: 9, lineHeight: 11, letterSpacing: 0.2 },
  bubble: {
    flexDirection: 'row',
    gap: spacing.xs,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    borderTopLeftRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  quote: { fontSize: 22, lineHeight: 22, color: colors.primary, fontWeight: '800' },
  bubbleText: { flex: 1 },
});
