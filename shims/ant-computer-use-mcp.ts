// Stub for @ant/computer-use-mcp (internal Anthropic package)
export type CoordinateMode = 'logical' | 'physical'
export type ScreenshotDims = { width: number; height: number }
export type CuPermissionRequest = { type: string; [key: string]: unknown }
export type CuPermissionResponse = { granted: boolean; flags: Record<string, boolean> }
export type CuCallToolResult = { content: unknown[] }
export type ComputerUseSessionContext = Record<string, unknown>
export type ComputerExecutor = unknown
export type DisplayGeometry = unknown
export type FrontmostApp = unknown
export type InstalledApp = unknown
export type ResolvePrepareCaptureResult = unknown
export type RunningApp = unknown
export type ScreenshotResult = unknown
export type CuSubGates = Record<string, boolean>

export const DEFAULT_GRANT_FLAGS: Record<string, boolean> = {}
export const API_RESIZE_PARAMS = { maxWidth: 1280, maxHeight: 800 }

export function targetImageSize(_w: number, _h: number, _params: unknown): ScreenshotDims {
  return { width: 1280, height: 800 }
}

export function buildComputerUseTools(_executor: unknown, _opts?: unknown): unknown[] {
  return []
}

export function bindSessionContext(_adapter: unknown, _mode: unknown, _ctx: unknown): unknown {
  return () => Promise.resolve({ content: [] })
}
