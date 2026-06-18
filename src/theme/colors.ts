/**
 * Paleta de cores do Aequus — tema CLARO clínico, identidade "Azul médico + Água".
 *
 * Estética healthtech: base clara (off-white levemente azulado), superfícies
 * brancas, azul clínico como cor de marca e um verde-água como secundária.
 * Os cabeçalhos (heros) usam gradientes azul/teal de tom médio para que o texto
 * branco mantenha bom contraste, enquanto o restante do app fica claro e limpo.
 *
 * Cada estado (success/warning/danger/info) tem cor sólida (texto/ícone), versão
 * "soft" (fundo claro tingido) e borda — para badges, alertas e cartões
 * consistentes e legíveis.
 *
 * A escala "insulin" é usada pelo termômetro visual (azul = pouca, vermelho =
 * muita). É apenas uma representação VISUAL relativa dos registros do usuário,
 * nunca um julgamento médico.
 */
export const colors = {
  // Marca — azul clínico
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryDeep: '#1E40AF',
  primaryBright: '#1D4ED8', // texto/realce de marca sobre superfícies claras
  primarySoft: '#E8F2FF',
  primaryBorder: '#C7DDFB',

  // Acento — âmbar suave (destaques quentes pontuais)
  accent: '#D97706',
  accentDark: '#B45309',
  accentSoft: '#FDF1DD',
  accentBorder: '#F5DCB0',

  // Secundária — verde/água médico
  secondary: '#0E9F8E',
  secondaryDark: '#0F766E',
  secondarySoft: '#E3F6F3',
  secondaryBorder: '#BCE7E1',

  // Fundos em camadas (do mais fundo ao mais alto)
  background: '#F4F8FB',
  backgroundDeep: '#EAF1F6',
  backgroundElevated: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F6FA',
  surfaceSoft: '#F1F6FA',
  surfaceSunken: '#E8EFF4',
  elevated: '#FFFFFF',
  border: '#E2E8F0',
  borderStrong: '#CBD8E3',

  // Estados de controle
  disabled: '#E5EAF0',
  disabledText: '#9AA7B5',
  focus: '#2563EB',

  // Texto
  textPrimary: '#1F2937',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  textOnPrimary: '#FFFFFF',
  // Texto sobre gradientes da marca (heros)
  textOnDark: '#FFFFFF',
  textOnDarkMuted: 'rgba(255,255,255,0.86)',
  textOnDarkFaint: 'rgba(255,255,255,0.70)',

  // Estados — sólido / soft (fundo claro tingido) / borda
  success: '#15803D',
  successSoft: '#E7F6EC',
  successBorder: '#BBE6C7',

  warning: '#B45309',
  warningSoft: '#FBF0DD',
  warningBorder: '#F3DCAE',

  danger: '#DC2626',
  dangerSoft: '#FCE9E9',
  dangerBorder: '#F6C9C9',

  info: '#0284C7',
  infoSoft: '#E2F2FC',
  infoBorder: '#BEE2F5',

  // Neutro para pílulas/badges sem semântica
  neutralSoft: '#EEF3F7',
  neutralBorder: '#DDE7EE',

  // Escala do termômetro de insulina (baixo -> alto)
  insulin: {
    low: '#3B82F6', // azul
    mediumLow: '#0EA5E9', // ciano
    medium: '#16A34A', // verde
    mediumHigh: '#D97706', // âmbar
    high: '#DC2626', // vermelho
  },

  /**
   * Gradientes reutilizáveis (arrays para expo-linear-gradient).
   * Tons médios o suficiente para manter texto branco legível nos heros.
   */
  gradients: {
    brand: ['#1D4ED8', '#2563EB', '#3B82F6'],
    brandSoft: ['#2563EB', '#3B82F6'],
    amber: ['#D97706', '#F59E0B'],
    pet: ['#0F766E', '#0E9F8E', '#14B8A6'],
    health: ['#0F766E', '#129B8B'],
    night: ['#1E3A8A', '#2563EB'],
    insulin: ['#3B82F6', '#0EA5E9', '#16A34A', '#D97706', '#DC2626'],
    sheen: ['rgba(37,99,235,0.10)', 'rgba(37,99,235,0)'],
  },
} as const;

export type AppColors = typeof colors;
