import type MagicString from "magic-string"
import { lineAt } from "../lib/notes"
import { isInBlocks, type ScriptBlock } from "../lib/sfc"
import type { Note } from "../types"
import { MEMBER_RULES, REMOVED_MEMBERS, type MemberRule } from "./data/members"
import { maybeRenamedMessage } from "./script/members"

const API_NAME = /api$/i
const PORTALLED = /\b[\w$]*api(?:\(\))?(?:\.value)?\.portalled\b/gi
const RECEIVER_SUFFIX = /\.value\s*\.\s*$|\s*\.\s*$/
const ARG_REFERENCE = /^\s*\(\s*([\w$.]+)\s*\)/
const ARG_OBJECT = /^\s*\(\s*\{([^{}]*?)[\s,]*\}\s*\)/

const POPOVER_PORTALLED_MESSAGE = REMOVED_MEMBERS.find((member) => member.name === "portalled")!.message

// built once: `receiver.name` with an optional empty call
const MEMBER_PATTERNS = MEMBER_RULES.map((rule) => ({
  rule,
  re: new RegExp(`(\\b[\\w$]+(?:\\.value)?\\s*\\.\\s*)${rule.from}\\b(\\s*\\(\\s*\\))?`, "g"),
}))

interface TemplateOptions {
  text: string
  s: MagicString
  /** Script ranges, which the script pass already handled */
  blocks: ScriptBlock[]
  pkgs: Set<string>
  notes: Note[]
}

/**
 * Member renames in Vue, Svelte and Astro markup, by pattern since there's no AST.
 * Distinctive names are always renamed; generic ones only on an `api` receiver.
 */
export function transformTemplate(options: TemplateOptions): number {
  const { text, s, blocks, pkgs, notes } = options
  const onlyMachine = pkgs.size === 1 ? [...pkgs][0] : null
  let changes = 0

  // popover always portals in v2; leave the change to the user
  if (pkgs.has("popover")) {
    for (const match of text.matchAll(PORTALLED)) {
      if (isInBlocks(blocks, match.index!)) continue
      notes.push({ line: lineAt(text, match.index!), message: POPOVER_PORTALLED_MESSAGE })
    }
  }

  for (const { rule, re } of MEMBER_PATTERNS) {
    const isInFile = rule.pkgs.some((pkg) => pkgs.has(pkg))
    if (!isInFile && !rule.unique) continue

    for (const match of text.matchAll(re)) {
      const at = match.index!
      if (isInBlocks(blocks, at)) continue

      const receiver = match[1].replace(RECEIVER_SUFFIX, "")
      const isApiReceiver = API_NAME.test(receiver) && onlyMachine !== null && rule.pkgs.includes(onlyMachine)
      if (rule.generic && !isApiReceiver) {
        if (isInFile) notes.push({ line: lineAt(text, at), message: maybeRenamedMessage(rule) })
        continue
      }

      const nameStart = at + match[1].length
      const matchEnd = at + match[0].length
      const hasEmptyCall = !!match[2]

      if (rule.special === "clear-highlight" && hasEmptyCall) {
        s.overwrite(nameStart, matchEnd, `${rule.to}(null)`)
      } else {
        s.overwrite(nameStart, nameStart + rule.from.length, rule.to)
      }

      if (rule.special === "indicator-expanded" || rule.special === "indicator-selected") {
        rewriteIndicatorArgs({ text, s, notes, rule, at, callStart: matchEnd })
      }

      changes++
    }
  }

  return changes
}

interface IndicatorArgsOptions {
  text: string
  s: MagicString
  notes: Note[]
  rule: MemberRule
  at: number
  callStart: number
}

/** `getNodeIndicatorProps(node)` → `getNodeIndicatorProps({ ...node, type: "expanded" })` */
function rewriteIndicatorArgs(options: IndicatorArgsOptions) {
  const { text, s, notes, rule, at, callStart } = options
  const type = rule.special === "indicator-expanded" ? "expanded" : "selected"
  const rest = text.slice(callStart)

  const reference = ARG_REFERENCE.exec(rest)
  const object = ARG_OBJECT.exec(rest)

  if (reference) {
    s.overwrite(callStart, callStart + reference[0].length, `({ ...${reference[1]}, type: "${type}" })`)
  } else if (object && object[1].trim()) {
    s.overwrite(callStart, callStart + object[0].length, `({ ${object[1].trim()}, type: "${type}" })`)
  } else {
    notes.push({ line: lineAt(text, at), message: `tree-view: pass \`type: "${type}"\` to \`${rule.to}\`.` })
  }
}
