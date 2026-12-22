/**
 * Safe localStorage JSON and string helpers that catch SecurityError / QuotaExceededError / JSON parse failures
 * cleanly in private browsing modes or sandboxed iframe runtimes.
 */

export function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorageJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox security errors cleanly
  }
}

export function readStorageArrayCount(key: string, fallback = 0): number {
  const parsed = readStorageJson<unknown>(key, null);
  return Array.isArray(parsed) ? parsed.length : fallback;
}

export function readStorageString(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorageString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or sandbox security errors cleanly
  }
}

export function removeStorageKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors cleanly
  }
}
