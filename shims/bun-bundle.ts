// Shim for bun:bundle — all feature flags disabled (external build)
export function feature(_name: string): boolean {
  return false;
}
