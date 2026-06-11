import { UserProfile } from '@/types';

/** Perfil de exemplo usado enquanto não há backend/autenticação. */
export const mockProfile: UserProfile = {
  id: 'user-001',
  name: 'Alex Souza',
  avatarEmoji: '🧑‍💻',
  diabetesType: 'Tipo 1',
  birthDate: '1996-04-12',
  heightCm: 174,
  weightKg: 70,
  insulinUnitLabel: 'UI',
  createdAt: '2026-01-10T09:00:00.000Z',
};
