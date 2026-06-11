# Aequus — Roadmap

Planejamento incremental. A etapa atual entrega apenas a **fundação + mockup funcional**.

## ✅ Etapa 0 — Fundação (concluída)

- Estrutura de pastas por features.
- Tema visual (cores, tipografia, espaçamentos, bordas).
- Tipos TypeScript do domínio.
- Dados mockados (perfil, insulina, refeições, saúde, clima, pet).
- Componentes reutilizáveis.
- Telas iniciais mockadas + navegação por abas.
- Documentação base e aviso médico.

## ✅ Etapa 1 — Interatividade local (concluída)

- Estado global com Context + reducer (`src/state`).
- Persistência local com AsyncStorage, **com validação** do snapshot ao carregar.
- Formulário real de registro de insulina (criar/editar/excluir + validação + desfazer).
- Selectors puros para derivações e simulação **determinística** de sinais ao vivo.
- Origem dos dados modelada (`source: 'manual' | 'device' | 'mock'`).

## ✅ Etapa 1.5 — Dispositivos integrados ao estado (mock) (concluída)

- `DeviceService` ligado ao **estado global** via `AppContext` (`scanDevices`, `connectDevice`,
  `disconnectDevice`, `syncDevice`, `clearDeviceError`) com `subscribe` e trava anti-corrida.
- Estado de dispositivos no reducer (`deviceConnection`, `knownDevices`, `deviceReadings`,
  `deviceSyncHistory`, `deviceLastError`, `deviceBusy`) com **dedupe** de leituras → `InsulinEntry`.
- **Seção de dispositivos** (mock) no Perfil: buscar/conectar/sincronizar/desconectar, bateria,
  sinal, última sync e erros.
- Persistência **v2** (migra de v1) com sanitização robusta; alertas de categoria `device` com cooldown.
- Origem dos registros (`manual`/`mock`/`device`) visível e filtrável no histórico.
- **Testes** (Vitest): reducer, selectors, status, sanitize, MockBluetoothAdapter, mappers.

## ✅ Etapa 1.7 — Robustez local-first (concluída)

- Migração de storage **v1→v2 imediata** (resolver puro + apaga o v1) com sanitização reforçada.
- **Apagar dados locais** (`RESET_LOCAL_DATA`, estado limpo) e **restaurar demo** (`RESTORE_DEMO_DATA`), ambos com confirmação.
- **Snooze real** de alertas (`snoozedUntil`); selectors escondem adiados até vencer (lido ≠ resolvido ≠ adiado).
- **Soft delete** de registros (`deletedAt`) com restauração; resumos ignoram excluídos.
- **Event log** interno (auditoria, limite 100) e seção **"Saúde dos dados"** no Perfil.
- **Perfil editável** persistido (nome, tipo, unidade) e **lembretes configuráveis** persistidos.
- **Exportação/relatório local** (texto + JSON) como primeiro backup; **importação JSON validada** (utilitário).
- Device flow: **histórico de sync**, **reconectar** ao último, **dedupe por chave composta**, guardas de transição, permissão BT mockada.
- **Versionamento interno** (`src/constants/version.ts`) e erro centralizado (`toAppError`).
- Testes ampliados (Vitest): 76 testes.

## 🔜 Etapa 1.6 — Bluetooth real (BLE)

Falta apenas o hardware:

1. Instalar `react-native-ble-plx` (requer dev client / build nativa — não roda no Expo Go).
2. Implementar um `BlePlxAdapter` que satisfaça `BluetoothAdapter` e trocar a instância padrão
   em `src/services/bluetooth/index.ts`. **Nada mais no app precisa mudar.**
3. Permissões nativas (Bluetooth/localização) em `app.json` e fluxo de consentimento.
4. Mapear características BLE reais → `DeviceReading` (estender `mappers.ts`).

## 🔜 Etapa 2 — Padrões e visualizações

- Gráficos de tendência (insulina ao longo do tempo, sono, passos).
- Médias por período (dia/semana/mês) e correlações **descritivas** (não prescritivas).
- Melhorias no termômetro (escala configurável pelo usuário).

## 🔜 Etapa 3 — Pet virtual evoluído

- Estados do pet derivados da constância dos registros.
- Animações simples e novas mensagens educativas/motivacionais.
- Sistema de conquistas (sem gamificação de saúde sensível).

## 🔜 Etapa 4 — Integrações de saúde

- Importar passos, FC e sono de Apple Health / Google Fit.
- Clima/umidade via API de geolocalização.

## 🔜 Etapa 5 — Backend e contas

- Autenticação e perfis reais.
- Sincronização em nuvem e backup.
- Exportação de dados (CSV/PDF) para compartilhar com a equipe de saúde.

## Itens sempre presentes (não-funcionais)

- Reforçar avisos de que o app não substitui orientação médica.
- Acessibilidade (contraste, tamanho de fonte, leitores de tela).
- Testes automatizados conforme a lógica cresce.
