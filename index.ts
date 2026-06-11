import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent chama AppRegistry.registerComponent('main', () => App)
// e garante que o ambiente esteja configurado tanto no Expo Go quanto em build nativa.
registerRootComponent(App);
