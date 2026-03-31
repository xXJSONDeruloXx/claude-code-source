// Stub for filePersistence/types.ts — not present in extracted source
// (FILE_PERSISTENCE feature; only used in BYOC/CCR environments)

export const DEFAULT_UPLOAD_CONCURRENCY = 5
export const FILE_COUNT_LIMIT = 1000
export const OUTPUTS_SUBDIR = '.claude/outputs'

export type TurnStartTime = number
export type PersistedFile = { fileId: string; path: string }
export type FailedPersistence = { path: string; error: string }
export type FilesPersistedEventData = {
  turnStartTime: TurnStartTime
  persisted: PersistedFile[]
  failed: FailedPersistence[]
}
