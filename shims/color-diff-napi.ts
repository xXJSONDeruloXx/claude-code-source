// Stub for color-diff-napi (internal Anthropic native module)
export type SyntaxTheme = Record<string, unknown>

export class ColorDiff {
  constructor(_original: string[], _modified: string[]) {}
  getHunks() { return [] }
}

export class ColorFile {
  constructor(_content: string) {}
  getLines() { return [] }
}

export function getSyntaxTheme(_theme: string): SyntaxTheme | null {
  return null
}
