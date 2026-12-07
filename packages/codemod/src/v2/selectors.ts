import { lineAt } from "../lib/notes"
import type { Note, TransformResult } from "../types"
import { PART_RENAMES } from "./data/parts"

interface SelectorPass {
  changes: number
  notes: Note[]
}

/** One rewrite over the whole text. Notes use line numbers of the text the step receives */
type Step = (code: string, pass: SelectorPass) => string

/** Consecutive attribute selectors, e.g. `[data-scope="menu"][data-part="item"]` */
const ATTR_RUN = /(?:\[[^[\]\n]*\])+/g
const BRACKET = /\[[^[\]\n]*\]/g
// the case flag (`[a=b i]`) needs whitespace before it, or an unquoted `tabs` would lose its `s`
const BRACKET_PARTS = /^\[\s*([\w-]+)\s*(?:([~|^$*]?=)\s*(\\?["']?)(.*?)\3(?:\s+[is])?\s*)?\]$/

const TAILWIND_PAIR = /(?<![\w-])data-\[(scope|part)=(['"]?)([\w-]+)\2\]:data-\[(scope|part)=(['"]?)([\w-]+)\5\]:/g
const TAILWIND_LONE = /(?<![\w-])(?:group-|peer-)?data-\[(scope|part)=/g

const STEPS_PERCENT_VAR = /var\(\s*--percent\s*([,)])/g
const SCROLL_AREA_SIZE_VAR = /--(thumb|corner)-(width|height)\b/g

const PART_RENAME_PATTERNS = PART_RENAMES.map(({ scope, from, to }) => ({
  re: new RegExp(`(data-\\[?)${scope}-${from}(?![\\w-])`, "g"),
  to: `${scope}-${to}`,
}))

/* -----------------------------------------------------------------------------
 * State attributes that changed for specific parts, rewritten inside a selector run
 * -----------------------------------------------------------------------------*/

interface StateAttributeRule {
  /** The run targets these parts */
  when: RegExp
  replace: Array<[RegExp, string]>
}

const STATE_ATTRIBUTE_RULES: StateAttributeRule[] = [
  {
    when: /\[(?:\\?["']?)?data-(?:toggle|toggle-group)-[\w-]+/,
    replace: [
      [/\[data-state=(\\?["']?)on\1\]/g, "[data-pressed]"],
      [/\[data-state=(\\?["']?)off\1\]/g, ":not([data-pressed])"],
    ],
  },
  {
    when: /\[data-(?:tabs|radio-group)-[\w-]+/,
    replace: [[/\[data-ssr\]/g, "[data-indicator-pending]"]],
  },
  {
    when: /\[data-floating-panel-resize-trigger\]/,
    replace: [[/\[data-axis(?=[\]=])/g, "[data-placement"]],
  },
  {
    when: /\[data-image-cropper-handle\]/,
    replace: [[/\[data-position(?=[\]=])/g, "[data-placement"]],
  },
]

/* -----------------------------------------------------------------------------
 * Patterns that need a person, reported in this order
 * -----------------------------------------------------------------------------*/

interface ManualReport {
  /** Only scan when the file matches */
  when?: RegExp
  find: RegExp
  message: string
}

const TOGGLE_FILE = /data-(?:toggle|toggle-group)-|@zag-js\/toggle/
const INDICATOR_FILE = /data-(?:tabs|radio-group)-indicator/
const RATING_FILE = /data-rating-group-|@zag-js\/rating-group/
const VALIDITY_REASON_FILE = /@zag-js\/(?:tags-input|number-input)/

const MANUAL_REPORTS: ManualReport[] = [
  {
    when: /@zag-js\/tags-input/,
    find: /\.clearValue\(\s*[^)\s]/g,
    message:
      "tags-input: `api.clearValue(id)` is now `api.removeValue(value)`, which takes the tag's value instead of its item id. `api.clearValue()` still removes every tag.",
  },
  {
    when: VALIDITY_REASON_FILE,
    find: /(["'])(?:rangeOverflow|rangeUnderflow|invalidTag)\1/g,
    message:
      "tags-input, number-input: `onValueInvalid` reasons are kebab-case now: `range-overflow`, `range-underflow`, `invalid-tag`. Leave field `match` values and `validity` keys as they are.",
  },
  {
    find: /\bdata-ownedby\b/g,
    message: "`data-ownedby` is removed. The part attribute's value is now the machine id.",
  },
  {
    find: /\bdata-ssr\b/g,
    message:
      "`data-ssr` on tab triggers and radio items is now `data-indicator-pending`. Radio items with an indicator now live in `@zag-js/segmented-control`.",
  },

  {
    find: /\bdataset\.(?:part|scope)\b|getAttribute\(\s*["']data-(?:part|scope)["']\s*\)/g,
    message: "Reads v1 `data-part`/`data-scope`. v2 parts render one `data-{scope}-{part}` attribute instead.",
  },
  {
    when: TOGGLE_FILE,
    find: /data-\[state=(?:on|off)\]|\[data-state=(\\?["']?)(?:on|off)\1\]/g,
    message: 'toggle: `data-state="on|off"` is removed. Use `data-pressed`.',
  },
  {
    when: TOGGLE_FILE,
    find: /\[data-toggle-group-[\w-]+\][^\s,{]*\[data-focus\]/g,
    message: "toggle-group: `data-focus` is removed. Use `:focus-visible` or `:focus-within`.",
  },
  {
    when: TOGGLE_FILE,
    find: /getByRole\(\s*["']radio["']/g,
    message:
      'toggle-group: items are buttons with `aria-pressed` now, not radios. Query `getByRole("button", { pressed: true })`.',
  },

  {
    find: /data-radio-group-indicator/g,
    message:
      "radio-group: the indicator moved to `@zag-js/segmented-control`. Build segmented controls with that package and style `[data-segmented-control-*]`.",
  },
  {
    when: RATING_FILE,
    find: /\bdata-half\b|\.half\b/g,
    message:
      "rating-group: `data-half` and the item state's `half` are removed. Read the item state's `fill` (0 to 1), or clip the star with `var(--rating-group-item-fill)`.",
  },
  {
    when: INDICATOR_FILE,
    find: /--transition-(?:property|duration|timing-function)\b/g,
    message:
      "Indicator transition variables are removed. Set the transition in CSS and skip it while `data-instant` is set.",
  },
]

/* -----------------------------------------------------------------------------
 * Steps
 * -----------------------------------------------------------------------------*/

/** `[data-scope="dialog"][data-part="trigger"]` → `[data-dialog-trigger]` */
const rewriteScopePartRuns: Step = (code, pass) =>
  code.replace(ATTR_RUN, (run, offset: number) => {
    if (!run.includes("data-scope") && !run.includes("data-part")) return run

    const brackets = (run.match(BRACKET) ?? []).map(parseBracket)
    const scope = brackets.find((b) => b.name === "data-scope" && b.op === "=" && b.value)
    const part = brackets.find((b) => b.name === "data-part" && b.op === "=" && b.value)

    if (scope && part) {
      pass.changes++
      const attr = `[data-${scope.value}-${part.value}]`

      const isDynamic = `${scope.value}${part.value}`.includes("${")
      if (isDynamic) {
        note(
          pass,
          code,
          offset,
          `Rewrote a dynamic selector to \`${attr}\`. Check that the values passed in are v2 part names (some parts were renamed).`,
        )
      }

      return brackets
        .filter((b) => b !== part)
        .map((b) => (b === scope ? attr : b.raw))
        .join("")
    }

    const lone = brackets.find((b) => b.name === "data-scope" || b.name === "data-part")
    if (lone) {
      const missing = lone.name === "data-part" ? "data-scope" : "data-part"
      note(
        pass,
        code,
        offset,
        `\`${lone.raw}\` has no matching ${missing}. v2 renders one \`data-{scope}-{part}\` attribute per part; rewrite this selector by hand.`,
      )
    }

    return run
  })

/** `data-[scope=x]:data-[part=y]:` → `data-[x-y]:` */
const rewriteTailwindVariants: Step = (code, pass) => {
  const next = code.replace(TAILWIND_PAIR, (match, k1: string, _q1, v1: string, k2: string, _q2, v2: string) => {
    if (k1 === k2) return match
    pass.changes++
    const scope = k1 === "scope" ? v1 : v2
    const part = k1 === "part" ? v1 : v2
    return `data-[${scope}-${part}]:`
  })

  for (const match of next.matchAll(TAILWIND_LONE)) {
    note(
      pass,
      next,
      match.index!,
      `Tailwind variant \`${match[0]}…]\` targets v1 \`data-${match[1]}\`. Use the v2 \`data-[{scope}-{part}]\` variant instead.`,
    )
  }

  return next
}

/** Renamed parts, on the v2 attribute names */
const renameParts: Step = (code, pass) => {
  let next = code
  for (const { re, to } of PART_RENAME_PATTERNS) {
    next = next.replace(re, (_match, prefix: string) => {
      pass.changes++
      return `${prefix}${to}`
    })
  }
  return next
}

const rewriteStateAttributes: Step = (code, pass) =>
  code.replace(ATTR_RUN, (run) => {
    let next = run
    for (const rule of STATE_ATTRIBUTE_RULES) {
      if (!rule.when.test(run)) continue
      for (const [re, replacement] of rule.replace) next = next.replace(re, replacement)
    }
    if (next !== run) pass.changes++
    return next
  })

/** steps `--percent` → `--steps-percent` */
const renameStepsPercent: Step = (code, pass) => {
  if (!/data-steps-/.test(code)) return code
  return code.replace(STEPS_PERCENT_VAR, (_match, end: string) => {
    pass.changes++
    return `var(--steps-percent${end}`
  })
}

/** scroll-area `--thumb-height` → `--scroll-area-thumb-height`, same for width and the corner */
const renameScrollAreaVars: Step = (code, pass) => {
  if (!/data-scroll-area-/.test(code)) return code
  return code.replace(SCROLL_AREA_SIZE_VAR, (_match, part: string, size: string) => {
    pass.changes++
    return `--scroll-area-${part}-${size}`
  })
}

const reportManualChanges: Step = (code, pass) => {
  for (const report of MANUAL_REPORTS) {
    if (report.when && !report.when.test(code)) continue
    for (const match of code.matchAll(report.find)) note(pass, code, match.index!, report.message)
  }
  return code
}

const STEPS: Step[] = [
  rewriteScopePartRuns,
  rewriteTailwindVariants,
  renameParts,
  rewriteStateAttributes,
  renameStepsPercent,
  renameScrollAreaVars,
  reportManualChanges,
]

/**
 * Rewrites v1 `data-scope` / `data-part` selectors to v2 `data-{scope}-{part}` attributes.
 * Works on any text: CSS, JS strings, templates, Tailwind classes.
 */
export function transformSelectors(input: string): TransformResult {
  const pass: SelectorPass = { changes: 0, notes: [] }
  const code = STEPS.reduce((text, step) => step(text, pass), input)
  return { code, changes: pass.changes, notes: pass.notes }
}

/* -----------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------*/

interface Bracket {
  raw: string
  name: string
  op?: string
  value?: string
}

function parseBracket(raw: string): Bracket {
  const match = BRACKET_PARTS.exec(raw)
  if (!match) return { raw, name: "" }
  return { raw, name: match[1], op: match[2], value: match[4] }
}

function note(pass: SelectorPass, text: string, offset: number, message: string) {
  pass.notes.push({ line: lineAt(text, offset), message })
}
