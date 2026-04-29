let pendingFirstPasscode: string | null = null;

export function setPendingFirstPasscode(value: string) {
  pendingFirstPasscode = value;
}

export function getPendingFirstPasscode(): string | null {
  return pendingFirstPasscode;
}

export function clearPendingFirstPasscode() {
  pendingFirstPasscode = null;
}
