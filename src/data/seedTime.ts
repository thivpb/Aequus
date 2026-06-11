/**
 * Helpers de data para os SEEDS de demonstração.
 *
 * Os dados mockados são gerados RELATIVOS ao momento em que o app abre, para
 * que o protótipo sempre conte uma história plausível: "hoje" tem registros de
 * hoje, "ontem" de ontem — em vez de datas fixas que envelhecem.
 */

/** ISO datetime de `daysAgo` dias atrás, no horário local `hour:minute`. */
export function daysAgoAt(daysAgo: number, hour: number, minute: number, now: Date = new Date()): string {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** Data ISO (YYYY-MM-DD) de `daysAgo` dias atrás (fuso local). */
export function daysAgoDate(daysAgo: number, now: Date = new Date()): string {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** O horário local `hour:minute` de HOJE já passou? */
export function hasPassedToday(hour: number, minute: number, now: Date = new Date()): boolean {
  return now.getHours() > hour || (now.getHours() === hour && now.getMinutes() >= minute);
}
