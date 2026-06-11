import { mockPet } from '@/data';
import { PetState } from '@/types';

/**
 * Feature do pet virtual.
 *
 * Regra importante: as mensagens do pet são sempre educativas/motivacionais e
 * nunca contêm recomendação médica. A mensagem atual vive em `mockPet`.
 */
export function getPet(): PetState {
  return mockPet;
}
