import { nativeStorage } from "zmp-sdk";

const TOKEN_KEY = "redai_eng_token_v2";
const USER_KEY = "redai_eng_user_v2";

function safeGet(key) {
  try {
    const val = nativeStorage?.getItem?.(key);
    if (typeof val === "string" && val.length > 0) return val;
  } catch {}
  try {
    return window.localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function safeSet(key, value) {
  try {
    nativeStorage?.setItem?.(key, value);
  } catch {}
  try {
    window.localStorage.setItem(key, value);
  } catch {}
}

function safeRemove(key) {
  try {
    nativeStorage?.removeItem?.(key);
  } catch {}
  try {
    window.localStorage.removeItem(key);
  } catch {}
}

export function loadSavedSession() {
  const token = safeGet(TOKEN_KEY);
  const rawUser = safeGet(USER_KEY);
  let user = null;
  if (rawUser) {
    try { user = JSON.parse(rawUser); } catch { user = null; }
  }
  return { token, user };
}

export function saveSession(token, user) {
  safeSet(TOKEN_KEY, token || "");
  safeSet(USER_KEY, user ? JSON.stringify(user) : "");
}

export function clearSession() {
  safeRemove(TOKEN_KEY);
  safeRemove(USER_KEY);
}
