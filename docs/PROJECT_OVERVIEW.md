# Aequus — Visão Geral do Projeto

Aequus é um **protótipo funcional** de aplicativo mobile para apoiar pessoas que usam
insulina no acompanhamento de suas aplicações e na compreensão de como elas se relacionam
com alimentação, rotina e sinais gerais de saúde.

> ⚠️ **Aviso importante:** o Aequus é uma ferramenta **educativa e de acompanhamento**.
> Ele **não substitui** orientação, diagnóstico ou prescrição de profissionais de saúde, e
> **nunca indica doses de insulina**. Veja [MEDICAL_DISCLAIMER.md](./MEDICAL_DISCLAIMER.md).

## Stack

- **React Native + Expo** (prototipagem mobile rápida)
- **TypeScript** estrito
- **React Navigation** (abas internas + gaveta lateral)
- **Context + reducer** para estado global, com **AsyncStorage** para persistência local
- **Dados mockados** como seed (sem backend nesta fase)

## Arquitetura em camadas

```
UI (screens + components)
        │  usa
        ▼
state (AppContext + reducer + selectors)  ← persistência local (storage)
        │  deriva regras de
        ▼
domain (status, devices)        services (bluetooth, devices)
        │  descreve                    │  contrato + mock adapter
        ▼                              ▼
types (modelo central)          features + data (seed)   utils (puro)
```

Princípios:

1. **Regras de domínio puras** (`src/domain`) — sem React, sem UI, fáceis de testar.
2. **Derivação via selectors** (`src/state/selectors.ts`) — o Provider fica enxuto.
3. **Dispositivos atrás de um contrato** (`src/services/bluetooth`) — troca-se o mock por
   BLE real sem tocar no resto do app.
4. **Origem dos dados explícita** (`source: 'manual' | 'device' | 'mock'`).
5. **Simulação determinística** — sem `Math.random` espalhado; o estado "vivo" é previsível.

## Estrutura de pastas (ranqueada por importância)

### Rank A — núcleo essencial
```
App.tsx                       # Entrada: SafeArea + AppProvider + navegação
src/types/                    # Modelo central de dados do domínio
src/state/                    # Estado global
  ├── AppContext.tsx          #   Provider + hook useApp (enxuto)
  ├── appReducer.ts           #   Reducer puro + estado + ações
  ├── selectors.ts            #   Derivações puras e testáveis
  └── storage.ts              #   Persistência local (AsyncStorage) + validação
src/domain/                   # Regras de domínio (puras)
  ├── status.ts               #   Status do dia, lembretes, simulação determinística
  └── devices/                #   Tipos de dispositivos/conexão/leitura
src/navigation/               # Navegador raiz, gaveta e tipos de rota
src/screens/                  # Telas do app
```

### Rank B — componentes e utilitários importantes
```
src/components/               # Componentes reutilizáveis de UI
src/features/                 # Acesso/derivação por domínio (insulin, health, …)
src/services/                 # Integrações desacopladas
  ├── bluetooth/              #   Contrato BluetoothAdapter + MockBluetoothAdapter
  └── devices/                #   DeviceService + mappers (leitura → InsulinEntry)
src/utils/                    # Funções puras (datas, estatística, insulina)
src/theme/                    # Cores, tipografia, espaçamentos
```

### Rank C — dados mockados/seed
```
src/data/                     # Seeds: perfil, insulina, refeições, saúde, clima, pet
```

### Rank D — documentação e config
```
docs/                         # Esta documentação
README.md, app.json, tsconfig.json, babel.config.js, index.ts
```

### Rank E — candidatos a revisão/remoção futura
- `src/state/storage.ts → clearPersisted` — pronto, mas ainda sem botão de "apagar dados".
- `src/services/*` (adapters/serviços) — infraestrutura pronta, ainda **não** ligada à UI.
- `src/data/*` — substituível por estado real/import de dispositivos quando houver.

