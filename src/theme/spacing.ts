/** Escala de espaçamento (múltiplos de 4) usada em paddings/margens. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 44,
} as const;

/** Raios de borda padrão. */
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  xxl: 28,
  pill: 999,
} as const;

/**
 * Elevações reutilizáveis. `card` é a sombra padrão; `raised` é usada em
 * elementos de destaque (herói, FAB), `subtle` em superfícies internas e
 * `brand`/`accent` dão um halo colorido sob heros e botões principais.
 */
export const shadow = {
  subtle: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 2,
  },
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 24,
    elevation: 6,
  },
  raised: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.4,
    shadowRadius: 34,
    elevation: 12,
  },
  /** Halo índigo sob heros / botões primários. */
  brand: {
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.45,
    shadowRadius: 26,
    elevation: 10,
  },
  /** Halo âmbar sob destaques quentes. */
  accent: {
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 9,
  },
} as const;
