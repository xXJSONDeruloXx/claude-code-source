// Stub for @ant/computer-use-input (internal Anthropic native module)
export type ComputerUseInputAPI = {
  mouseMove(x: number, y: number): Promise<void>
  mouseButton(button: string, action: string): Promise<void>
  mouseLocation(): Promise<{ x: number; y: number }>
  key(key: string): Promise<void>
  keys(keys: string[]): Promise<void>
  type(text: string): Promise<void>
  getFrontmostAppInfo(): unknown
  scroll(x: number, y: number, deltaX: number, deltaY: number): Promise<void>
}

export type ComputerUseInput =
  | ({ isSupported: true } & ComputerUseInputAPI)
  | { isSupported: false }
