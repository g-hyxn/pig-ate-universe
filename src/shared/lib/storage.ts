/** localStorage 래퍼. 막혀 있어도(사생활 보호 모드 등) 게임은 계속 돌아가야 하므로 전부 try/catch. */
export function readJSON(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
export function writeJSON(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 저장 실패 무시 */ }
}
export function removeKey(key: string) {
  try { localStorage.removeItem(key); } catch { /* noop */ }
}
