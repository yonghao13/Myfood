import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';

const STORAGE_KEY = 'myfood.deviceId';

let cachedDeviceId: Promise<string> | null = null;

/** A random ID persisted on this device, used only for the AI-fallback per-device rate limit. */
export function getDeviceId(): Promise<string> {
  cachedDeviceId ??= (async () => {
    const existing = await AsyncStorage.getItem(STORAGE_KEY);
    if (existing) return existing;

    const generated = randomUUID();
    await AsyncStorage.setItem(STORAGE_KEY, generated);
    return generated;
  })();

  return cachedDeviceId;
}
