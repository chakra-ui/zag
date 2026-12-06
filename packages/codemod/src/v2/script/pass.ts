import { walk, type Visitor } from "../../lib/ast"
import type { Editor } from "../../lib/editor"
import type { ScriptContext } from "./context"

export type Pass = (ctx: ScriptContext, edit: Editor) => void

export type VisitorPass = (ctx: ScriptContext, edit: Editor) => Visitor

/** Runs visitors in one walk, so edits keep the order they'd have in a single visitor */
export function walkWith(...passes: VisitorPass[]): Pass {
  return (ctx, edit) => {
    const visitors = passes.map((pass) => pass(ctx, edit))
    walk(ctx.ast.program, (node, parent) => {
      for (const visit of visitors) visit(node, parent)
    })
  }
}
