import { describe, expect, it } from 'vitest';

import { resolvePersisted } from './migration';

const validSnapshot = JSON.stringify({
  insulinEntries: [{ id: 'a', units: 6, type: 'rapid', takenAt: '2026-06-08T10:00:00.000Z' }],
});

describe('resolvePersisted (migração v1→v2)', () => {
  it('usa v2 quando presente, sem migrar', () => {
    const r = resolvePersisted(validSnapshot, null);
    expect(r.migratedFromV1).toBe(false);
    expect(r.snapshot?.insulinEntries).toHaveLength(1);
  });

  it('migra do v1 quando não há v2', () => {
    const r = resolvePersisted(null, validSnapshot);
    expect(r.migratedFromV1).toBe(true);
    expect(r.snapshot?.insulinEntries).toHaveLength(1);
  });

  it('prefere v2 mesmo que v1 exista', () => {
    const r = resolvePersisted('{"insulinEntries":[]}', validSnapshot);
    expect(r.migratedFromV1).toBe(false);
    expect(r.snapshot?.insulinEntries).toHaveLength(0);
  });

  it('retorna null quando não há nada', () => {
    expect(resolvePersisted(null, null)).toEqual({ snapshot: null, migratedFromV1: false });
  });

  it('não trava com JSON inválido', () => {
    expect(resolvePersisted('{quebrado', null)).toEqual({ snapshot: null, migratedFromV1: false });
  });
});
