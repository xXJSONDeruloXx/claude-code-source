// Stub for @ant/computer-use-swift (internal Anthropic macOS-only native module)
export type ComputerUseAPI = {
  prepareDisplay(opts: unknown): Promise<unknown>
  screenshot(opts: unknown): Promise<unknown>
  resolvePrepareCapture(opts: unknown): Promise<unknown>
  getRunningApps(): Promise<unknown[]>
  getInstalledApps(): Promise<unknown[]>
  activateApp(bundleId: string): Promise<void>
}
