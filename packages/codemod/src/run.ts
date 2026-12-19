import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { join, relative, resolve } from "node:path"
import { codemods, type CodemodName } from "./codemods"
import type { TransformResult } from "./types"

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  ".nuxt",
  ".svelte-kit",
  ".output",
  "coverage",
  // Elixir
  "deps",
  "_build",
])

/** Supported files under `paths`, sorted. Skips dependencies, build output and dot folders */
export function collectFiles(paths: string[], isSupported: (file: string) => boolean): string[] {
  const files: string[] = []

  const visit = (path: string) => {
    if (!statSync(path).isDirectory()) {
      if (isSupported(path)) files.push(path)
      return
    }

    for (const entry of readdirSync(path)) {
      if (IGNORED_DIRS.has(entry) || entry.startsWith(".")) continue
      visit(join(path, entry))
    }
  }

  for (const path of paths) visit(path)
  return files.sort()
}

export interface FileReport extends TransformResult {
  /** Path relative to `cwd`, or absolute when outside it */
  file: string
  /** Absolute path */
  path: string
  /** The file's contents before the transform */
  source: string
  changed: boolean
}

export interface RunOptions {
  transform: CodemodName
  paths: string[]
  dry?: boolean
  cwd?: string
}

/** Runs a codemod over `paths`. Returns a report for each file it changed or has notes for */
export function run(options: RunOptions): FileReport[] {
  const codemod = codemods[options.transform]
  const cwd = options.cwd ?? process.cwd()
  const reports: FileReport[] = []

  for (const path of collectFiles(options.paths, codemod.isSupportedFile)) {
    const source = readFileSync(path, "utf8")
    const result = codemod.transform(source, path)
    const changed = result.code !== source

    if (changed && !options.dry) writeFileSync(path, result.code)
    if (!changed && !result.notes.length) continue

    const abs = resolve(path)
    reports.push({ ...result, file: displayPath(cwd, path, abs), path: abs, source, changed })
  }

  return reports
}

function displayPath(cwd: string, path: string, abs: string): string {
  const rel = relative(cwd, path)
  return !rel || rel.startsWith("..") ? abs : rel
}
