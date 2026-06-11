import { mockProfile } from '@/data';
import { UserProfile } from '@/types';

/** Feature de perfil. Retorna o perfil mockado por enquanto. */
export function getProfile(): UserProfile {
  return mockProfile;
}
