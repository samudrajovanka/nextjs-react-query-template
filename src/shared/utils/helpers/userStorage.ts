import app from '@/shared/config/app';

export const userStorageKey = (key: string) => `${app.storagePrefix}${key}`;

export const readUserItem = <T>(key: string): T | null => {
  try {
    const raw = window.localStorage.getItem(userStorageKey(key));

    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

export const writeUserItem = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(userStorageKey(key), JSON.stringify(value));
  } catch {}
};

export const removeUserItem = (key: string) => {
  try {
    window.localStorage.removeItem(userStorageKey(key));
  } catch {}
};

export const clearUserStorage = () => {
  try {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith(app.storagePrefix))
      .forEach((key) => {
        window.localStorage.removeItem(key);
      });
  } catch {}
};
