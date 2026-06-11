/**
 * Tipos centrais do domínio do Aequus.
 *
 * Lembrete: nenhum destes tipos carrega lógica de dosagem ou recomendação
 * médica. Eles apenas descrevem REGISTROS feitos pelo usuário.
 */

/**
 * Origem de um dado registrado no app.
 *   manual  -> digitado pela pessoa
 *   device  -> recebido de um dispositivo real (ex.: caneta/sensor via Bluetooth)
 *   mock    -> dado de exemplo/seed do protótipo
 *
 * Hoje todos os registros são `manual` ou `mock`. O valor `device` já existe
 * para que a futura integração Bluetooth não precise alterar este tipo.
 */
export type DataSource = 'manual' | 'device' | 'mock';

/**
 * Confiança/proveniência de uma leitura.
 *   user_confirmed  -> a pessoa confirmou o valor
 *   device_reported -> o dispositivo reportou diretamente
 *   estimated       -> estimado/derivado (ex.: média)
 */
export type ReadingConfidence = 'user_confirmed' | 'device_reported' | 'estimated';

/** Tipo de insulina aplicada (rótulo livre definido pelo usuário). */
export type InsulinType = 'rapid' | 'long' | 'mixed' | 'other';

/** Momento aproximado da refeição. */
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

/** Perfil individual do usuário. */
export interface UserProfile {
  id: string;
  name: string;
  avatarEmoji: string;
  /** Tipo de diabetes informado pelo usuário (texto livre, opcional). */
  diabetesType?: string;
  birthDate?: string; // ISO date
  heightCm?: number;
  weightKg?: number;
  /** Unidade preferida para exibir insulina. */
  insulinUnitLabel: string; // ex.: "UI"
  createdAt: string; // ISO datetime
}

/** Um registro de aplicação de insulina. */
export interface InsulinEntry {
  id: string;
  /** Quantidade aplicada, na unidade do perfil (ex.: unidades internacionais). */
  units: number;
  type: InsulinType;
  takenAt: string; // ISO datetime
  /** Observação livre opcional do usuário. */
  note?: string;
  /**
   * Origem do registro. Opcional por compatibilidade; quando ausente,
   * trata-se de um registro manual. Preenchido para diferenciar dados
   * digitados, de exemplo (seed) e, no futuro, vindos de dispositivo.
   */
  source?: DataSource;
  /** Id do dispositivo de origem, quando `source === 'device'`. */
  deviceId?: string;
  /** Quando o registro foi sincronizado a partir de um dispositivo (ISO). */
  syncedAt?: string;
  /** Confiança/proveniência do valor. */
  confidence?: ReadingConfidence;
  /** Quando o registro foi criado no app (ISO). Auditoria. */
  createdAt?: string;
  /** Última edição do registro (ISO). Auditoria. */
  updatedAt?: string;
  /**
   * Quando o registro foi excluído (ISO). SOFT DELETE: registros com `deletedAt`
   * são ocultados do histórico e dos resumos, mas permanecem para auditoria e
   * possível restauração.
   */
  deletedAt?: string;
}

/** Um registro de alimentação. */
export interface MealEntry {
  id: string;
  description: string;
  mealType: MealType;
  /** Estimativa de carboidratos informada pelo usuário (gramas), opcional. */
  carbsGrams?: number;
  eatenAt: string; // ISO datetime
}

/**
 * Item de uma base/biblioteca de alimentos de referência (seed). Serve para
 * adicionar refeições rapidamente com uma estimativa de carboidratos — apenas
 * referência, sem julgamento clínico nem recomendação de dose.
 */
export interface FoodItem {
  id: string;
  name: string;
  /** Carboidratos estimados por porção (gramas). */
  carbsGrams: number;
  mealType: MealType;
}

/** Amostra pontual de sinais gerais de saúde/rotina. */
export interface HealthMetrics {
  date: string; // ISO date (YYYY-MM-DD)
  restingHeartRateBpm?: number;
  sleepHours?: number;
  steps?: number;
}

/** Dados de clima/ambiente associados a um dia. */
export interface WeatherData {
  date: string; // ISO date
  temperatureC: number;
  humidityPercent: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy';
  locationLabel?: string;
}

/** Humor/estado do pet virtual. */
export type PetMood = 'happy' | 'content' | 'sleepy' | 'concerned';

/** Estado do pet virtual (estilo Tamagotchi). */
export interface PetState {
  name: string;
  species: string; // ex.: "fox", "blob"
  /** 0-100. Reflete a consistência dos registros, não a saúde do usuário. */
  careLevel: number;
  mood: PetMood;
  /** Mensagem amigável atual. Nunca contém recomendação médica. */
  message: string;
}

