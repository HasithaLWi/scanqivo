import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTO_OPEN_STOCK_MANAGER_KEY = 'scanqivo_auto_open_stock_manager_v1';

export async function getAutoOpenStockManager(): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(AUTO_OPEN_STOCK_MANAGER_KEY);
    return val === 'true';
  } catch {
    return false;
  }
}

export async function setAutoOpenStockManager(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(AUTO_OPEN_STOCK_MANAGER_KEY, enabled ? 'true' : 'false');
}
