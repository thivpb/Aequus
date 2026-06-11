import AsyncStorage from '@react-native-async-storage/async-storage';

import { resolvePersisted } from './migration';
import { PersistedSnapshot, sanitizeSnapshot } from './sanitize';

export type { PersistedSnapshot } from './sanitize';

/**
 * Persistência LOCAL (apenas neste dispositivo, sem backend).
 *
 * Snapshot único em JSON (v2) com tudo que precisa sobreviver a um reload:
 * registros, configurações, alertas, cooldowns, perfil, lembretes, eventos,
 * dispositivos conhecidos, última sync e histórico de sync.
 *
 * NÃO persistimos estados transitórios (scanning/connecting/syncing), a flag
 * `busy`, leituras cruas nem erros transitórios — eles se reconstroem em runtime.
 *
 * Migração v1→v2: ao detectar apenas o v1, ele é sanitizado, **regravado já em
 * v2** e o v1 é **removido** — tudo de forma silenciosa (nunca trava a UI).
 */
const STORAGE_KEY_V2 = 'aequus_state_v2';
const STORAGE_KEY_V1 = 'aequus_state_v1';

export interface LoadOutcome {
  snapshot: Partial<PersistedSnapshot> | null;
  migratedFromV1: boolean;
}

/** Lê, migra (v1→v2) e valida o snapshot salvo. */
export async function loadPersistedDetailed(): Promise<LoadOutcome> {
  try {
    const rawV2 = await AsyncStorage.getItem(STORAGE_KEY_V2);
    const rawV1 = rawV2 ? null : await AsyncStorage.getItem(STORAGE_KEY_V1);
    const { snapshot, migratedFromV1 } = resolvePersisted(rawV2, rawV1);

    if (migratedFromV1 && snapshot) {
      // Grava imediatamente em v2 e remove o v1 (migração definitiva).
      await AsyncStorage.setItem(STORAGE_KEY_V2, JSON.stringify(snapshot));
      await AsyncStorage.removeItem(STORAGE_KEY_V1);
    }
    return { snapshot, migratedFromV1 };
  } catch {
    return { snapshot: null, migratedFromV1: false };
  }
}

/** Atalho compatível: retorna apenas o snapshot. */
export async function loadPersisted(): Promise<Partial<PersistedSnapshot> | null> {
  return (await loadPersistedDetailed()).snapshot;
}

/** Salva o snapshot atual (sempre em v2). Silencioso em caso de erro. */
export async function savePersisted(snapshot: PersistedSnapshot): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY_V2, JSON.stringify(sanitizeSnapshot(snapshot)));
  } catch {
    // Ignora falhas de escrita (ex.: armazenamento cheio) sem quebrar o app.
  }
}

/** Limpa todos os dados locais persistidos (v1 e v2). */
export async function clearPersisted(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([STORAGE_KEY_V2, STORAGE_KEY_V1]);
  } catch {
    // no-op
  }
}
