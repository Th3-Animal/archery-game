// Storage behind one interface: localStorage on the web; swap in Capacitor Preferences on iOS.
const KEY = "skyfall-best";

export function loadBest() {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    localStorage.setItem(KEY, String(score));
  } catch {
    // storage unavailable (private mode); ignore
  }
}
