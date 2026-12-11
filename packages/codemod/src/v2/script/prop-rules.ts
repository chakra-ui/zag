import { isBooleanLiteral, isFunction, isMemberExpression, keyName, literalValue, type Node } from "../../lib/ast"
import type { Editor } from "../../lib/editor"
import {
  CHANGED_DEFAULTS,
  changedDefaultMessage,
  DISMISS_HANDLERS,
  DISMISSABLE_PKGS,
  DISMISSABLE_VALUES,
  DRAWER_SWIPE_ONLY,
  FOCUS_MERGES,
  NESTED_RENAMES,
  PROP_RENAMES,
  REMOVED_PROPS,
} from "../data/props"

/** Per-script bookkeeping shared by every props object */
export interface PropsState {
  handled: Set<Node>
  rewrittenModals: Set<Node>
  mergedDismissFlags: Set<Node>
}

export interface ObjectContext {
  edit: Editor
  state: PropsState
  pkg: string
  /** The props `ObjectExpression` */
  obj: Node
  /** Static keys of `obj`. Rules may add a key they write */
  byName: Map<string, Node>
}

export interface PropContext extends ObjectContext {
  prop: Node
  name: string
}

/** Rewrites or reports one prop. The first rule that matches a prop handles it */
export interface PropRule {
  match: (ctx: PropContext) => boolean
  apply: (ctx: PropContext) => void
}

/** Runs once per props object, after its props */
export type ObjectRule = (ctx: ObjectContext) => void

const is = (ctx: PropContext, pkgs: string[], names: string[]) => pkgs.includes(ctx.pkg) && names.includes(ctx.name)

/* -----------------------------------------------------------------------------
 * Prop rules, in priority order
 * -----------------------------------------------------------------------------*/

