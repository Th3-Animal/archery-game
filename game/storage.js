// Storage behind one interface: localStorage on the web; swap in Capacitor Preferences on iOS.
import { normalizeProfile } from "./meta.js";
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

const PROFILE_KEY = "skyfall-profile";

export function loadProfile() {
  try {
    return normalizeProfile(JSON.parse(localStorage.getItem(PROFILE_KEY)));
  } catch {
    return normalizeProfile(null);
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // storage unavailable; ignore
  }
}
