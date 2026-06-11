import { describe, expect, it } from 'vitest';

import { importInsulinEntries } from './importData';

describe('importInsulinEntries', () => {
  it('importa um array válido', () => {
    const r = importInsulinEntries([
      { id: 'a', units: 6, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z' },
      { id: 'b', units: 4, type: 'long', takenAt: '2026-06-08T22:00:00.000Z' },
    ]);
    expect(r.valid).toHaveLength(2);
    expect(r.errors).toHaveLength(0);
  });

  it('aceita string JSON e separa válidos de inválidos', () => {
    const json = JSON.stringify([
      { id: 'a', units: 6, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z' },
      { id: 'b', units: -1, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z' },
    ]);
    const r = importInsulinEntries(json);
    expect(r.valid).toHaveLength(1);
    expect(r.errors).toHaveLength(1);
  });

  it('aceita um backup com insulinEntries', () => {
    const r = importInsulinEntries({ insulinEntries: [{ id: 'a', units: 6, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z' }] });
    expect(r.valid).toHaveLength(1);
  });

  it('reporta JSON inválido', () => {
    expect(importInsulinEntries('{quebrado').errors[0]).toContain('JSON inválido');
  });

  it('reporta formato não reconhecido', () => {
    expect(importInsulinEntries({ foo: 1 }).errors[0]).toContain('Formato');
  });
});
