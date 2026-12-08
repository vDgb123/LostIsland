const SAVE_KEY = 'lostisland_save_v1';

export function saveGameState(state) {
  try {
    const payload = {
      version: 1,
      savedAt: Date.now(),
      ...state
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadGameState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function hasSavedGame() {
  return !!localStorage.getItem(SAVE_KEY);
}

export function clearSavedGame() {
  localStorage.removeItem(SAVE_KEY);
}
