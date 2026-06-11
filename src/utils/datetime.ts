/** Helpers de data/hora simples, sem dependências externas. */

/** Formata um ISO datetime como "08/06 07:30". */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month} ${hh}:${mm}`;
}

/** Formata só o horário como "07:30". */
export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * Retorna a data ISO (YYYY-MM-DD) de um datetime, no FUSO LOCAL.
 * Importante para agrupar registros por dia conforme o relógio da pessoa
 * (um registro de 22:10 pertence ao dia em que foi feito, não ao dia UTC).
 */
export function toISODate(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Data por extenso curta em pt-BR, ex.: "Segunda-feira, 8 de junho". */
export function formatLongDate(date: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  } catch {
    return formatDateTime(date.toISOString());
  }
}

/** Saudação humana conforme a hora do dia. */
export function greetingForHour(hour: number = new Date().getHours()): string {
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

/** Tempo relativo aproximado e amigável, ex.: "há 2 h", "ontem". */
export function relativeFromNow(iso: string, now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  const min = Math.round(diffMs / 60000);
  if (min < 1) return 'agora há pouco';
  if (min < 60) return `há ${min} min`;
  const hours = Math.round(min / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'ontem';
  return `há ${days} dias`;
}
