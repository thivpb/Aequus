# Aequus 🩸🦊

Protótipo funcional de app mobile para **registrar aplicações de insulina** e entender como
elas se relacionam com **alimentação, rotina e sinais gerais de saúde**.

> ⚠️ **Aequus é uma ferramenta educativa e de acompanhamento. Não substitui orientação médica
> e nunca indica doses de insulina.** Veja [docs/MEDICAL_DISCLAIMER.md](./docs/MEDICAL_DISCLAIMER.md).

## Stack

React Native · Expo · TypeScript · React Navigation · estado global (Context + reducer) ·
persistência local (AsyncStorage) · dados mockados como seed (sem backend).

A arquitetura interna (camadas, estado, selectors e a camada de dispositivos/Bluetooth pronta
para o futuro) está documentada em [docs/PROJECT_OVERVIEW.md](./docs/PROJECT_OVERVIEW.md).

## Pré-requisitos

- [Node.js](https://nodejs.org) 18+ e npm
- App **Expo Go** no celular (iOS/Android) **ou** um emulador
- Opcional: `npm install -g expo-cli` (o `npx expo` também funciona)

## Como rodar

```bash
# 1. Instale as dependências
npm install

# 2. Inicie o servidor de desenvolvimento
npm start

# 3. Abra o app
#    - Escaneie o QR Code com o Expo Go (celular), ou
#    - Pressione "i" (iOS Simulator) / "a" (Android Emulator) / "w" (web)
```

Outros atalhos:

```bash
npm run ios        # abre no simulador iOS
npm run android    # abre no emulador Android
npm run web        # abre no navegador
npm run typecheck  # checagem de tipos (tsc --noEmit)
npm test           # testes unitários das funções puras (Vitest)
```

A navegação é feita por uma **gaveta lateral** (botão de menu no topo), não por barra inferior.
O **Perfil** inclui uma seção de **Dispositivos (simulação)** que prepara a futura conexão
Bluetooth — buscar, conectar, sincronizar e ver leituras viram registros com origem rastreável.

## Telas disponíveis

O app abre **direto no Dashboard** (sem landing page). As abas são:

| Aba         | Tela                  | O que mostra                                              |
|-------------|-----------------------|----------------------------------------------------------|
| 🏠 Dashboard | `DashboardScreen`     | Visão geral do dia: insulina, pet, saúde, alimentação    |
| 💉 Insulina  | `InsulinEntryScreen`  | Registro (mock) de quantidade e tipo + histórico         |
| 🌡️ Termômetro| `ThermometerScreen`   | Escala visual azul→vermelho da insulina aplicada         |
| 🦊 Pet       | `PetScreen`           | Pet virtual com mensagens amigáveis e seguras            |
| ❤️ Saúde     | `HealthSummaryScreen` | Sono, passos, FC, clima e umidade                        |
| 👤 Perfil    | `ProfileScreen`       | Perfil individual do usuário                             |

## Estrutura

Veja [docs/PROJECT_OVERVIEW.md](./docs/PROJECT_OVERVIEW.md) para o detalhamento de pastas, e
[docs/DATA_MODEL.md](./docs/DATA_MODEL.md) para os tipos de dados.

## Próximos passos

Veja o [docs/ROADMAP.md](./docs/ROADMAP.md).
