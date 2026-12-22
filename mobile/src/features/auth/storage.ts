import * as SecureStore from 'expo-secure-store';
import type { Storage } from './session';

const key = 'life-manager.session.v1';
export const tokenStorage: Storage = {
  async read() {
    const raw = await SecureStore.getItemAsync(key);
    if (raw === null) return null;
    try { return JSON.parse(raw); } catch { return undefined; }
  },
  save: tokens => SecureStore.setItemAsync(key, JSON.stringify(tokens)),
  clear: () => SecureStore.deleteItemAsync(key),
};
