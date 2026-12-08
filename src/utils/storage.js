const memoryStore = new Map();
let customDriver = null;

/**
 * Optionally register an AsyncStorage-compatible driver (getItem/setItem/removeItem)
 * after running `npx expo install @react-native-async-storage/async-storage`.
 */
export function setStorageDriver(driver) {
  customDriver = driver || null;
}

function getActiveDriver() {
  if (customDriver) return customDriver;
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return {
      getItem: async (k) => globalThis.localStorage.getItem(k),
      setItem: async (k, v) => globalThis.localStorage.setItem(k, v),
      removeItem: async (k) => globalThis.localStorage.removeItem(k),
    };
  }
  return {
    getItem: async (k) => (memoryStore.has(k) ? memoryStore.get(k) : null),
    setItem: async (k, v) => {
      memoryStore.set(k, v);
    },
    removeItem: async (k) => {
      memoryStore.delete(k);
    },
  };
}

export async function readStoredJson(key, fallback) {
  try {
    const raw = await getActiveDriver().getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function writeStoredJson(key, value) {
  try {
    await getActiveDriver().setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const STORAGE_KEYS = {
  APP_STATE: 'jungut_fresh_cendol_state_v1',
};
