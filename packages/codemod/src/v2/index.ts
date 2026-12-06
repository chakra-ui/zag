import MagicString from "magic-string"
import { dedupeNotes } from "../lib/notes"
import { getScriptBlocks, isScriptFile, isSfcFile } from "../lib/sfc"
import type { Codemod, Note, TransformResult } from "../types"
import { transformScript } from "./script"
import { transformSelectors } from "./selectors"
import { structuralNotes } from "./structural-notes"
import { transformTemplate } from "./template"

const TEXT_EXT = /\.(?:css|scss|sass|less|pcss|postcss|styl|html?)$/

export const V2_EXTENSIONS = /\.(?:[cm]?[jt]sx?|vue|svelte|astro|css|scss|sass|less|pcss|postcss|styl|html?)$/

export function isSupportedFile(filename: string): boolean {
  return V2_EXTENSIONS.test(filename)
}

/**
 * Upgrades one file from v1 to v2: scripts by AST, SFC markup by pattern,
 * then selectors in the whole text.
 */
export function transformV2(text: string, filename: string): TransformResult {
  const isScript = isScriptFile(filename)
  const isSfc = isSfcFile(filename)
  if (!isScript && !isSfc && !TEXT_EXT.test(filename)) return { code: text, changes: 0, notes: [] }

  const notes: Note[] = []
  const pkgs = new Set<string>()
  let changes = 0
  let code = text

  if (isScript || isSfc) {
    const s = new MagicString(text)
    const blocks = getScriptBlocks(text, filename)

    for (const block of blocks) {
      const result = transformScript(text, s, block)
      changes += result.changes
      notes.push(...result.notes)
      for (const pkg of result.pkgs) pkgs.add(pkg)
    }

    if (isSfc) changes += transformTemplate({ text, s, blocks, pkgs, notes })
    code = s.toString()
  }

  const selectors = transformSelectors(code)
  code = selectors.code
  changes += selectors.changes
  notes.push(...selectors.notes, ...structuralNotes(code, pkgs))

  return { code, changes, notes: dedupeNotes(notes) }
}

export const v2: Codemod = {
  name: "v2",
  description: "Upgrade zag.js v1 code, styles and tests to v2",
  isSupportedFile,
  transform: transformV2,
}
