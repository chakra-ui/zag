import { lineAt } from "../lib/notes"
import type { Note, TransformResult } from "../types"

const NAME = `"([\\w-]+)"`
const SEP = `\\s*,\\s*`

/** `"data-scope" => "select", "data-part" => "root"`, in either order */
const MAP_PAIR = new RegExp(
  `"data-scope"\\s*=>\\s*${NAME}${SEP}"data-part"\\s*=>\\s*${NAME}|"data-part"\\s*=>\\s*${NAME}${SEP}"data-scope"\\s*=>\\s*${NAME}`,
  "g",
)
const MAP_KEY = /"data-(scope|part)"\s*=>/g

/** `~H"""…"""` and `~H"…"` sigils, whose contents are HEEx */
const SIGIL_H = /~H("""[\s\S]*?"""|"(?:\\.|[^"\\])*")/g

interface Range {
  start: number
  end: number
}

function templateRanges(text: string, filename: string): Range[] {
  if (filename.endsWith(".heex")) return [{ start: 0, end: text.length }]
  return [...text.matchAll(SIGIL_H)].map((m) => ({ start: m.index!, end: m.index! + m[0].length }))
}

/** Start tags in a HEEx range. Skips quoted values and `{…}` expressions, which may contain `>`. */
function startTags(text: string, range: Range): Range[] {
  const tags: Range[] = []
  let i = range.start
  while (i < range.end) {
    const open = text.indexOf("<", i)
    if (open === -1 || open >= range.end) break
    if (!/[A-Za-z.:]/.test(text[open + 1] ?? "")) {
      i = open + 1
      continue
    }
    let depth = 0
    let quote = ""
    let j = open + 1
    for (; j < range.end; j++) {
      const c = text[j]
      if (quote) {
        if (c === quote) quote = ""
      } else if (depth > 0) {
        if (c === "{") depth++
        else if (c === "}") depth--
      } else if (c === '"' || c === "'") quote = c
      else if (c === "{") depth++
      else if (c === ">") break
    }
    tags.push({ start: open, end: j })
    i = j + 1
  }
  return tags
}

const TAG_ATTR = /(\s+)data-(scope|part)=(?:"([\w-]+)"|\{)/g

interface TagAttr extends Range {
  /** Length of the whitespace before the attribute */
  space: number
  /** `undefined` when the value is an `{expression}` */
  value?: string
}

interface TagParts {
  scope?: TagAttr
  part?: TagAttr
}

/** The `data-scope` and `data-part` attributes of each HEEx start tag that has either */
function tagParts(code: string, filename: string): TagParts[] {
  const found: TagParts[] = []
  for (const range of templateRanges(code, filename)) {
    for (const tag of startTags(code, range)) {
      const entry: TagParts = {}
      for (const m of code.slice(tag.start, tag.end).matchAll(TAG_ATTR)) {
        const at = tag.start + m.index!
        const key = m[2] as keyof TagParts
        entry[key] ??= { start: at + m[1].length, end: at + m[0].length, space: m[1].length, value: m[3] }
      }
      if (entry.scope || entry.part) found.push(entry)
    }
  }
  return found
}

const HAND_REWRITE = "v2 renders one `data-{scope}-{part}` attribute per part; rewrite it by hand."

/**
 * Rewrites the v1 part attributes that Elixir code renders. `"data-scope" => "x", "data-part" => "y"` maps become
 * `"data-x-y" => ""`, and `data-scope="x" data-part="y"` in HEEx becomes `data-x-y`.
 */
export function transformElixir(input: string, filename: string): TransformResult {
  let changes = 0

  let code = input.replace(MAP_PAIR, (...m: string[]) => {
    changes++
    const [, s1, p1, p2, s2] = m
    return `"data-${s1 ?? s2}-${p1 ?? p2}" => ""`
  })

  const edits: Array<Range & { text: string }> = []
  for (const { scope, part } of tagParts(code, filename)) {
    if (!scope?.value || !part?.value) continue
    edits.push({ start: scope.start, end: scope.end, text: `data-${scope.value}-${part.value}` })
    edits.push({ start: part.start - part.space, end: part.end, text: "" })
    changes++
  }
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    code = code.slice(0, edit.start) + edit.text + code.slice(edit.end)
  }

  // anything left couldn't be paired up
  const notes: Note[] = []
  for (const m of code.matchAll(MAP_KEY)) {
    const other = m[1] === "scope" ? "part" : "scope"
    notes.push({
      line: lineAt(code, m.index!),
      message: `\`"data-${m[1]}"\` is set without a literal \`"data-${other}"\` next to it. ${HAND_REWRITE}`,
    })
  }
  for (const { scope, part } of tagParts(code, filename)) {
    const message =
      scope && part
        ? `\`data-scope\`/\`data-part\` are computed here. ${HAND_REWRITE}`
        : `\`data-${scope ? "scope" : "part"}\` has no matching \`data-${scope ? "part" : "scope"}\` on this tag. ${HAND_REWRITE}`
    notes.push({ line: lineAt(code, (scope ?? part)!.start), message })
  }

  return { code, changes, notes }
}
