#!/usr/bin/env bun
/**
 * Build script for claude-code from extracted source.
 * All Anthropic-internal feature flags are disabled (external build).
 */

import { join } from 'path'
import { readFileSync, writeFileSync } from 'fs'

const ROOT = import.meta.dir

// ── Patch Commander 13 to accept multi-char short flags (e.g. -d2e) ──────────
// The original build relied on an older Commander that allowed this.
// Commander 13 added strict single-char validation; we widen it back.
const commanderOptionPath = join(ROOT, 'node_modules/commander/lib/option.js')
try {
  let src = readFileSync(commanderOptionPath, 'utf8')
  const original = 'const shortFlagExp = /^-[^-]$/;'
  const patched  = 'const shortFlagExp = /^-[^-]+$/; // patched: allow multi-char short flags'
  if (src.includes(original)) {
    writeFileSync(commanderOptionPath, src.replace(original, patched))
    console.log('⚙️  Patched Commander: allowed multi-char short flags (-d2e etc.)')
  }
} catch { /* Commander not installed yet */ }

// Plugin to intercept bun:bundle and internal @ant/* packages via namespace
import { existsSync } from 'fs'
import { resolve, dirname } from 'path'

/** Resolve a .js import path from TypeScript sources to the actual .ts/.tsx file */
function resolveTs(base: string): string | null {
  for (const ext of ['.ts', '.tsx', '.js', '.jsx']) {
    const candidate = base + ext
    if (existsSync(candidate)) return candidate
  }
  // directory index file
  for (const ext of ['.ts', '.tsx', '.js', '.jsx']) {
    const candidate = base + '/index' + ext
    if (existsSync(candidate)) return candidate
  }
  return null
}

// Plugin to resolve src/ path alias (src/utils/foo.js -> <root>/src/utils/foo.ts)
// Also handles relative .js imports that need to map to .ts sources
// Falls back to empty stub for internal-only files not in the extracted source
const srcAliasPlugin: import('bun').BunPlugin = {
  name: 'src-alias',
  setup(build) {
    // Handle src/ absolute alias
    build.onResolve({ filter: /^src\// }, (args) => {
      const base = join(ROOT, args.path.replace(/\.js$/, '').replace(/\.jsx$/, ''))
      const resolved = resolveTs(base)
      if (resolved) return { path: resolved }
      // File doesn't exist in extracted source — emit empty stub
      return { path: args.path, namespace: 'missing-stub' }
    })

    // Handle relative .js imports from within src/vendor trees only
    build.onResolve({ filter: /^\.\.\/.*\.js$|^\.\/.+\.js$/ }, (args) => {
      if (!args.importer) return
      // Only remap if the importer is within our source root
      if (!args.importer.startsWith(ROOT)) return
      const base = resolve(dirname(args.importer), args.path.replace(/\.js$/, ''))
      // Only remap paths within our src/vendor trees
      if (!base.startsWith(ROOT)) return
      const resolved = resolveTs(base)
      if (resolved) return { path: resolved }
      // File missing from extracted source — emit empty stub
      return { path: args.path, namespace: 'missing-stub' }
    })

    // Handle .md, .txt, .d.ts imports (text content bundled into skills/prompts)
    build.onResolve({ filter: /\.(md|txt|d\.ts)$/ }, (args) => {
      if (!args.importer?.startsWith(ROOT)) return
      if (!args.path.startsWith('.')) return
      const fullPath = resolve(dirname(args.importer), args.path)
      if (!fullPath.startsWith(ROOT)) return
      if (existsSync(fullPath)) return { path: fullPath }
      // Missing content file — stub with empty string
      return { path: args.path, namespace: 'missing-stub' }
    })

    // modifiers-napi is an internal native addon from vendor/
    build.onResolve({ filter: /^modifiers-napi$/ }, () => ({
      path: join(ROOT, 'shims/modifiers-napi.ts'),
    }))

    // Emit empty stubs for missing internal files
    build.onLoad({ filter: /.*/, namespace: 'missing-stub' }, (args) => {
      // Text/markdown: export as empty string
      if (/\.(md|txt)$/.test(args.path)) {
        return { contents: 'export default "";', loader: 'js' }
      }
      // Derive a named export from the filename (e.g. TungstenTool.js -> TungstenTool)
      // Use only the first segment before any dot to ensure valid JS identifier
      const rawBasename = args.path.split('/').pop()?.split('.')[0] ?? ''
      const basename = rawBasename.replace(/[^A-Za-z0-9_$]/g, '_')
      // Emit both default and named export so any import style works
      const named = basename && /^[A-Za-z_$]/.test(basename)
        ? `\nexport { _stub as ${basename} };`
        : ''
      return {
        contents: `// Auto-stub: ${args.path} not in extracted source\nconst _stub = undefined;\nexport default _stub;${named}`,
        loader: 'js',
      }
    })
  },
}

