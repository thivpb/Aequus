import { createContext, useContext } from 'react';

interface DrawerControls {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const DrawerContext = createContext<DrawerControls>({
  isOpen: false,
  open: () => undefined,
  close: () => undefined,
});

export const DrawerProvider = DrawerContext.Provider;

/** Controla a gaveta de navegação lateral (abrir/fechar). */
export function useDrawer(): DrawerControls {
  return useContext(DrawerContext);
}
