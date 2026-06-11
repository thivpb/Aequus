import { useState } from 'react';
import { NavigationContainer, DefaultTheme, useNavigationContainerRef } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';

import {
  DashboardScreen,
  HealthSummaryScreen,
  InsulinEntryScreen,
  NutritionScreen,
  PetScreen,
  ProfileScreen,
  ThermometerScreen,
} from '@/screens';
import { SideDrawer } from '@/components';
import { colors } from '@/theme';

import { DrawerProvider } from './DrawerContext';
import { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    primary: colors.primary,
  },
};

/**
 * Navegação raiz. Abre direto no Dashboard (sem landing).
 *
 * A barra inferior foi substituída por uma GAVETA lateral (SideDrawer) aberta
 * pelo botão de menu no topo de cada tela. As abas do React Navigation são
 * preservadas, mas a barra visual fica oculta (tabBar nulo).
 */
export function RootNavigator() {
  const navRef = useNavigationContainerRef<RootTabParamList>();
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState<keyof RootTabParamList>('Dashboard');

  const syncActive = () => {
    const current = navRef.getCurrentRoute()?.name as keyof RootTabParamList | undefined;
    if (current) setActive(current);
  };

  const handleNavigate = (name: keyof RootTabParamList) => {
    if (navRef.isReady()) navRef.navigate(name as never);
    setIsOpen(false);
  };

  return (
    <DrawerProvider value={{ isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) }}>
      <NavigationContainer ref={navRef} theme={navTheme} onReady={syncActive} onStateChange={syncActive}>
        <View style={styles.root}>
          <Tab.Navigator
            initialRouteName="Dashboard"
            tabBar={() => null}
            screenOptions={{ headerShown: false }}
          >
            <Tab.Screen name="Dashboard" component={DashboardScreen} />
            <Tab.Screen name="Insulina" component={InsulinEntryScreen} />
            <Tab.Screen name="Termometro" component={ThermometerScreen} />
            <Tab.Screen name="Alimentacao" component={NutritionScreen} />
            <Tab.Screen name="Pet" component={PetScreen} />
            <Tab.Screen name="Saude" component={HealthSummaryScreen} />
            <Tab.Screen name="Perfil" component={ProfileScreen} />
          </Tab.Navigator>

          <SideDrawer
            open={isOpen}
            active={active}
            onClose={() => setIsOpen(false)}
            onNavigate={handleNavigate}
          />
        </View>
      </NavigationContainer>
    </DrawerProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
});