## Funcionalidades atuais (protótipo)

- **Dashboard** com visão geral viva do dia (abre direto, sem landing page).
- **Registro de insulina** funcional (criar/editar/excluir, com validação), persistido localmente.
- **Termômetro visual** de insulina (azul = pouca, vermelho = muita).
- **Pet virtual** que reflete a **constância dos registros** (não a saúde clínica).
- **Resumo de saúde e rotina** com sinais simulados ao vivo, tendências e histórico.
- **Perfil/preferências** com acessibilidade e privacidade (somente neste dispositivo).
- **Lembretes de rotina** gerados por regras seguras (nunca sobre dose).

## Camada de dispositivos / Bluetooth (integrada — mock)

A integração Bluetooth **ainda não usa hardware**, mas já está **ligada ao estado global** e
exposta na UI como simulação técnica:

- `src/domain/devices` — tipos: `DeviceConnectionStatus`, `ConnectedDevice`, `DeviceReading`,
  `DeviceSyncResult`, `DeviceSyncRecord`, `DeviceConnectionState`, `DeviceCapability`.
- `src/services/bluetooth/BluetoothAdapter.ts` — **contrato** que a UI/estado consomem.
- `src/services/bluetooth/MockBluetoothAdapter.ts` — implementação **determinística** que
  simula `disconnected → scanning → connecting → connected → syncing → error`, bateria, sinal
  e `lastSyncAt`.
- `src/services/devices/DeviceService.ts` — orquestra um adapter e mapeia leituras para o
  modelo do app (`deviceReadingToInsulinEntry`).

**Integração ao estado:** o `AppContext` expõe `scanDevices`, `connectDevice`,
`disconnectDevice`, `syncDevice` e `clearDeviceError`, com **trava anti-corrida** e `subscribe`
ao serviço (fonte de verdade do status). O `appReducer` guarda `deviceConnection`,
`knownDevices`, `deviceReadings`, `deviceSyncHistory`, `deviceLastError` e `deviceBusy`. Cada
sincronização converte leituras de caneta em `InsulinEntry` (`source: 'mock'` hoje, `'device'`
no futuro), **deduplicando por id de leitura**, registra um `DeviceSyncRecord` e emite um alerta
de categoria `device` (com cooldown anti-spam).

**UI:** `src/components/DeviceManagerCard.tsx`, na seção "Dispositivos" do `ProfileScreen`,
permite buscar/conectar/sincronizar/desconectar e ver bateria/sinal/última sync/erros — sempre
rotulado como simulação.

## Persistência local (v2)

`src/state/storage.ts` grava um snapshot único em AsyncStorage sob `aequus_state_v2`, com
**migração automática** a partir de `aequus_state_v1`. A sanitização vive em
`src/state/sanitize.ts` (pura/testável): valida datas ISO, `units`, `source`, `confidence`,
`deviceId`, capacidades de dispositivo, alertas e dispositivos; descarta dados quebrados sem
travar o app. Persistimos insulina, settings, alertas, cooldowns, dispositivos conhecidos,
último dispositivo, última sync e histórico de sync. **Não** persistimos estados transitórios,
`busy`, leituras cruas nem erros transitórios.

**Boot da conexão:** após um reload o app **não** restaura o estado "conectado" — o adaptador
(fonte de verdade) sempre inicia desconectado, como um dispositivo BLE real exigiria. O último
dispositivo é restaurado como **conhecido** (reconectar em um toque) e a última sincronização é
preservada. Isso evita uma "conexão fantasma" incoerente entre a UI e o serviço de dispositivos.

**Migração v1→v2:** a leitura é resolvida por `src/state/migration.ts` (`resolvePersisted`, pura/
testável). Se só existir o v1, ele é sanitizado, **regravado imediatamente em v2** e o **v1 é
removido**. JSON inválido nunca trava — vira estado vazio.

## Robustez local-first

