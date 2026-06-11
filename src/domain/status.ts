import { AppAlert, AlertCategory, AlertTone, DayStatusLevel, LiveVitals } from '@/types';
import type { Tone } from '@/components/StatusPill';

/**
 * Regras de DOMÍNIO do Aequus — propositalmente educativas e seguras.
 *
 * Nada aqui faz julgamento clínico, sugere dose ou diagnostica. As funções
 * apenas descrevem se a pessoa está mantendo a ROTINA de registros e produzem
 * lembretes gentis. Status possíveis:
 *   on_track  -> registros do dia em dia
 *   attention -> existe um lembrete de rotina em aberto
 *   idle      -> ainda sem registros hoje
 */

export const DAY_STATUS_META: Record<
  DayStatusLevel,
  { label: string; sub: string; tone: Tone; icon: string }
> = {
  on_track: {
    label: 'Acompanhamento em dia',
    sub: 'Seus registros de hoje estão anotados. Continuar assim ajuda a enxergar padrões.',
    tone: 'success',
    icon: '✓',
  },
  attention: {
    label: 'Um lembrete pendente',
    sub: 'Há um lembrete de rotina aguardando você. Toque para ver os detalhes.',
    tone: 'warning',
    icon: '!',
  },
  idle: {
    label: 'Vamos começar o dia',
    sub: 'Você ainda não registrou nada hoje. Que tal anotar sua primeira aplicação?',
    tone: 'info',
    icon: '○',
  },
};

