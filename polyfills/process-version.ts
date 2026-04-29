/**
 * bip39 / ed25519-hd-key → readable-stream's _stream_writable uses
 * `process.version.slice(...)` when `process.browser` is falsy.
 * React Native sets `global.process` to `{}` without `version`.
 * Expo Router can lazy-load a route before `app/_layout` runs, so this
 * must also run from the app entry (`index.js`) before `expo-router/entry`.
 */
declare const global: typeof globalThis;

function patchProcess(proc: { version?: string; browser?: boolean } | null | undefined) {
  if (!proc) return;
  if (typeof proc.version !== 'string') {
    proc.version = 'v22.0.0';
  }
}

const roots: Array<typeof globalThis | undefined> = [globalThis];
if (typeof global !== 'undefined' && global !== globalThis) {
  roots.push(global);
}

for (const root of roots) {
  if (!root) continue;
  const r = root as typeof globalThis & { process?: { version?: string } };
  if (!r.process) {
    r.process = { env: {} } as typeof r.process;
  }
  patchProcess(r.process);
}
