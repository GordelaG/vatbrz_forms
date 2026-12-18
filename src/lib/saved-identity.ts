export const SAVED_IDENTITY_KEY = "vatbrz-forms-identity";

export interface SavedIdentity {
  cid: string;
  name: string;
  email: string;
}

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedValue: SavedIdentity | null = null;

function emitChange() {
  for (const listener of listeners) listener();
}

export function hasIdentityData(identity: SavedIdentity): boolean {
  return Boolean(
    identity.cid.trim() || identity.name.trim() || identity.email.trim(),
  );
}

function parseIdentityRaw(raw: string | null): SavedIdentity | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedIdentity> | null;
    if (!parsed || typeof parsed !== "object") return null;
    const identity: SavedIdentity = {
      cid: typeof parsed.cid === "string" ? parsed.cid.trim() : "",
      name: typeof parsed.name === "string" ? parsed.name.trim() : "",
      email: typeof parsed.email === "string" ? parsed.email.trim() : "",
    };
    return hasIdentityData(identity) ? identity : null;
  } catch {
    return null;
  }
}

export function loadSavedIdentity(
  storage?: Pick<Storage, "getItem"> | null,
): SavedIdentity | null {
  try {
    const store =
      storage !== undefined
        ? storage
        : typeof window !== "undefined"
          ? window.localStorage
          : null;
    if (!store) return null;
    return parseIdentityRaw(store.getItem(SAVED_IDENTITY_KEY));
  } catch {
    return null;
  }
}

export function getSavedIdentitySnapshot(): SavedIdentity | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SAVED_IDENTITY_KEY);
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    cachedValue = parseIdentityRaw(raw);
    return cachedValue;
  } catch {
    return null;
  }
}

export function getSavedIdentityServerSnapshot(): SavedIdentity | null {
  return null;
}

export function subscribeSavedIdentity(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === SAVED_IDENTITY_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function saveIdentity(
  identity: SavedIdentity,
  storage?: Pick<Storage, "setItem"> | null,
): boolean {
  const cleaned: SavedIdentity = {
    cid: identity.cid.trim(),
    name: identity.name.trim(),
    email: identity.email.trim(),
  };
  if (!hasIdentityData(cleaned)) return false;
  try {
    const store =
      storage !== undefined
        ? storage
        : typeof window !== "undefined"
          ? window.localStorage
          : null;
    if (!store) return false;
    const raw = JSON.stringify(cleaned);
    store.setItem(SAVED_IDENTITY_KEY, raw);
    if (storage === undefined) {
      cachedRaw = raw;
      cachedValue = cleaned;
      emitChange();
    }
    return true;
  } catch {
    return false;
  }
}

export function clearSavedIdentity(
  storage?: Pick<Storage, "removeItem"> | null,
): boolean {
  try {
    const store =
      storage !== undefined
        ? storage
        : typeof window !== "undefined"
          ? window.localStorage
          : null;
    if (!store) return false;
    store.removeItem(SAVED_IDENTITY_KEY);
    if (storage === undefined) {
      cachedRaw = null;
      cachedValue = null;
      emitChange();
    }
    return true;
  } catch {
    return false;
  }
}
