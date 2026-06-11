import { PetState } from '@/types';

/**
 * Estado inicial do pet virtual.
 *
 * As mensagens do pet são SEMPRE educativas/motivacionais e nunca contêm
 * recomendações médicas (nada de "aplique X unidades").
 */
export const mockPet: PetState = {
  name: 'Lumo',
  species: 'fox',
  careLevel: 72,
  mood: 'content',
  message: 'Que bom te ver por aqui! Registrar seus dados com constância ajuda você a enxergar padrões. 🦊',
};