const internalModulesPlugin: import('bun').BunPlugin = {
  name: 'internal-modules',
  setup(build) {
    // Intercept bun:bundle
    build.onResolve({ filter: /^bun:bundle$/ }, () => ({
      path: 'bun-bundle',
      namespace: 'internal-shim',
    }))
    build.onLoad({ filter: /.*/, namespace: 'internal-shim' }, (args) => {
      if (args.path === 'bun-bundle') {
        return {
          contents: `export function feature(_name) { return false; }`,
          loader: 'js',
        }
      }
    })

    // Intercept @ant/* packages
    const antShims: Record<string, string> = {
      '@ant/computer-use-mcp': join(ROOT, 'shims/ant-computer-use-mcp.ts'),
      '@ant/computer-use-mcp/types': join(ROOT, 'shims/ant-computer-use-mcp-types.ts'),
      '@ant/computer-use-mcp/sentinelApps': join(ROOT, 'shims/ant-computer-use-mcp-sentinel.ts'),
      '@ant/computer-use-input': join(ROOT, 'shims/ant-computer-use-input.ts'),
      '@ant/computer-use-swift': join(ROOT, 'shims/ant-computer-use-swift.ts'),
      '@ant/claude-for-chrome-mcp': join(ROOT, 'shims/ant-claude-for-chrome-mcp.ts'),
      'color-diff-napi': join(ROOT, 'shims/color-diff-napi.ts'),
    }

    build.onResolve({ filter: /^@ant\/|^color-diff-napi$/ }, (args) => {
      const shimPath = antShims[args.path]
      if (shimPath) return { path: shimPath }
      // fallback: return empty module
      return { path: 'empty', namespace: 'internal-shim' }
    })
  },
}

const result = await Bun.build({
  entrypoints: [join(ROOT, 'src/entrypoints/cli.tsx')],
  outdir: join(ROOT, 'dist'),
  target: 'node',
  format: 'esm',
  splitting: false,
  sourcemap: 'none',
  minify: false,
  plugins: [srcAliasPlugin, internalModulesPlugin],
  loader: {
    '.md': 'text',
    '.txt': 'text',
  },
  define: {
    // MACRO.* build-time replacements
    'MACRO.VERSION': JSON.stringify('2.1.88'),
    'MACRO.ISSUES_EXPLAINER': JSON.stringify('file a GitHub issue at https://github.com/anthropics/claude-code/issues'),
    'MACRO.VERSION_CHANGELOG': JSON.stringify(''),
    // Feature flags - all false for external build
    // (handled by bun-bundle shim returning false, but define as guard)
  },
  external: [
    // Native .node modules - resolved at runtime
    '*.node',
    // Keep node builtins external (Bun handles these)
  ],
})

if (!result.success) {
  console.error('Build failed:')
  for (const log of result.logs) {
    console.error(log)
  }
  process.exit(1)
}

console.log(`✅ Build succeeded → dist/cli.js`)
for (const output of result.outputs) {
  const size = (output.size / 1024 / 1024).toFixed(2)
  console.log(`   ${output.path} (${size} MB)`)
}
