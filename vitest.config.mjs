import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// Config em JS (.mjs) para não entrar no typecheck do app. Testa só funções
// puras em ambiente node (sem React Native).
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
