import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { CompanionConfig, PosStocktakeDraft, StocktakeMode } from '@/types/companion';

const SECURE_CONFIG_KEY = 'scanqivo_pos_companion_config_v1';
const STOCKTAKE_DRAFT_KEY = 'scanqivo_pos_stocktake_draft_v1';

export function createStocktakeBatchId(): string {
  const datePart = new Date().toISOString().slice(0, 10);
  const randPart = Math.random().toString(36).substring(2, 6);
  return `BATCH-${datePart}-${randPart}`;
}

export async function loadCompanionConfig(): Promise<CompanionConfig | null> {
  try {
    const raw =
      Platform.OS === 'web'
        ? await AsyncStorage.getItem(SECURE_CONFIG_KEY)
        : await SecureStore.getItemAsync(SECURE_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CompanionConfig;
    if (!parsed.baseUrl || !parsed.deviceToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveCompanionConfig(config: CompanionConfig): Promise<void> {
  const serialized = JSON.stringify(config);
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(SECURE_CONFIG_KEY, serialized);
  } else {
    await SecureStore.setItemAsync(SECURE_CONFIG_KEY, serialized);
  }
}

export async function clearCompanionConfig(): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(SECURE_CONFIG_KEY);
  } else {
    await SecureStore.deleteItemAsync(SECURE_CONFIG_KEY);
  }
}

export async function loadStocktakeDraft(): Promise<PosStocktakeDraft> {
  try {
    const raw = await AsyncStorage.getItem(STOCKTAKE_DRAFT_KEY);
    if (!raw) {
      return { batchId: createStocktakeBatchId(), mode: 'add', items: [] };
    }
    const parsed = JSON.parse(raw) as Partial<PosStocktakeDraft>;
    if (!parsed.batchId || !Array.isArray(parsed.items)) {
      return { batchId: createStocktakeBatchId(), mode: 'add', items: [] };
    }
    return {
      batchId: parsed.batchId,
      mode: parsed.mode === 'replace' ? 'replace' : 'add',
      items: parsed.items,
    };
  } catch {
    return { batchId: createStocktakeBatchId(), mode: 'add', items: [] };
  }
}

export async function saveStocktakeDraft(draft: PosStocktakeDraft): Promise<void> {
  await AsyncStorage.setItem(STOCKTAKE_DRAFT_KEY, JSON.stringify(draft));
}

export async function resetStocktakeDraft(mode: StocktakeMode = 'add'): Promise<PosStocktakeDraft> {
  const fresh: PosStocktakeDraft = {
    batchId: createStocktakeBatchId(),
    mode,
    items: [],
  };
  await saveStocktakeDraft(fresh);
  return fresh;
}
