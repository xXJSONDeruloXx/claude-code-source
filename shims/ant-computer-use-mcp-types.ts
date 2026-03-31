// Stub for @ant/computer-use-mcp/types
export type CoordinateMode = 'logical' | 'physical'
export type CuSubGates = Record<string, boolean>
export type CuPermissionRequest = { type: string; [key: string]: unknown }
export type CuPermissionResponse = { granted: boolean; flags: Record<string, boolean> }
export const DEFAULT_GRANT_FLAGS: Record<string, boolean> = {}
