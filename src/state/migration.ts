import { PersistedSnapshot, sanitizeSnapshot } from './sanitize';

/**
 * Resolução PURA da persistência (sem AsyncStorage), para ser testável.
 *
 * Regras:
 *  - se houver v2, usa-o;
 *  - senão, se houver v1, migra (sanitiza e marca `migratedFromV1`);
 *  - JSON inválido nunca trava: vira `null`.
 */
export interface LoadResult {
  snapshot: Partial<PersistedSnapshot> | null;
  migratedFromV1: boolean;
}

function safeParse(raw: string | null): unknown | undefined {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function resolvePersisted(rawV2: string | null, rawV1: string | null): LoadResult {
  const v2 = safeParse(rawV2);
  if (v2 !== undefined) return { snapshot: sanitizeSnapshot(v2), migratedFromV1: false };

  const v1 = safeParse(rawV1);
  if (v1 !== undefined) return { snapshot: sanitizeSnapshot(v1), migratedFromV1: true };

  return { snapshot: null, migratedFromV1: false };
}
