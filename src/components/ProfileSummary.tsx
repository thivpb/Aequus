import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, radius, spacing } from '@/theme';
import { UserProfile } from '@/types';

import { AppText } from './AppText';
import { Card } from './Card';
import { StatTile } from './StatTile';
import { StatusPill } from './StatusPill';

interface ProfileSummaryProps {
  profile: UserProfile;
}

/** Calcula a idade aproximada a partir da data de nascimento (ISO). */
function ageFromBirthDate(birthDate?: string): number | null {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age;
}

/** Resumo do perfil individual do usuário (cabeçalho do perfil). */
export function ProfileSummary({ profile }: ProfileSummaryProps) {
  const age = ageFromBirthDate(profile.birthDate);

  return (
    <Card>
      <View style={styles.header}>
        <LinearGradient
          colors={[...colors.gradients.brand]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatar}
        >
          <AppText style={styles.emoji}>{profile.avatarEmoji}</AppText>
        </LinearGradient>
        <View style={styles.info}>
          <AppText variant="subtitle">{profile.name}</AppText>
          <View style={styles.tags}>
            {profile.diabetesType ? (
              <StatusPill tone="primary" label={`Diabetes ${profile.diabetesType}`} />
            ) : null}
            {age != null ? <StatusPill tone="neutral" label={`${age} anos`} /> : null}
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatTile icon="📏" label="Altura" value={profile.heightCm ? String(profile.heightCm) : '—'} unit={profile.heightCm ? 'cm' : undefined} />
        <StatTile icon="⚖️" label="Peso" value={profile.weightKg ? String(profile.weightKg) : '—'} unit={profile.weightKg ? 'kg' : undefined} />
        <StatTile icon="💧" label="Unidade" value={profile.insulinUnitLabel} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 30 },
  info: { flex: 1, gap: spacing.xs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
