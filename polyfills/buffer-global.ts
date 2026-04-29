import { Buffer } from 'buffer';

declare const global: typeof globalThis;

const roots: Array<typeof globalThis | undefined> = [globalThis];
if (typeof global !== 'undefined' && global !== globalThis) {
  roots.push(global);
}

for (const root of roots) {
  if (!root) continue;
  const r = root as typeof globalThis & { Buffer?: typeof Buffer };
  if (typeof r.Buffer === 'undefined') {
    r.Buffer = Buffer;
  }
}