export function computeDayStatus(params: {
  entriesToday: number;
  hasOpenWarning: boolean;
}): DayStatusLevel {
  if (params.hasOpenWarning) return 'attention';
  if (params.entriesToday > 0) return 'on_track';
  return 'idle';
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Evolui os sinais simulados de forma DETERMINÍSTICA (sem `Math.random`),
 * guiada por um contador `step` que cresce a cada tick. Mantém o app "vivo" e,
 * ao mesmo tempo, previsível e testável — o mesmo `step` produz o mesmo
 * resultado.
 */
export function tickVitals(v: LiveVitals, step: number): LiveVitals {
  const wave = (period: number, amp: number) =>
    Math.round(Math.sin((step / period) * Math.PI * 2) * amp);
  // Passos do dia são MONOTÔNICOS: só podem permanecer iguais ou aumentar
  // (uma pessoa não "desanda" passos). O incremento é sempre não-negativo.
  const stepIncrement = Math.max(0, 18 + wave(8, 18)); // 0..36, nunca negativo
  return {
    heartRate: clamp(64 + wave(12, 6), 58, 78),
    sleepHours: v.sleepHours,
    steps: clamp(v.steps + stepIncrement, 0, 40000),
    spo2: clamp(97 + wave(20, 1), 95, 99),
    lastSyncMinutes: step % 5 === 0 ? 0 : v.lastSyncMinutes + 1,
  };
}

/**
 * Sequência (em dias) de registros CONSECUTIVOS terminando no dia mais recente
 * do histórico. Função PURA — pronta para substituir um valor fixo de streak.
 */
export function computeCareStreak(entries: { takenAt: string }[]): number {
  if (entries.length === 0) return 0;
  // Dia LOCAL (mesma regra de utils/toISODate): um registro de 22:10 conta no
  // dia em que a pessoa o fez, não no dia UTC.
  const localDay = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const days = [...new Set(entries.map((e) => localDay(e.takenAt)))].sort((a, b) =>
    a < b ? 1 : -1
  );
  let streak = 1;
  for (let i = 1; i < days.length; i += 1) {
    const prev = new Date(`${days[i - 1]}T00:00:00`).getTime();
    const cur = new Date(`${days[i]}T00:00:00`).getTime();
    if (Math.round((prev - cur) / 86_400_000) === 1) streak += 1;
    else break;
  }
  return streak;
}

let alertSeq = 0;
/**
 * Gera um id de alerta GLOBALMENTE único. Inclui o timestamp para não colidir
 * com alertas persistidos após um reload (o contador sozinho reinicia em zero a
 * cada carregamento e geraria ids repetidos, fazendo "marcar como lido" afetar
 * o alerta errado). O contador apenas desempata ids criados no mesmo instante.
 */
function nextAlertId(now: Date): string {
  alertSeq += 1;
  return `a-${now.getTime()}-${alertSeq}`;
}

function timeLabel(now: Date): string {
  return `Hoje, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

/** Janela padrão de cooldown: não repetir o mesmo lembrete por 3 horas. */
export const ALERT_COOLDOWN_MS = 1000 * 60 * 60 * 3;

function hasOpen(alerts: AppAlert[], title: string): boolean {
  return alerts.some((a) => a.title === title && !a.resolved);
}

function inCooldown(cooldowns: Record<string, string> | undefined, title: string, now: Date): boolean {
  const last = cooldowns?.[title];
  if (!last) return false;
  return now.getTime() - new Date(last).getTime() < ALERT_COOLDOWN_MS;
}

function build(
  tone: AlertTone,
  icon: string,
  title: string,
  message: string,
  now: Date,
  category: AlertCategory = 'routine'
): AppAlert {
  return {
    id: nextAlertId(now),
    tone,
    icon,
    title,
    message,
    time: timeLabel(now),
    read: false,
    resolved: false,
    createdAt: now.toISOString(),
    category,
    priority: 'normal',
  };
}

/** Cooldown mais curto para eventos de dispositivo (evita spam de sync). */
export const DEVICE_ALERT_COOLDOWN_MS = 1000 * 60 * 10;

/**
 * Alerta informativo de sincronização bem-sucedida (categoria 'device').
 * Educativo e de rotina — nunca clínico.
 */
export function makeDeviceSyncAlert(insulinAdded: number, now: Date = new Date()): AppAlert {
  const msg =
    insulinAdded > 0
      ? `Sincronização concluída. ${insulinAdded} ${insulinAdded === 1 ? 'registro foi adicionado' : 'registros foram adicionados'} ao seu histórico.`
      : 'Sincronização concluída. Nenhuma nova aplicação foi encontrada.';
  return build('success', '📶', 'Sincronização concluída', msg, now, 'device');
}

/** Alerta informativo de erro de conexão/sincronização (categoria 'device'). */
export function makeDeviceErrorAlert(error: string, now: Date = new Date()): AppAlert {
  return build('warning', '📵', 'Problema com o dispositivo', error, now, 'device');
}

/**
 * Pode gerar um lembrete de ROTINA, com base no estado simulado. Todos os
 * textos são genéricos e seguros — nunca falam de dose ou diagnóstico.
 */
export function makeContextualReminder(params: {
  entriesToday: number;
  vitals: LiveVitals;
  alerts: AppAlert[];
  cooldowns?: Record<string, string>;
  now?: Date;
}): AppAlert | null {
  const { entriesToday, vitals, alerts, cooldowns, now = new Date() } = params;

  // Bloqueia se já há um alerta aberto com o mesmo título OU se ainda está
  // dentro da janela de cooldown (evita duplicados e repetição).
  const blocked = (title: string) => hasOpen(alerts, title) || inCooldown(cooldowns, title, now);

  if (entriesToday === 0 && !blocked('Registro do dia')) {
    return build(
      'warning',
      '💉',
      'Registro do dia',
      'Você ainda não registrou insulina hoje. Quando aplicar, lembre-se de anotar aqui.',
      now
    );
  }

  if (vitals.sleepHours > 0 && vitals.sleepHours < 6 && !blocked('Anote seu sono')) {
    return build(
      'info',
      '😴',
      'Anote seu sono',
      'Registrar como você dormiu ajuda a dar contexto à sua rotina ao longo da semana.',
      now
    );
  }

  if (vitals.steps < 1500 && !blocked('Movimento do dia')) {
    return build(
      'info',
      '👟',
      'Movimento do dia',
      'Sua movimentação está baixa hoje. Um intervalo para caminhar pode fazer bem à rotina.',
      now
    );
  }

  return null;
}