/** Faixas do termômetro visual de insulina. */
export type InsulinLevel = 'low' | 'mediumLow' | 'medium' | 'mediumHigh' | 'high';

/** Tom de um alerta/lembrete. Nunca representa risco clínico. */
export type AlertTone = 'info' | 'success' | 'warning';

/**
 * Categoria do alerta (para agrupar/priorizar sem misturar assuntos):
 *   routine       -> lembretes de rotina de registro
 *   system        -> avisos do próprio app
 *   device        -> eventos de dispositivo (conexão, sync)
 *   accessibility -> dicas de acessibilidade
 */
export type AlertCategory = 'routine' | 'system' | 'device' | 'accessibility';

/** Prioridade do alerta (ordenação/realce). Nunca implica urgência clínica. */
export type AlertPriority = 'low' | 'normal' | 'high';

/**
 * Alerta/lembrete educativo do app. São avisos de ROTINA e segurança
 * (ex.: "você ainda não registrou hoje") — jamais recomendação de dose ou
 * diagnóstico.
 */
export interface AppAlert {
  id: string;
  tone: AlertTone;
  icon: string;
  title: string;
  message: string;
  time: string; // rótulo já formatado
  read: boolean;
  resolved: boolean;
  createdAt: string; // ISO datetime
  /** Categoria do alerta (padrão tratado como 'routine'). */
  category?: AlertCategory;
  /** Prioridade (padrão tratado como 'normal'). */
  priority?: AlertPriority;
  /** Adiado até este instante (ISO), quando aplicável. */
  snoozedUntil?: string;
}

/** Status geral do acompanhamento do dia (educativo, não clínico). */
export type DayStatusLevel = 'on_track' | 'attention' | 'idle';

/** Sinais gerais simulados que variam ao longo da sessão (não clínicos). */
export interface LiveVitals {
  heartRate: number;
  sleepHours: number;
  steps: number;
  spo2: number;
  lastSyncMinutes: number;
}

/** Preferências do usuário (sem backend — apenas neste dispositivo). */
export interface AppSettings {
  reminders: boolean;
  easyRead: boolean;
  reduceMotion: boolean;
  shareWithTeam: boolean;
  localOnly: boolean;
  /** Quando true, o app está com dados de demonstração (seed). */
  demoMode: boolean;
  /**
   * Meta diária de carboidratos (g), CONFIGURÁVEL pelo usuário. Usada apenas
   * como referência para contextualizar o total do dia — nunca como julgamento
   * clínico nem recomendação de dose.
   */
  carbTargetG: number;
}

/** Tipo de lembrete configurável de rotina (sem notificação nativa ainda). */
export type ReminderType = 'insulin' | 'meal' | 'review' | 'custom';

/** Lembrete configurável persistido localmente. */
export interface Reminder {
  id: string;
  title: string;
  type: ReminderType;
  /** Rótulo de horário (ex.: "07:30", "Após as refeições"). */
  timeLabel: string;
  enabled: boolean;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/** Tipos de evento do log interno de auditoria. */
export type AppEventType =
  | 'insulin_created'
  | 'insulin_updated'
  | 'insulin_deleted'
  | 'insulin_restored'
  | 'sync_started'
  | 'sync_completed'
  | 'device_error'
  | 'storage_migrated'
  | 'local_data_reset'
  | 'demo_reloaded'
  | 'alert_snoozed'
  | 'alert_resolved';

/** Evento do log interno (auditoria local). */
export interface AppEvent {
  id: string;
  type: AppEventType;
  message: string;
  createdAt: string; // ISO
  metadata?: Record<string, string | number | boolean | null>;
}

/**
 * Estado de permissão de Bluetooth. Modelado para o futuro BLE real; hoje é
 * mockado (concedido por padrão). Nenhuma API nativa é usada.
 */
export type BluetoothPermissionStatus = 'unknown' | 'granted' | 'denied' | 'unavailable';

/** Categoria de erro tratado de forma centralizada (`toAppError`). */
export type AppErrorCategory = 'storage' | 'device' | 'validation' | 'unknown';

/** Erro normalizado: mensagem segura ao usuário + detalhe técnico para log. */
export interface AppError {
  category: AppErrorCategory;
  /** Mensagem amigável e segura (sem detalhes técnicos sensíveis). */
  userMessage: string;
  /** Detalhe técnico opcional para log/diagnóstico. */
  technical?: string;
}
