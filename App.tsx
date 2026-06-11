import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MobileFrame } from '@/components';
import { AppProvider } from '@/state/AppContext';
import { RootNavigator } from '@/navigation/RootNavigator';

/**
 * Ponto de entrada do app Aequus.
 *
 * Aequus é uma ferramenta EDUCATIVA e de ACOMPANHAMENTO. Não substitui
 * orientação médica, não recomenda dose e não diagnostica.
 * Veja docs/MEDICAL_DISCLAIMER.md.
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppProvider>
        <MobileFrame>
          <RootNavigator />
        </MobileFrame>
      </AppProvider>
    </SafeAreaProvider>
  );
}
