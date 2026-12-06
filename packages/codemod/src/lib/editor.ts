import type MagicString from "magic-string"
import type { Note } from "../types"
import { keyName, type Node } from "./ast"
import { lineAt } from "./notes"

export interface EditorOptions {
  /** Shared across every script block of the file */
  s: MagicString
  /** The script's own text, which AST offsets point into */
  code: string
  /** Offset of the script inside the file */
  base: number
  /** The whole file, for line numbers */
  fullText: string
}

export interface KeyRename {
  from: string
  to: string
}

/**
 * Edits one script through AST offsets. The first edit to touch a range wins:
 * a later overlapping overwrite or removal is skipped, so passes never corrupt each other's output.
 */
export class Editor {
  readonly code: string
  readonly notes: Note[] = []
  changes = 0

  private s: MagicString
  private base: number
  private fullText: string
  private edited: Array<[number, number]> = []
  private removedProps = new Set<Node>()

  constructor(options: EditorOptions) {
    this.s = options.s
    this.code = options.code
    this.base = options.base
    this.fullText = options.fullText
  }

  src(node: Node): string {
    return this.code.slice(node.start, node.end)
  }

  note(node: Node, message: string): void {
    this.notes.push({ line: lineAt(this.fullText, this.base + node.start), message })
  }

  overwrite(start: number, end: number, text: string): boolean {
    if (!this.isFree(start, end)) return false
    this.s.overwrite(this.base + start, this.base + end, text)
    this.track(start, end)
    return true
  }

  remove(start: number, end: number): boolean {
    if (!this.isFree(start, end)) return false
    this.s.remove(this.base + start, this.base + end)
    this.track(start, end)
    return true
  }

  insert(at: number, text: string): void {
    this.s.appendLeft(this.base + at, text)
    this.changes++
  }

  /* -----------------------------------------------------------------------------
   * Object properties
   * -----------------------------------------------------------------------------*/

  /** Removes a property along with the comma that separates it from its neighbor */
  removeProperty(obj: Node, prop: Node): boolean {
    const list: Node[] = obj.properties
    const index = list.indexOf(prop)
    const next = list[index + 1]
    const before = list[index - 1]
    const prev = list
      .slice(0, index)
      .reverse()
      .find((p) => !this.removedProps.has(p))

    this.removedProps.add(prop)

    if (next) return this.remove(prop.start, next.start)

    if (prev && before !== prev) {
      // the props in between are already gone, along with their trailing commas
      this.remove(prev.end, before.start)
      return this.remove(prop.start, prop.end)
    }

    if (prev) return this.remove(prev.end, prop.end)

    const trailingComma = this.code.slice(prop.end).match(/^\s*,/)
    return this.remove(prop.start, prop.end + (trailingComma ? trailingComma[0].length : 0))
  }

  renameKey(prop: Node, to: string): boolean {
    if (prop.shorthand) {
      const value = prop.value.type === "AssignmentPattern" ? this.src(prop.value) : prop.key.name
      return this.overwrite(prop.start, prop.end, `${to}: ${value}`)
    }

    const quoted = prop.key.type === "StringLiteral"
    return this.overwrite(prop.key.start, prop.key.end, quoted ? JSON.stringify(to) : to)
  }

  /** Renames keys of an object literal or destructuring pattern */
  renameKeysIn(obj: Node, renames: KeyRename[]): void {
    if (obj?.type !== "ObjectExpression" && obj?.type !== "ObjectPattern") return

    for (const prop of obj.properties) {
      const name = keyName(prop)
      const rename = renames.find((r) => r.from === name)
      if (rename) this.renameKey(prop, rename.to)
    }
  }

  private isFree(start: number, end: number): boolean {
    return this.edited.every(([a, b]) => end <= a || start >= b)
  }

  private track(start: number, end: number) {
    this.edited.push([start, end])
    this.changes++
  }
}
