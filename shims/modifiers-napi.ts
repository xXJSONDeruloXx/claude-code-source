// Stub for modifiers-napi (internal Anthropic macOS native module)
// Reports modifier key state (Shift, Ctrl, Alt, Meta)
export function getModifiers(): string[] {
  return []
}

export function isModifierPressed(_modifier: string): boolean {
  return false
}

export default { getModifiers, isModifierPressed }
