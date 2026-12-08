import type { Machine, Scope, Service } from "@zag-js/core"
import { buttonsIn, isShown, matchText, nameOf, textOf } from "../dom"

export interface AgentItem {
  value: string
  label: string
}

/**
 * What a step asked for, which an action returns so `act` can check the page kept it: the state key it sets, the
 * value it asked for, and, when the value alone can't say, whether a committed value counts, like an accordion
 * section that's open among others.
 */
export interface Expected {
  key: string
  value: unknown
  holds?: (committed: unknown) => boolean
}

/**
 * A closed section a step's search may open to look for the component it names, like another tab or a closed
 * accordion item: its label, its trigger, and how to open it and put it back as it was.
 */
export interface ClosedPlace {
  label: string
  trigger?: Element | null | undefined
  open: () => void
  undo: () => void
}

export interface ActionContext<Api = any> {
  api: () => Api
  scope: Scope
  args: unknown[]
  /** Finds one of the component's items by its value or label, or throws with the ones there are. */
  item: (arg: unknown) => AgentItem
  /** Presses a button, after `allow` agrees when it's marked `data-agent-confirm`. */
  press: (button: HTMLElement) => Promise<void>
  /** One of the machine's props, like a number input's `min`, which its api doesn't show. */
  prop: (key: string) => unknown
}

/**
 * What the bridge needs to know about one machine: how to read it and which of
 * its api methods an agent may call.
 */
export interface AgentDescriptor<Api = any> {
  kind: string
  machine: Machine<any>
  connect: (service: Service<any>, normalize: any) => Api
  /** The element that names the component and decides whether it's on the page. */
  element: (scope: Scope) => HTMLElement | null
  name?: (scope: Scope, api: Api) => string | undefined
  state: (api: Api, scope: Scope) => Record<string, unknown>
  /**
   * The state key that holds its value, which `act` reports in `values` and remembers when its section unmounts.
   * Defaults to `value`, or `checked` when there's no `value`. A component with neither, like a dialog, has none.
   */
  value?: string
  items?: (api: Api, scope: Scope) => AgentItem[]
  /** Text it shows, like a dialog's title and description. */
  text?: (scope: Scope) => string[]
  /** The element whose buttons belong to it, like a dialog's content. */
  container?: (scope: Scope) => HTMLElement | null
  /** Returns what the step asked for, when it sets a value, so `act` can tell a change the app refused. */
  actions: Record<string, (context: ActionContext<Api>) => Expected | void | Promise<Expected | void>>
  /** Opens one of its sections by value, like a tab or accordion item, for a component that unmounted with it. */
  openItem?: (api: Api, value: string) => void
  /** Opens what hides `target`, like its tab or accordion item. Returns true when it did. */
  reveal?: (api: Api, scope: Scope, target: Element) => boolean
  /** Its closed sections, which a step that names nothing on the page may open to look for its component. */
  closed?: (api: () => Api, scope: Scope) => ClosedPlace[]
}

/** Types a component description and returns it, for describing your own machines to the bridge. */
export function defineAgentComponent<Api>(descriptor: AgentDescriptor<Api>): AgentDescriptor<Api> {
  return descriptor
}

export const byId = (scope: Scope, id: string) => scope.getById(id)

// Zag marks each part with `data-<scope>-<part>="<machine id>"`, like `data-tabs-list`.
export const partOf = (scope: Scope, part: string) => scope.query(`[data-${part}="${CSS.escape(scope.id ?? "")}"]`)
export const partsOf = (scope: Scope, part: string) => scope.queryAll(`[data-${part}="${CSS.escape(scope.id ?? "")}"]`)

// A tab list's or accordion's sections, from their triggers.
export function sectionsOf(scope: Scope, part: string): AgentItem[] {
  return partsOf(scope, part).map((el) => ({
    value: el.dataset.value ?? el.id.slice(el.id.lastIndexOf(":") + 1),
    label: textOf(el),
  }))
}

// One section's trigger, by its value.
export const triggerOf = (scope: Scope, part: string, value: string) =>
  partsOf(scope, part).find((el) => (el.dataset.value ?? el.id.slice(el.id.lastIndexOf(":") + 1)) === value) ?? null

export function sectionHolding(scope: Scope, target: Element) {
  const prefix = `${scope.id}:content:`
  let node: Element | null = target
  while (node) {
    if (node.id.startsWith(prefix)) return node.id.slice(prefix.length)
    node = node.parentElement
  }
  return null
}

const shown = (value: unknown) => JSON.stringify(value ?? null)

/** True or false, as a flag or its text. Anything else is refused, not read as true. */
export function toBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value
  if (value === "true" || value === "on") return true
  if (value === "false" || value === "off") return false
  throw new Error(`Takes true or false, not ${shown(value)}.`)
}

