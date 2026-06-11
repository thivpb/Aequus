/**
 * Paleta de cores do Aequus — tema ESCURO atmosférico, identidade "Índigo + Âmbar".
 *
 * Saímos do "fundo branco de mockup" para um ambiente escuro com camadas: um
 * navy índigo profundo no fundo, superfícies elevadas levemente translúcidas e
 * acentos índigo (marca) + âmbar (calor). Estados sempre têm cor sólida (texto/
 * ícone), versão "soft" (fundo escuro tingido) e borda — para badges, alertas e
 * cartões consistentes e legíveis no escuro.
 *
 * A escala "insulin" é usada pelo termômetro visual (azul = pouca, vermelho =
 * muita). É apenas uma representação VISUAL relativa dos registros do usuário,
 * nunca um julgamento médico.
 */
export const colors = {
  // Marca — índigo
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  primaryDeep: '#4338CA',
  primaryBright: '#A5B4FC', // texto/realce sobre superfícies escuras
  primarySoft: '#1E2440',
  primaryBorder: '#39406B',

  // Acento — âmbar/dourado
  accent: '#FBBF24',
  accentDark: '#F59E0B',
  accentSoft: '#2C2614',
  accentBorder: '#4D4018',

  // Secundária — céu/ciano
  secondary: '#38BDF8',
  secondaryDark: '#0EA5E9',
  secondarySoft: '#0E2436',
  secondaryBorder: '#1E4866',

  // Fundos em camadas (do mais fundo ao mais alto)
  background: '#0B0F1E',
  backgroundDeep: '#070A14',
  backgroundElevated: '#121829',
  surface: '#161D31',
  surfaceAlt: '#1C2438',
  surfaceSoft: '#1C2438',
  surfaceSunken: '#0F1525',
  elevated: '#1B2236',
  border: '#262F47',
  borderStrong: '#3A4568',

  // Estados de controle
  disabled: '#2A3147',
  disabledText: '#5B6684',
  focus: '#8B93F8',

  // Texto
  textPrimary: '#F4F6FC',
  textSecondary: '#B6BFD8',
  textMuted: '#7E89A6',
  textOnPrimary: '#FFFFFF',
  // Texto sobre superfícies escuras / gradientes da marca
  textOnDark: '#FFFFFF',
  textOnDarkMuted: 'rgba(255,255,255,0.76)',
  textOnDarkFaint: 'rgba(255,255,255,0.58)',

  // Estados — sólido (bright) / soft (fundo escuro) / borda
  success: '#34D399',
  successSoft: '#10271E',
  successBorder: '#1E4D3A',

  warning: '#FBBF24',
  warningSoft: '#2C2614',
  warningBorder: '#4D4018',

  danger: '#F87171',
  dangerSoft: '#2C1719',
  dangerBorder: '#5A2A2D',

  info: '#60A5FA',
  infoSoft: '#122236',
  infoBorder: '#1F3E63',

  // Neutro para pílulas/badges sem semântica
  neutralSoft: '#1C2438',
  neutralBorder: '#2E3852',

  // Escala do termômetro de insulina (baixo -> alto)
  insulin: {
    low: '#60A5FA', // azul
    mediumLow: '#22D3EE', // ciano
    medium: '#34D399', // verde
    mediumHigh: '#FBBF24', // âmbar
    high: '#F87171', // vermelho
  },

  /** Gradientes reutilizáveis (arrays para expo-linear-gradient). */
  gradients: {
    brand: ['#4338CA', '#4F46E5', '#6366F1'],
    brandSoft: ['#312E81', '#4F46E5'],
    amber: ['#F59E0B', '#FBBF24'],
    pet: ['#6D28D9', '#7C3AED', '#A855F7'],
    health: ['#0E7490', '#0EA5E9'],
    night: ['#1E1B4B', '#312E81'],
    insulin: ['#60A5FA', '#22D3EE', '#34D399', '#FBBF24', '#F87171'],
    sheen: ['rgba(99,102,241,0.16)', 'rgba(99,102,241,0)'],
  },
} as const;

export type AppColors = typeof colors;
