/**
 * Versionamento interno centralizado. Usado na auditoria local, no relatório
 * exportado e na documentação. Atualize aqui ao evoluir o schema/persistência.
 */
export const VERSIONS = {
  /** Versão lógica do app/protótipo. */
  app: '0.3.0',
  /** Chave/formato do storage local (ver src/state/storage.ts). */
  storage: 'v2',
  /** Versão do schema de dados persistido (incrementar em mudanças incompatíveis). */
  schema: 2,
  /** Versão do adaptador Bluetooth mock. */
  mockDeviceAdapter: '1.0.0',
} as const;
