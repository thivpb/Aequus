export type { BluetoothAdapter, ConnectionListener } from './BluetoothAdapter';
export { MockBluetoothAdapter } from './MockBluetoothAdapter';
export type { MockBluetoothOptions } from './MockBluetoothAdapter';

import { BluetoothAdapter } from './BluetoothAdapter';
import { MockBluetoothAdapter, MockBluetoothOptions } from './MockBluetoothAdapter';

/** Fábrica conveniente para um adaptador mock (ex.: em testes). */
export function createMockBluetoothAdapter(opts?: MockBluetoothOptions): BluetoothAdapter {
  return new MockBluetoothAdapter(opts);
}

/**
 * Adaptador Bluetooth PADRÃO usado pelo app.
 *
 * Hoje é o mock. Para ativar BLE real no futuro, basta substituir esta linha
 * por uma implementação de `BluetoothAdapter` baseada em `react-native-ble-plx`
 * (ex.: `new BlePlxAdapter()`) — nada mais no app precisa mudar.
 */
export const bluetoothAdapter: BluetoothAdapter = new MockBluetoothAdapter();
