import { lineAt } from "../lib/notes"
import type { Note } from "../types"

/**
 * Changes to markup or data shape that can't be rewritten mechanically. Each rule
 * checks the file's imports and code, and returns its notes.
 */
type StructuralRule = (file: StructuralFile) => Note[]

interface StructuralFile {
  pkgs: Set<string>
  has: (re: RegExp) => boolean
  /** Line of the first match, or 1 */
  lineOf: (re: RegExp) => number
}

const LIST_PART_PKGS = ["combobox", "select", "listbox"]
const ZONED_DATE_CALL = /\b(?:parseZonedDateTime|toZoned|parseDate)\s*\(/
const TWO_PARAM_MACHINE = /\bMachine<[^<>,]+,[^<>,]+>/

const STRUCTURAL_RULES: StructuralRule[] = [
  ({ pkgs, has, lineOf }) => {
    const stepOffset = /\boffset\s*:\s*\{/
    if (!pkgs.has("tour") || !has(stepOffset)) return []
    return [
      {
        line: lineOf(stepOffset),
        message: "tour: a step's `offset` moved into `positioning`. Write `positioning: { offset: { mainAxis: 16 } }`.",
      },
    ]
  },

  ({ pkgs, has, lineOf }) =>
    LIST_PART_PKGS.filter((pkg) => pkgs.has(pkg) && has(/\bgetContentProps\b/) && !has(/\bgetListProps\b/)).map(
      (pkg) => ({
        line: lineOf(/\bgetContentProps\b/),
        message: `${pkg}: \`role="listbox"\` moved to a new \`list\` part. Wrap the items in \`api.getListProps()\`.`,
      }),
    ),

  ({ pkgs, has, lineOf }) => {
    if (!pkgs.has("toast") || !has(/\bgetRootProps\b/) || has(/\bgetContentProps\b/)) return []
    return [
      {
        line: lineOf(/\bgetRootProps\b/),
        message: "toast: render the new `content` part around the title and description, or the height stops updating.",
      },
    ]
  },

  ({ pkgs, has, lineOf }) => {
    if (!pkgs.has("number-input")) return []
    const notes: Note[] = []

    if (has(/\bgetScrubberProps\b/) && !has(/\bgetScrubberCursorProps\b/)) {
      notes.push({
        line: lineOf(/\bgetScrubberProps\b/),
        message: "number-input: the scrubber no longer creates its cursor. Render `api.getScrubberCursorProps()`.",
      })
    }

    notes.push({
      line: lineOf(/@zag-js\/number-input/),
      message: "number-input: `value` is now `number | null` (was a string). Read the text from `formattedValue`.",
    })
    return notes
  },

  ({ pkgs, lineOf }) => {
    if (!pkgs.has("tree-view")) return []
    return [
      {
        line: lineOf(/@zag-js\/tree-view/),
        message:
          "tree-view: branches and items are one node model now. Each node renders `getNodeGroupProps` > `getNodeProps` > `getNodeCellProps`; check the markup against the v2 docs.",
      },
    ]
  },

  ({ pkgs, lineOf }) => {
    if (!pkgs.has("steps")) return []
    return [
      {
        line: lineOf(/@zag-js\/steps/),
        message:
          "steps: steps are an `items` array addressed by `value` instead of index (`count`, `step`, `onStepChange` and more changed). Follow the Steps table in the migration guide.",
      },
    ]
  },

  ({ pkgs, has, lineOf }) => {
    if (!pkgs.has("scheduler") || !has(ZONED_DATE_CALL)) return []
    return [
      {
        line: lineOf(ZONED_DATE_CALL),
        message: "scheduler: dates are `CalendarDateTime` now. Convert zoned or date-only values first.",
      },
    ]
  },

  ({ pkgs, has, lineOf }) => {
    if (!pkgs.has("async-list") || !has(TWO_PARAM_MACHINE)) return []
    return [
      {
        line: lineOf(TWO_PARAM_MACHINE),
        message: "async-list: `Machine` takes four type parameters now: `Item, Filter, Sorting, Cursor`.",
      },
    ]
  },
]

export function structuralNotes(code: string, pkgs: Set<string>): Note[] {
  const file: StructuralFile = {
    pkgs,
    has: (re) => re.test(code),
    lineOf: (re) => {
      const match = re.exec(code)
      return match ? lineAt(code, match.index) : 1
    },
  }

  return STRUCTURAL_RULES.flatMap((rule) => rule(file))
}
