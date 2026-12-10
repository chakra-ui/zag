import type { Machine, Scope, Service } from "@zag-js/core"
import { buttonsIn, isShown, matchText, nameOf, textOf } from "../dom"

export interface AgentItem {
  value: string
  label: string
}

/** What an action asked for, so `act` can check the page kept it. */
export interface Expected {
  key: string
  value: unknown
  /** When the value alone can't say, like an accordion item that's open among others */
  holds?: (committed: unknown) => boolean
}

/** A closed tab or section a step's search may open to look for its component, and put back. */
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
  /** Finds an item by value or label, or throws with the ones there are */
  item: (arg: unknown) => AgentItem
  /** Presses a button, asking `allow` first when it's marked `data-agent-confirm` */
  press: (button: HTMLElement) => Promise<void>
  /** A machine prop its api doesn't show, like a number input's `min` */
  prop: (key: string) => unknown
  /** Resolves `true` once `done` holds after a change the page shows, or `false` after `ms` */
  waitFor: (done: (api: Api) => boolean, ms?: number) => Promise<boolean>
}

export interface ReadContext<Api = any> {
  api: Api
  scope: Scope
}

/** How the bridge reads one machine, and which of its api methods an agent may call. */
export interface AgentDescriptor<Api = any> {
  kind: string
  machine: Machine<any>
  connect: (service: Service<any>, normalize: any) => Api
  /** The element that names it and decides whether it's on the page */
  element: (context: { scope: Scope }) => HTMLElement | null
  name?: (context: ReadContext<Api>) => string | undefined
  state: (context: ReadContext<Api>) => Record<string, unknown>
  /** The state key holding its value. Defaults to `value`, else `checked` */
  value?: string
  items?: (context: ReadContext<Api>) => AgentItem[]
  /** Text it shows, like a dialog's title and description */
  text?: (context: { scope: Scope }) => string[]
  /** The element whose buttons belong to it, like a dialog's content */
  container?: (context: { scope: Scope }) => HTMLElement | null
  /** An action that sets a value returns it, so `act` can tell when the app refused it */
  actions: Record<string, (context: ActionContext<Api>) => Expected | void | Promise<Expected | void>>
  /** Opens a section by value, to reach a component that unmounted with it */
  openItem?: (context: { api: Api; value: string }) => void
  /** Opens the section hiding `target`. Returns true when it did */
  reveal?: (context: ReadContext<Api> & { target: Element }) => boolean
  /** Closed sections a step's search may open */
  closed?: (context: { api: () => Api; scope: Scope }) => ClosedPlace[]
}

/** Types a description of your own machine for the bridge. */
export function defineAgentComponent<Api>(descriptor: AgentDescriptor<Api>): AgentDescriptor<Api> {
  return descriptor
}

const itemValueOf = (el: HTMLElement) => el.dataset.value ?? ""

/** A tab list's or accordion's sections, from their triggers */
export function sectionsOf(scope: Scope, trigger: Part): AgentItem[] {
  return elementsOf(scope, trigger).map((el) => ({ value: itemValueOf(el), label: textOf(el) }))
}

export const triggerOf = (scope: Scope, trigger: Part, value: string) =>
  elementsOf(scope, trigger).find((el) => itemValueOf(el) === value) ?? null

/** The value of the section whose content holds `target` */
export function sectionHolding(scope: Scope, content: Part, target: Element) {
  const section = target.closest<HTMLElement>(scope.selector(content))
  return section?.dataset.value ?? null
}

const shown = (value: unknown) => JSON.stringify(value ?? null)

/** True or false, as a flag or its text. Anything else is refused. */
export function toBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value
  if (value === "true" || value === "on") return true
  if (value === "false" || value === "off") return false
  throw new Error(`Takes true or false, not ${shown(value)}.`)
}

/** One number, or its text. Anything else is refused. */
export function toNumber(value: unknown): number {
  if (typeof value !== "number" && typeof value !== "string") throw new Error(`Takes one number, not ${shown(value)}.`)
  const number = typeof value === "number" ? value : Number.parseFloat(value)
  if (Number.isNaN(number)) throw new Error(`"${String(value)}" isn't a number.`)
  return number
}

/** Text, or a number as text. Anything else is refused. */
export function toText(value: unknown): string {
  if (typeof value === "string") return value
  if (typeof value === "number") return String(value)
  throw new Error(`Takes text, not ${shown(value)}.`)
}

/** The one value a step gives. A list of one counts as its item. */
export function oneOf(args: unknown[]): unknown {
  if (args.length > 1) throw new Error(`Takes one value, not ${args.length}: ${args.map(shown).join(", ")}.`)
  const [first] = args
  if (!Array.isArray(first)) return first
  if (first.length === 1) return first[0]
  throw new Error(`Takes one value, not a list of ${first.length}.`)
}

/** The list a step gives, as one array or as several arguments. Anything but text and numbers is refused. */
export function listOf(args: unknown[]): unknown[] {
  const list = args.length === 1 && Array.isArray(args[0]) ? args[0] : args
  if (list.some((arg) => typeof arg !== "string" && typeof arg !== "number")) {
    throw new Error(`Takes a list of items, not ${args.map(shown).join(", ")}. Pass the items as one list.`)
  }
  return list
}

export const toList = (args: unknown[]) => listOf(args).map((arg) => String(arg))

/** Refuses a number outside the range, rather than letting the component clamp it. */
export function inRange(value: number, min: number, max: number) {
  if (value < min || value > max) throw new Error(`${value} is outside ${min} to ${max}.`)
  return value
}

interface Part {
  attr: string
}

/** One of the component's parts, from its anatomy, like `anatomy.build().root` */
export const elementOf = (scope: Scope, part: Part) => scope.query(scope.selector(part))
export const elementsOf = (scope: Scope, part: Part) => scope.queryAll(scope.selector(part))

/** The input a `<label for>` part points at, like a checkbox's hidden input */
export const controlOf = (el: HTMLElement | null) => (el instanceof HTMLLabelElement ? el.control : null)

/** A label part's text */
export const labelOf = (scope: Scope, label: Part) => textOf(elementOf(scope, label)) || undefined

/** One item per part, like a radio group's radios, labeled by accessible name */
export const itemsFrom = (scope: Scope, part: Part): AgentItem[] =>
  elementsOf(scope, part).map((el) => ({ value: itemValueOf(el), label: nameOf(el) ?? "" }))

interface ListCollectionLike {
  items: unknown[]
  getItemValue: (item: any) => string | null
  stringifyItem: (item: any) => string | null
}

/** A list collection's items, like a select's options */
export const collectionItems = (collection: ListCollectionLike): AgentItem[] =>
  collection.items.map((item) => ({
    value: collection.getItemValue(item) ?? "",
    label: collection.stringifyItem(item) ?? "",
  }))

/** The selected items' labels, as a select's trigger shows them */
export const labelsOf = (collection: ListCollectionLike, values: string[]) => {
  const items = collectionItems(collection)
  return values.map((value) => items.find((item) => item.value === value)?.label ?? value).join(", ")
}

// Passed as the reason to api methods that take one, so the app can tell an agent's change
export const AGENT = "agent" as const

/** Presses the named button in `container`, like a dialog's "Save" */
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

/** Its content while shown, else its trigger, so a closed popup is still listed */
export const contentOrTrigger = (scope: Scope, content: Part, trigger: Part) => {
  const el = elementOf(scope, content)
  return isShown(el) ? el : (elementOf(scope, trigger) ?? el)
}
