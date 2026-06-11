# Aequus — Modelo de Dados

Todos os tipos vivem em [`src/types/index.ts`](../src/types/index.ts). Eles descrevem apenas
**registros do usuário** — não contêm lógica de dosagem nem recomendação clínica.

## UserProfile

Perfil individual do usuário.

| Campo             | Tipo     | Notas                                    |
|-------------------|----------|------------------------------------------|
| `id`              | string   | Identificador único                      |
| `name`            | string   | Nome de exibição                         |
| `avatarEmoji`     | string   | Emoji usado como avatar                  |
| `diabetesType?`   | string   | Texto livre (ex.: "Tipo 1")              |
| `birthDate?`      | string   | Data ISO                                 |
| `heightCm?`       | number   | Altura em cm                             |
| `weightKg?`       | number   | Peso em kg                               |
| `insulinUnitLabel`| string   | Rótulo da unidade (ex.: "UI")            |
| `createdAt`       | string   | Datetime ISO de criação                  |

## InsulinEntry

Um registro de aplicação de insulina.

| Campo     | Tipo          | Notas                                            |
|-----------|---------------|--------------------------------------------------|
| `id`         | string              | Identificador                                          |
| `units`      | number              | Quantidade aplicada na unidade do perfil               |
| `type`       | `InsulinType`       | `rapid` \| `long` \| `mixed` \| `other`                |
| `takenAt`    | string              | Datetime ISO da aplicação                              |
| `note?`      | string              | Observação livre                                       |
| `source?`    | `DataSource`        | `manual` (digitado) \| `device` (futuro BLE) \| `mock` |
| `deviceId?`  | string              | Id do dispositivo de origem, se `source === 'device'`  |
| `syncedAt?`  | string              | Datetime ISO da sincronização (origem dispositivo)     |
| `confidence?`| `ReadingConfidence` | `user_confirmed` \| `device_reported` \| `estimated`   |
| `createdAt?` | string              | Datetime ISO de criação (auditoria)                    |
| `updatedAt?` | string              | Datetime ISO da última edição (auditoria)              |
| `deletedAt?` | string              | Datetime ISO de exclusão (**soft delete**: oculto de resumos/histórico) |

Os campos de origem são **opcionais e retrocompatíveis**: quando ausentes, o registro é tratado
como manual. O reducer marca registros criados na tela como `manual` + `user_confirmed`; os
seeds em `src/data` usam `mock`.

### Origem dos dados (tipos auxiliares)

| Tipo                | Valores                                              | Uso                        |
|---------------------|------------------------------------------------------|----------------------------|
| `DataSource`        | `manual` \| `device` \| `mock`                       | De onde o dado veio        |
| `ReadingConfidence` | `user_confirmed` \| `device_reported` \| `estimated` | Quão confiável é a leitura |

## MealEntry

Um registro de alimentação.

| Campo        | Tipo       | Notas                                         |
|--------------|------------|-----------------------------------------------|
| `id`         | string     | Identificador                                 |
| `description`| string     | Descrição da refeição                         |
| `mealType`   | `MealType` | `breakfast` \| `lunch` \| `dinner` \| `snack` |
| `carbsGrams?`| number     | Estimativa de carboidratos (g)                |
| `eatenAt`    | string     | Datetime ISO                                  |

## HealthMetrics

Amostra diária de sinais gerais de rotina.

| Campo                | Tipo   | Notas                       |
|----------------------|--------|-----------------------------|
| `date`               | string | Data ISO (YYYY-MM-DD)       |
| `restingHeartRateBpm?`| number| FC de repouso (bpm)         |
| `sleepHours?`        | number | Horas de sono               |
| `steps?`             | number | Passos no dia               |

## WeatherData

Clima/ambiente de um dia.

| Campo             | Tipo    | Notas                                                |
|-------------------|---------|------------------------------------------------------|
| `date`            | string  | Data ISO                                             |
| `temperatureC`    | number  | Temperatura em °C                                    |
| `humidityPercent` | number  | Umidade relativa (%)                                 |
| `condition`       | enum    | `sunny`\|`cloudy`\|`rainy`\|`stormy`\|`snowy`        |
| `locationLabel?`  | string  | Rótulo da localização                                |

## PetState

Estado do pet virtual (estilo Tamagotchi).

| Campo       | Tipo      | Notas                                                          |
|-------------|-----------|----------------------------------------------------------------|
| `name`      | string    | Nome do pet                                                    |
| `species`   | string    | Espécie/estilo                                                 |
| `careLevel` | number    | 0–100, reflete a **constância dos registros** (não a saúde)    |
| `mood`      | `PetMood` | `happy`\|`content`\|`sleepy`\|`concerned`                      |
| `message`   | string    | Mensagem amigável — **nunca** recomendação médica              |

## AppAlert

Alerta/lembrete **educativo** (rotina/segurança) — nunca clínico.