export const PROP_RULES: PropRule[] = [
  {
    // `autoFocus: false` → `initialFocusEl: false`, `restoreFocus: false` → `finalFocusEl: false`
    match: ({ pkg, name }) => !!FOCUS_MERGES[pkg]?.[name],
    apply({ edit, obj, byName, prop, pkg, name }) {
      const target = FOCUS_MERGES[pkg][name]
      const value = prop.value
      const ambiguous = obj.properties.some(
        (other: Node) =>
          other.type === "SpreadElement" || other.computed || (other !== prop && keyName(other) === name),
      )
      const keepsTarget = byName.has(target) && !(isBooleanLiteral(value) && value.value)

      if (!value || ambiguous || keepsTarget) {
        edit.note(
          prop,
          `${pkg}: merge \`${name}\` into \`${target}\`. Use \`false\` to opt out and keep any custom target when enabled.`,
        )
      } else if (isBooleanLiteral(value)) {
        if (value.value) edit.removeProperty(obj, prop)
        else edit.renameKey(prop, target)
      } else {
        edit.overwrite(prop.start, prop.end, `${target}: (${edit.src(value)}) === false ? false : undefined`)
      }
    },
  },
  {
    // `paused: x` → `playing: !x`, the same for the default
    match: (ctx) => is(ctx, ["marquee"], ["paused", "defaultPaused"]),
    apply({ edit, prop, name }) {
      const to = name === "paused" ? "playing" : "defaultPlaying"
      const value = prop.value
      const negated = isBooleanLiteral(value)
        ? String(!value.value)
        : value.type === "Identifier" || isMemberExpression(value)
          ? `!${edit.src(value)}`
          : `!(${edit.src(value)})`
      edit.overwrite(prop.start, prop.end, `${to}: ${negated}`)
    },
  },
  {
    match: (ctx) => is(ctx, ["marquee"], ["onPauseChange"]),
    apply({ edit, prop }) {
      edit.note(
        prop,
        "marquee: `onPauseChange` is now `onPlayingChange`, and it gets `details.playing`, the opposite of `details.paused`. Hover and focus no longer fire it.",
      )
    },
  },
  {
    match: (ctx) => is(ctx, ["carousel"], ["padding"]),
    apply({ edit, prop }) {
      edit.note(
        prop,
        "carousel: `padding` is removed. Set `padding` and `scroll-padding` on the item group in CSS instead.",
      )
    },
  },
  {
    // `allowHalf: true` → `step: 0.5`
    match: (ctx) => is(ctx, ["rating-group"], ["allowHalf"]),
    apply({ edit, obj, prop }) {
      const value = prop.value
      if (!isBooleanLiteral(value)) {
        edit.overwrite(prop.start, prop.end, `step: (${edit.src(value)}) ? 0.5 : 1`)
      } else if (value.value) {
        edit.overwrite(prop.start, prop.end, "step: 0.5")
      } else {
        edit.removeProperty(obj, prop)
      }
    },
  },
  {
    match: ({ pkg, name }) => !!PROP_RENAMES[pkg]?.some((rename) => rename.from === name),
    apply({ edit, prop, pkg, name }) {
      const rename = PROP_RENAMES[pkg].find((rename) => rename.from === name)!
      edit.renameKey(prop, rename.to)
    },
  },
  {
    match: ({ pkg, name }) => !!REMOVED_PROPS[pkg]?.includes(name),
    apply({ edit, obj, prop }) {
      edit.removeProperty(obj, prop)
    },
  },
  {
    // keys inside `ids` and `translations`
    match: ({ pkg, name }) => !!NESTED_RENAMES[pkg] && (name === "ids" || name === "translations"),
    apply({ edit, prop, pkg, name }) {
      const renames = NESTED_RENAMES[pkg][name as "ids" | "translations"]
      if (renames) edit.renameKeysIn(prop.value, renames)
    },
  },
  {
    match: (ctx) => is(ctx, ["combobox", "menu", "select", "tabs"], ["composite"]),
    apply({ edit, obj, prop, pkg }) {
      const value = prop.value
      const isTabs = pkg === "tabs"

      if (isBooleanLiteral(value)) {
        if (value.value) edit.removeProperty(obj, prop)
        else edit.overwrite(prop.start, prop.end, isTabs ? "virtualFocus: true" : 'popupType: "dialog"')
      } else if (isTabs && value) {
        edit.overwrite(prop.start, prop.end, `virtualFocus: !(${edit.src(value)})`)
      } else {
        edit.note(prop, `${pkg}: \`composite\` is replaced by \`popupType: "dialog"\` (when composite was false).`)
      }
    },
  },
  {
    // folded into `modal: true | "trap-focus" | false`
    match: (ctx) => is(ctx, ["dialog", "drawer"], ["trapFocus", "preventScroll"]),
    apply({ edit, state, obj, byName, prop, pkg, name }) {
      const modal = byName.get("modal")
      const modalValue = modal ? (isBooleanLiteral(modal.value) ? modal.value.value : undefined) : true
      const value = isBooleanLiteral(prop.value) ? prop.value.value : undefined

      if (name === "trapFocus" && value === true && modalValue === false && !state.rewrittenModals.has(modal)) {
        state.rewrittenModals.add(modal)
        edit.overwrite(modal.value.start, modal.value.end, '"trap-focus"')
        edit.removeProperty(obj, prop)
      } else if (value !== undefined && value === modalValue) {
        edit.removeProperty(obj, prop)
      } else {
        edit.note(prop, `${pkg}: \`${name}\` is removed. Use \`modal\`: \`true\`, \`"trap-focus"\` or \`false\`.`)
      }
    },
  },
  {
    match: (ctx) => is(ctx, DISMISSABLE_PKGS, ["closeOnEscape", "closeOnInteractOutside"]),
    apply(ctx) {
      if (ctx.state.mergedDismissFlags.has(ctx.obj)) return
      ctx.state.mergedDismissFlags.add(ctx.obj)
      mergeDismissFlags(ctx)
    },
  },
  {
    match: (ctx) => is(ctx, DISMISSABLE_PKGS, DISMISS_HANDLERS),
    apply({ edit, prop, pkg, name }) {
      edit.note(
        prop,
        `${pkg}: \`${name}\` is removed. Pass \`dismissable\` a function instead: it gets the \`reason\` and \`target\`, and returning \`false\` keeps it open.`,
      )
    },
  },
  {
    match: (ctx) => is(ctx, ["editable", "tags-input"], ["onPointerDownOutside", "onFocusOutside"]),
    apply({ edit, prop, pkg, name }) {
      edit.note(
        prop,
        `${pkg}: \`${name}\` is removed. \`onInteractOutside\` covers it; check \`details.type\` and read \`details.target\` instead of \`event.detail\`.`,
      )
    },
  },
  {
    match: (ctx) => is(ctx, ["combobox"], ["disableLayer"]),
    apply({ edit, obj, byName, prop }) {
      if (!(isBooleanLiteral(prop.value) && prop.value.value)) {
        edit.note(prop, "combobox: `disableLayer` is replaced by `inline`, an always-open combobox.")
        return
      }

      edit.renameKey(prop, "inline")
      const open = byName.get("open")
      if (isBooleanLiteral(open?.value) && open.value.value) edit.removeProperty(obj, open)
    },
  },
  {
    // label arrays → `getAriaLabel({ index })`
    match: (ctx) => is(ctx, ["slider"], ["aria-label", "aria-labelledby"]),
    apply({ edit, prop, name }) {
      const fn = name === "aria-label" ? "getAriaLabel" : "getAriaLabelledBy"
      const isSimple = ["ArrayExpression", "Identifier", "MemberExpression"].includes(prop.value.type)
      const list = isSimple ? edit.src(prop.value) : `(${edit.src(prop.value)})`
      edit.overwrite(prop.start, prop.end, `${fn}: ({ index }) => ${list}[index]`)
    },
  },
  {
    match: (ctx) => is(ctx, ["number-input"], ["allowOverflow", "clampValueOnBlur"]),
    apply({ edit, obj, byName, prop, name }) {
      const value = prop.value
      const allowsOutOfRange = name === "allowOverflow" ? value?.value === true : value?.value === false

      if (!isBooleanLiteral(value)) {
        edit.note(prop, `number-input: \`${name}\` is replaced by \`allowOutOfRange\`.`)
        return
      }

      if (!allowsOutOfRange) {
        edit.removeProperty(obj, prop)
        return
      }

      const alreadySet =
        byName.has("allowOutOfRange") ||
        (name === "clampValueOnBlur" && byName.get("allowOverflow")?.value?.value === true)

      if (alreadySet) {
        edit.removeProperty(obj, prop)
        return
      }

      edit.overwrite(prop.start, prop.end, "allowOutOfRange: true")
      byName.set("allowOutOfRange", prop)

      if (name === "allowOverflow") {
        edit.note(
          prop,
          "number-input: `allowOverflow` is now `allowOutOfRange`. Typed values can leave the range, but stepping always stays within it.",
        )
      }
    },
  },
  {
    match: (ctx) => is(ctx, ["pin-input"], ["placeholder"]),
    apply({ edit, prop }) {
      edit.note(prop, "pin-input: `placeholder` is removed. Set the `placeholder` attribute on each input instead.")
    },
  },
  {
    match: (ctx) => is(ctx, ["tooltip"], ["closeOnEscape"]),
    apply({ edit, obj, prop }) {
      edit.note(
        prop,
        'tooltip: `closeOnEscape` is removed and Esc always closes the tooltip. To keep it open, control `open` and ignore `reason: "escape-key"`.',
      )
      edit.removeProperty(obj, prop)
    },
  },
  {
    match: (ctx) => is(ctx, ["tooltip"], ["closeOnScroll"]),
    apply({ edit, obj, prop }) {
      edit.note(
        prop,
        'tooltip: `closeOnScroll` is removed. Scrolling closes only a tooltip the pointer opened. To keep it open, control `open` and ignore `reason: "scroll"`.',
      )
      edit.removeProperty(obj, prop)
    },
  },
  {
    match: (ctx) => is(ctx, ["tooltip"], ["aria-label"]),
    apply({ edit, prop }) {
      edit.note(
        prop,
        "tooltip: `aria-label` is removed. Set the `aria-label` attribute on the content element instead.",
      )
    },
  },
  {
    match: (ctx) => is(ctx, ["tour"], ["stepId"]),
    apply({ edit, obj, prop }) {
      edit.note(
        prop,
        "tour: `stepId` is removed. Use `api.start(stepId)` to open at a step, and `onStepChange` to track it.",
      )
      edit.removeProperty(obj, prop)
    },
  },
  {
    match: (ctx) => is(ctx, ["pin-input"], ["blurOnComplete"]),
    apply({ edit, prop }) {
      edit.note(prop, "pin-input: `blurOnComplete` is removed. Move focus in `onValueComplete` instead.")
    },
  },
  {
    // callback params: `filterText` → `filter`, `sortDescriptor` / `descriptor` → `sorting`
    match: (ctx) => is(ctx, ["async-list"], ["load", "sort"]),
    apply({ edit, prop, name }) {
      const fn = prop.type === "ObjectMethod" ? prop : prop.value
      const param = isFunction(fn) ? fn.params[0] : null
      const descriptor = name === "load" ? "sortDescriptor" : "descriptor"

      if (param?.type === "ObjectPattern") {
        edit.renameKeysIn(param, [
          { from: "filterText", to: "filter" },
          { from: descriptor, to: "sorting" },
        ])
      } else if (param) {
        edit.note(
          param,
          `async-list: \`${name}\` now receives \`filter\` and \`sorting\` instead of \`filterText\` and \`${descriptor}\`.`,
        )
      }
    },
  },
  {
    // `onPressedChange(pressed)` → `onPressedChange({ pressed })`
    match: (ctx) => is(ctx, ["toggle"], ["onPressedChange"]),
    apply({ edit, prop }) {
      const message = "toggle: `onPressedChange` now receives `{ pressed }` instead of a boolean."
      const fn = prop.type === "ObjectMethod" ? prop : prop.value

      if (isFunction(fn)) {
        const param = fn.params[0]
        if (!param) return
        if (param.type !== "Identifier") {
          edit.note(param, message)
          return
        }
        const pattern = param.name === "pressed" ? "{ pressed }" : `{ pressed: ${param.name} }`
        // `pressed => …` has no parens to hold the pattern
        const bare =
          fn.type === "ArrowFunctionExpression" && !edit.code.slice(fn.start, param.start).trimEnd().endsWith("(")
        edit.overwrite(param.start, param.end, bare ? `(${pattern})` : pattern)
        return
      }

      if (prop.shorthand) {
        edit.overwrite(prop.start, prop.end, `onPressedChange: (details) => onPressedChange(details.pressed)`)
      } else if (fn?.type === "Identifier" || isMemberExpression(fn)) {
        edit.overwrite(fn.start, fn.end, `(details) => ${edit.src(fn)}(details.pressed)`)
      } else {
        edit.note(prop, message)
      }
    },
  },
]