- **Apagar dados locais** (`resetLocalData` → `clearPersisted` + `RESET_LOCAL_DATA`): deixa o app
  em estado **limpo** (sem registros/alertas/lembretes/dispositivos e perfil neutro), `demoMode:false`.
- **Restaurar dados de demonstração** (`restoreDemo` → `RESTORE_DEMO_DATA`): recria todos os seeds
  (registros `source:'mock'`, alertas, perfil, lembretes e dispositivo conhecido) e persiste. Ambos
  com confirmação na UI; apagar nunca impede restaurar depois.
- **Soft delete**: `DELETE_INSULIN` marca `deletedAt`; selectors e histórico ignoram excluídos;
  `RESTORE_INSULIN` desfaz. `UNDO_LAST_INSULIN` continua removendo o recém-criado de vez.
- **Snooze real**: `SNOOZE` define `snoozedUntil` (não resolve); `selectVisibleAlerts` esconde até
  vencer. Diferencia **lido**, **resolvido** e **adiado**.
- **Event log** (`state.eventLog`, limite 100): registra criação/edição/exclusão/restauração,
  sync, erros, migração, reset e adiamentos — base da auditoria local.
- **Auditoria** ("Saúde dos dados" no Perfil) via `selectAuditCounts` + `src/constants/version.ts`.
- **Exportação/relatório** (`src/state/report.ts`): texto + JSON como primeiro backup manual.
- **Importação validada** (`src/state/importData.ts`): valida lote JSON com a sanitização.
- **Erro centralizado** (`toAppError`) com categorias storage/device/validation/unknown.
- **Dedup de leituras por chave composta** (`deviceReadingKey`) e **guardas de transição**
  (`canStartOperation`) na máquina de estados de dispositivo.

Para ativar BLE real no futuro: implementar um `BlePlxAdapter` (sobre `react-native-ble-plx`)
que satisfaça `BluetoothAdapter` e trocar a instância padrão em `src/services/bluetooth/index.ts`.
Nada mais no app precisa mudar.

## Princípios de design

1. **Segurança em primeiro lugar:** nenhuma recomendação clínica; avisos visíveis.
2. **Visual claro:** cores neutras de fundo, escala azul→vermelho para o termômetro.
3. **Fácil de expandir:** camadas isoladas, dados de seed trocáveis por estado/dispositivo real.
4. **Código testável:** funções puras, selectors e adapters isolados.

## Testabilidade

O projeto usa **Vitest** (`npm test`) para a lógica pura — funções isoladas de React/RN.
Cobertura atual: **76 testes** em 9 arquivos:

- `src/state/appReducer.test.ts` — reducer (insulina, dispositivos, dedupe composto, snooze, soft delete, reset/demo).
- `src/state/selectors.test.ts` — resumos, origem, métricas, soft delete, alertas visíveis (snooze-aware).
- `src/state/sanitize.test.ts` — validação reforçada (ISO estrito, clamps, limites, coerência device).
- `src/state/migration.test.ts` — migração v1→v2 (`resolvePersisted`).
- `src/state/importData.test.ts` — importação JSON validada.
- `src/domain/status.test.ts` — status do dia, streak, tick determinístico, cooldown, alertas de device.
- `src/domain/devices/devices.test.ts` — `deviceReadingKey` e guardas de transição.
- `src/services/bluetooth/MockBluetoothAdapter.test.ts` — máquina de estados de conexão/sync.
- `src/services/devices/mappers.test.ts` — `DeviceReading → InsulinEntry`.

A config (`vitest.config.mjs`) roda em Node com alias `@ → src`. Próximos alvos: `src/utils/insulin.ts`
e testes de componentes com React Testing Library. Os hooks em `src/features/*` são uma fina camada de
leitura sobre seeds (`src/data`) — perfil e insulina já vêm do estado/persistência; saúde/nutrição
permanecem seed até existir fonte real.

## Como rodar

Veja o [README.md](../README.md) na raiz do projeto.