/** One number, or its text. A flag, an object or a list is refused, not passed on. */
export function toNumber(value: unknown): number {
  if (typeof value !== "number" && typeof value !== "string") throw new Error(`Takes one number, not ${shown(value)}.`)
  const number = typeof value === "number" ? value : Number.parseFloat(value)
  if (Number.isNaN(number)) throw new Error(`"${String(value)}" isn't a number.`)
  return number
}

/** Text, like a person types: a number becomes its text, anything else is refused. */
export function toText(value: unknown): string {
  if (typeof value === "string") return value
  if (typeof value === "number") return String(value)
  throw new Error(`Takes text, not ${shown(value)}.`)
}

/** The one value a step gives, like a tab's label. A list of one is taken as its item; a longer list is refused. */
export function oneOf(args: unknown[]): unknown {
  if (args.length > 1) throw new Error(`Takes one value, not ${args.length}: ${args.map(shown).join(", ")}.`)
  const [first] = args
  if (!Array.isArray(first)) return first
  if (first.length === 1) return first[0]
  throw new Error(`Takes one value, not a list of ${first.length}.`)
}

/**
 * The list a step gives, as one list or as several arguments. One value is a list of one. A list followed by more,
 * or an item followed by something that isn't one, like `setValue("Bloom", false)`, is refused, not cut short.
 */
export function listOf(args: unknown[]): unknown[] {
  const list = args.length === 1 && Array.isArray(args[0]) ? args[0] : args
  if (list.some((arg) => typeof arg !== "string" && typeof arg !== "number")) {
    throw new Error(`Takes a list of items, not ${args.map(shown).join(", ")}. Pass the items as one list.`)
  }
  return list
}

// A step may pass a list as one array argument or as several arguments.
export const toList = (args: unknown[]) => listOf(args).map((arg) => String(arg))

/** Refuses a number outside the component's range, rather than letting it round or clamp it. */
export function inRange(value: number, min: number, max: number) {
  if (value < min || value > max) throw new Error(`${value} is outside ${min} to ${max}.`)
  return value
}

interface Part {
  attr: string
}

/** One of the component's parts, from its anatomy, like `anatomy.build().root`. */
export const elementOf = (scope: Scope, part: Part) => scope.query(`[${part.attr}="${CSS.escape(scope.id ?? "")}"]`)
export const elementsOf = (scope: Scope, part: Part) => scope.queryAll(`[${part.attr}="${CSS.escape(scope.id ?? "")}"]`)

/** A label part's text. Without one, the bridge names the component by its element's accessible name. */
export const labelOf = (scope: Scope, label: Part) => textOf(elementOf(scope, label)) || undefined

/**
 * Items read from the page, one per part, like a radio group's radios. Their value is the part's `data-value`, or
 * the end of its id, and their label its accessible name.
 */
export const itemsFrom = (scope: Scope, part: Part): AgentItem[] =>
  elementsOf(scope, part).map((el) => ({
    value: el.dataset.value ?? el.id.slice(el.id.lastIndexOf(":") + 1),
    label: nameOf(el) ?? "",
  }))

interface ListCollectionLike {
  items: unknown[]
  getItemValue: (item: any) => string | null
  stringifyItem: (item: any) => string | null
}

/** A list collection's items, like a select's or a combobox's options. */
export const collectionItems = (collection: ListCollectionLike): AgentItem[] =>
  collection.items.map((item) => ({
    value: collection.getItemValue(item) ?? "",
    label: collection.stringifyItem(item) ?? "",
  }))

/** The selected items' labels, as a select's trigger shows them. */
export const labelsOf = (collection: ListCollectionLike, values: string[]) => {
  const items = collectionItems(collection)
  return values.map((value) => items.find((item) => item.value === value)?.label ?? value).join(", ")
}

// The reason the bridge gives api methods that take one, so an app's change callback can tell an agent's change.
export const AGENT = "agent" as const

/** Presses the button in `container` the step names, like a dialog's "Save". */
export async function pressIn(
  container: HTMLElement | null,
  wanted: unknown,
  press: (button: HTMLElement) => Promise<void>,
) {
  const name = String(wanted ?? "")
  const buttons = buttonsIn(container)
  const button = matchText(buttons, name, (el) => [nameOf(el) ?? ""])
  if (!button) throw new Error(`No button "${name}". Buttons: ${buttons.map((el) => nameOf(el)).join(", ")}.`)
  await press(button)
}

/** Its content while it shows, else its trigger, so a closed popup is still listed and can be opened. */
export const contentOrTrigger = (scope: Scope, content: Part, trigger: Part) => {
  const el = elementOf(scope, content)
  return isShown(el) ? el : (elementOf(scope, trigger) ?? el)
}

/** Waits for `done`, like a popup that opens after its delay, for at most `ms`. */
export async function waitFor(done: () => boolean, ms = 2000) {
  const end = Date.now() + ms
  while (!done() && Date.now() < end) await new Promise((resolve) => setTimeout(resolve, 16))
}