/* -----------------------------------------------------------------------------
 * Object rules
 * -----------------------------------------------------------------------------*/

export const OBJECT_RULES: ObjectRule[] = [
  ({ edit, obj, byName, pkg }) => {
    const changed = CHANGED_DEFAULTS[pkg]
    if (changed && !byName.has(changed.prop)) edit.note(obj, changedDefaultMessage(changed))
  },
  ({ edit, obj, byName, pkg }) => {
    if (pkg !== "pin-input" || byName.has("count")) return
    if (obj.properties.some((prop: Node) => prop.type === "SpreadElement")) return
    edit.note(obj, "pin-input: `count` is now required. The machine no longer counts the inputs in the DOM.")
  },
]

/* -----------------------------------------------------------------------------
 * Dismissable
 * -----------------------------------------------------------------------------*/

/** Folds `closeOnEscape` and `closeOnInteractOutside` into one `dismissable`; anything unreadable is reported */
function mergeDismissFlags({ edit, obj, byName, pkg }: ObjectContext) {
  const escape = byName.get("closeOnEscape")
  const outside = byName.get("closeOnInteractOutside")
  const flag = escape ?? outside

  // a computed key can be `dismissable` without the name check seeing it
  if (byName.has("dismissable") || obj.properties.some((prop: Node) => prop.computed)) {
    edit.note(
      flag,
      `${pkg}: \`dismissable\` is or may already be set. Fold \`closeOnEscape\` and \`closeOnInteractOutside\` into it.`,
    )
    return
  }

  // a spread can supply or override either flag
  if (obj.properties.some((prop: Node) => prop.type === "SpreadElement")) {
    edit.note(
      flag,
      `${pkg}: \`closeOnEscape\` and \`closeOnInteractOutside\` are replaced by \`dismissable\`. Fold the spread props' flags into it too.`,
    )
    return
  }

  const escapeValue = readBoolean(escape, true)
  const outsideValue = readBoolean(outside, getOutsideDefault(pkg, byName))

  if (escapeValue === null || outsideValue === null) {
    edit.note(
      flag,
      `${pkg}: \`closeOnEscape\` and \`closeOnInteractOutside\` are replaced by \`dismissable\`, a boolean or a function that gets the \`reason\`.`,
    )
    return
  }

  const [first, second] = [escape, outside].filter(Boolean).sort((a, b) => a.start - b.start)
  const key = `${escapeValue},${outsideValue}`

  // v1's flags never covered a drawer's swipe, so it keeps dismissing
  const value = pkg === "drawer" && key === "false,false" ? DRAWER_SWIPE_ONLY : DISMISSABLE_VALUES[key]

  edit.overwrite(first.start, first.end, `dismissable: ${value}`)
  if (second) edit.removeProperty(obj, second)
}

/** A flag's literal value, its default when omitted, or `null` when it can't be read */
function readBoolean(prop: Node | undefined, fallback: boolean | null): boolean | null {
  if (prop === undefined) return fallback
  return isBooleanLiteral(prop.value) ? prop.value.value : null
}

// non-modal and alert dialogs and drawers don't close on an outside press by default
function getOutsideDefault(pkg: string, byName: Map<string, Node>): boolean | null {
  if (pkg !== "dialog" && pkg !== "drawer") return true

  const modal = byName.get("modal")
  const role = byName.get("role")
  const modalValue = modal === undefined ? true : literalValue(modal.value)
  const roleValue = role === undefined ? "dialog" : literalValue(role.value)
  if (modalValue === null || roleValue === null) return null

  return modalValue !== false && roleValue !== "alertdialog"
}
