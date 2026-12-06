import type MagicString from "magic-string"
import { parseScript, type Node } from "../../lib/ast"
import { Editor } from "../../lib/editor"
import { lineAt } from "../../lib/notes"
import type { ScriptBlock } from "../../lib/sfc"
import type { Note } from "../../types"
import { migrateCallSites, migrateTourActions, reportAnatomyAttrs } from "./calls"
import { ScriptContext } from "./context"
import { migrateExportRefs, migrateImports } from "./imports"
import { migrateMembers } from "./members"
import { walkWith, type Pass } from "./pass"
import { migrateProps } from "./props"

/**
 * Run in order. When two passes edit the same range the earlier one wins,
 * so add a pass where its edits should take priority.
 */
const PASSES: Pass[] = [
  migrateImports,
  walkWith(migrateProps, migrateExportRefs),
  walkWith(migrateMembers, migrateCallSites),
  walkWith(migrateTourActions),
  walkWith(reportAnatomyAttrs),
]

export interface ScriptResult {
  changes: number
  notes: Note[]
  /** Machine packages the script imports */
  pkgs: Set<string>
}

/** Migrates one script block, writing into the file's shared `MagicString` */
export function transformScript(fullText: string, s: MagicString, block: ScriptBlock): ScriptResult {
  const code = fullText.slice(block.start, block.end)

  let ast: Node
  try {
    ast = parseScript(code, block)
  } catch (error) {
    const message = `Could not parse this script (${(error as Error).message}). Only selectors were updated.`
    return { changes: 0, notes: [{ line: lineAt(fullText, block.start), message }], pkgs: new Set() }
  }

  const ctx = new ScriptContext(ast)
  const edit = new Editor({ s, code, base: block.start, fullText })

  for (const pass of PASSES) pass(ctx, edit)

  return { changes: edit.changes, notes: edit.notes, pkgs: ctx.pkgs }
}