| Campo          | Tipo            | Notas                                                       |
|----------------|-----------------|-------------------------------------------------------------|
| `id`           | string          | Identificador                                               |
| `tone`         | `AlertTone`     | `info` \| `success` \| `warning`                            |
| `icon`         | string          | Emoji                                                       |
| `title`        | string          | Título curto (também usado como chave de cooldown)          |
| `message`      | string          | Texto do alerta                                             |
| `time`         | string          | Rótulo já formatado                                         |
| `read`         | boolean         | Lido?                                                       |
| `resolved`     | boolean         | Concluído/encerrado?                                        |
| `createdAt`    | string          | Datetime ISO                                                |
| `category?`    | `AlertCategory` | `routine` \| `system` \| `device` \| `accessibility`       |
| `priority?`    | `AlertPriority` | `low` \| `normal` \| `high`                                 |
| `snoozedUntil?`| string          | Adiado até (ISO), quando aplicável                          |

## Tipos auxiliares

- `InsulinType`, `MealType`, `PetMood` — uniões de strings.
- `InsulinLevel` — `low`\|`mediumLow`\|`medium`\|`mediumHigh`\|`high`, usado **somente** para a
  cor do termômetro visual.

## Modelo de dispositivos (preparação Bluetooth)

Em [`src/domain/devices/types.ts`](../src/domain/devices/types.ts). Independente de UI e de BLE.

### ConnectedDevice

| Campo            | Tipo                 | Notas                                   |
|------------------|----------------------|-----------------------------------------|
| `id`             | string               | Identificador do dispositivo            |
| `name`           | string               | Nome de exibição                        |
| `model?`         | string               | Modelo                                  |
| `capabilities`   | `DeviceCapability[]` | O que reporta (ex.: `insulin_pen`)      |
| `batteryLevel?`  | number               | Bateria em % (0–100)                    |
| `signalStrength?`| number               | Sinal em % (0–100)                      |
| `firmware?`      | string               | Versão de firmware                      |
| `lastSyncAt?`    | string \| null       | Última sincronização (ISO)              |

### DeviceReading

| Campo        | Tipo                | Notas                                     |
|--------------|---------------------|-------------------------------------------|
| `id`         | string              | Identificador da leitura                  |
| `deviceId`   | string              | Dispositivo de origem                     |
| `capability` | `DeviceCapability`  | Tipo de medição                           |
| `value`      | number              | Valor bruto                               |
| `unit`       | string              | Unidade (ex.: `UI`, `mg/dL`, `bpm`)       |
| `takenAt`    | string              | Datetime ISO                              |
| `source`     | `DataSource`        | `mock` hoje, `device` no futuro real      |
| `confidence?`| `ReadingConfidence` | Confiança da leitura                      |

### DeviceConnectionState

`status` (`DeviceConnectionStatus`: `disconnected` \| `scanning` \| `connecting` \| `connected`
\| `syncing` \| `error`), `device` (`ConnectedDevice | null`), `lastSyncAt` (`string | null`) e
`error` (`string | null`).

### DeviceSyncResult

`ok` (boolean), `deviceId`, `syncedAt` (ISO), `readings` (`DeviceReading[]`) e `error?`.

### DeviceSyncRecord

Resumo **leve e persistível** de uma sincronização (guardado em `deviceSyncHistory`):
`id`, `deviceId`, `deviceName?`, `syncedAt` (ISO), `ok` (boolean), `readingsCount`,
`insulinAdded` (quantos `InsulinEntry` foram adicionados) e `error?`.

## Modelos auxiliares (v0.3)

- **`AppSettings`** ganhou `demoMode: boolean` (dados de demonstração vs. dados reais).
- **`Reminder`**: `id`, `title`, `type` (`insulin|meal|review|custom`), `timeLabel`, `enabled`,
  `createdAt`, `updatedAt` — lembretes configuráveis persistidos (sem notificação nativa).
- **`AppEvent`**: `id`, `type` (criação/edição/exclusão/restauração, sync, erro, migração, reset,
  adiamento…), `message`, `createdAt`, `metadata?` — log interno (limite 100) para auditoria.
- **`BluetoothPermissionStatus`**: `unknown|granted|denied|unavailable` (mockado, futuro BLE).
- **`AppError`**: `category` (`storage|device|validation|unknown`) + `userMessage` + `technical?`.

## Persistência (v2)

Snapshot único em AsyncStorage (`aequus_state_v2`, **migra de `aequus_state_v1` e remove o v1**).
Inclui: `insulinEntries`, `settings`, `alerts`, `alertCooldowns`, `knownDevices`,
`connectedDevice`, `deviceLastSyncAt`, `deviceSyncHistory`, `profile`, `reminders` e `eventLog`.
A validação (`src/state/sanitize.ts`, testada) aplica ISO estrito, clamps (bateria/sinal 0–100),
limites de texto (note/title/message), coerência de origem (`source:'device'` exige `deviceId`) e
descarta itens malformados. Estados transitórios (conexão em andamento, `busy`, leituras cruas)
**não** são persistidos. A leitura/migração pura fica em `src/state/migration.ts`.

## Fonte dos dados

Nesta fase os dados vêm de [`src/data/`](../src/data) (seeds) e do estado global em
`src/state` (registros vivos, persistidos localmente). As funções em `src/features/*`
encapsulam o acesso. A futura origem `device` entra pelo `DeviceService`
(`src/services/devices`), que mapeia `DeviceReading` → `InsulinEntry` sem alterar as telas.
