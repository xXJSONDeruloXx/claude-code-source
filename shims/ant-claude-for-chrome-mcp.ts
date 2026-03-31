// Stub for @ant/claude-for-chrome-mcp (internal Anthropic package)
export type Logger = { log: (...args: unknown[]) => void }
export type PermissionMode = 'default' | 'bypassPermissions'
export type ClaudeForChromeContext = Record<string, unknown>

export const BROWSER_TOOLS: Array<{ name: string; description: string; inputSchema: unknown }> = []

export function createClaudeForChromeMcpServer(
  _context: ClaudeForChromeContext,
  _logger: Logger,
): unknown {
  return null
}
