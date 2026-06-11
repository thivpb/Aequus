import { InsulinEntry } from '@/types';

import { cleanEntry } from './sanitize';

/** Resultado de uma importação em lote: o que é válido + o que falhou. */
export interface ImportResult {
  valid: InsulinEntry[];
  errors: string[];
}

/**
 * Importa um lote de registros a partir de JSON (string ou já parseado),
 * validando cada item com a mesma sanitização do storage. PURA e testável.
 *
 * Prepara backup/migração/integração externa: nada é gravado aqui — a função
 * apenas devolve os registros válidos e a lista de erros.
 */
export function importInsulinEntries(input: unknown): ImportResult {
  let data: unknown = input;
  if (typeof input === 'string') {
    try {
      data = JSON.parse(input);
    } catch {
      return { valid: [], errors: ['JSON inválido'] };
    }
  }

  // Aceita um array direto OU um relatório/backup com `insulinEntries`.
  const list = Array.isArray(data)
    ? data
    : data && typeof data === 'object' && Array.isArray((data as Record<string, unknown>).insulinEntries)
      ? ((data as Record<string, unknown>).insulinEntries as unknown[])
      : null;

  if (!list) return { valid: [], errors: ['Formato não reconhecido: esperado um array de registros.'] };

  const valid: InsulinEntry[] = [];
  const errors: string[] = [];
  list.forEach((item, i) => {
    const cleaned = cleanEntry(item);
    if (cleaned) valid.push(cleaned);
    else errors.push(`Registro #${i + 1} inválido e descartado.`);
  });

  return { valid, errors };
}
