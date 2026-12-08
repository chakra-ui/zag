import { createNormalizer } from "@zag-js/types"
import { type RunningMachine, subscribeMachines } from "@zag-js/core"
import type { ActionContext, AgentDescriptor, AgentItem, Expected } from "./components"
import { oneOf, toBoolean, toText } from "./components/shared"
import {
  blockedOf,
  buttonsIn,
  fillValue,
  fold,
  frames,
  sectionsOf,
  isOffLimits,
  isSecret,
  isShown,
  matchText,
  nameOf,
  REDACTED,
  rowOf,
  textOf,
  warnMisspelledMarks,
  wordsOf,
} from "./dom"

/** One component as an agent sees it. */
export interface AgentEntry {
  ref: string
  component: string
  label?: string | undefined
  row?: string | undefined
  /** The sections that hold it, like a tab and an accordion item. */
  in?: string[] | undefined
  /** True when a closed section hides it. A step on it opens the section. */
  hidden?: boolean | undefined
  /** True for a component that left the page with its closed section, with the value it had. A step on it opens the section. */
  offPage?: boolean | undefined
  items?: AgentItem[] | undefined
  text?: string[] | undefined
  buttons?: string[] | undefined
  confirm?: string | undefined
  /** True when a person couldn't change it either, like a disabled switch or one behind a modal dialog. */
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  actions: string[]
  [state: string]: unknown
}

/** A step whose value the app refused or changed: what it asked for and what the page kept. */
export interface AgentRejection {
  step: number
  ref: string
  label?: string | undefined
  requested: unknown
  committed: unknown
}

/** What `query` looks for. Pass at least one. */
export interface AgentQuery {
  /** Words of a label, row text or section, or of one of a component's items. */
  text?: string | undefined
  /** One component by ref or label, whose items come back, 50 at a time. */
  within?: string | undefined
  kind?: string | undefined
  /** Also read what closed tabs and sections hold, opening each in turn and putting it back. */
  closed?: boolean | undefined
  /** With `within`, how many items to skip, to read past the first 50. */
  from?: number | undefined
}

export interface AgentStep {
  ref: string
  action: string
  args?: unknown[]
}

/** A step the agent asks to run, for `allow` to decide. */
export interface AgentAction extends AgentStep {
  component: string
  label?: string | undefined
  /** What `data-agent-confirm` says the step does, when a person must approve it. */
  confirm?: string | undefined
  /** The element the step acts on, like the button it presses, so an app can point at it before it runs. */
  el?: Element | undefined
}

export interface AllowContext {
  /** Aborts when the step stops waiting for the answer: its call was cancelled, or nobody answered in time. */
  signal: AbortSignal
}

/** Decides a step: true runs it, false refuses it. A promise lets the app ask a person first. */
export type Allow = (action: AgentAction, context: AllowContext) => boolean | Promise<boolean>

/** For one `act` call, beside the bridge's own options, like a browser agent's rules from `registerTools`. */
export interface ActOptions {
  /** Asked for every step before it runs, and again when the button it presses is marked `data-agent-confirm`. */
  allow?: Allow | undefined
  /** Cancels the call: an answer still pending fails, and no step after it runs. */
  signal?: AbortSignal | undefined
}

export interface CreateAgentOptions {
  /**
   * Decides each step on an element marked `data-agent-confirm`, for the person. Without it those steps fail with
   * "Needs a person".
   */
  allow?: Allow
  /** How long a step waits for an `allow` to answer before it fails, in milliseconds. 5 minutes by default. */
  timeout?: number | undefined
  /**
   * The machines the bridge understands, like `[tabsAgent, selectAgent]`, or `allComponents` for every one this
   * package describes. Only these are bundled.
   */
  components: AgentDescriptor[]
}

// The bridge reads api methods only, so props are passed through untouched.
const normalize = createNormalizer((props) => props)

// What every component on the page is, read fresh on each call.
interface Live {
  ref: string
  kind: string
  el: HTMLElement
  shown: boolean
  label?: string | undefined
  row?: string | undefined
  in: string[]
  /** The tab panel or accordion item it sits in, if any. */
  section: Element | null
  state: Record<string, unknown>
  /** Why a person couldn't change it either. */
  blocked?: "disabled" | "read-only" | undefined
  items?: AgentItem[] | undefined
  descriptor?: AgentDescriptor | undefined
  running?: RunningMachine | undefined
  actions: string[]
}

// A component with a value that left the page with its closed section, as it last was.
interface Remembered {
  ref: string
  kind: string
  label?: string | undefined
  in: string[]
  /** The state key its value had, like `value` or `checked`. */
  key: string
  value: unknown
  el: Element
  section: Element | null
}

const sectionSelector = "[role='tabpanel'][aria-labelledby], [role='region'][aria-labelledby]"
const sectionOf = (el: Element) => el.parentElement?.closest(sectionSelector) ?? null
// It left because its section closed and unmounted, not because the app removed it.
const leftWithSection = (item: { section: Element | null }) => !!item.section && !item.section.isConnected
// At most this many components that came onto the page are listed by name after an act.
const addedLimit = 30
// A line in `added` lists a component's items when it has at most this many.
const lineItemLimit = 6

const limit = 100
// At most this many components are named in an error.
const listLimit = 30
// How long a press waits for a button that shows it's busy, like a save that's still running.
const busyLimit = 15_000

// How many closed places a step's search opens at most, and how deep: a tab, then a section in it.
const searchLimit = 30
const searchDepth = 2

// Actions that move a component along, which fail when it has nowhere to go and stays as it was.
const moves = new Set(["increment", "decrement", "next", "previous"])

// With `closed` alone, how many components each closed place shows in a query.
const closedRows = 3

// A name that fits no component on the page, which a step's search then looks for behind closed places.
class Unfound extends Error {}

// Hidden by a closed section a step can open, not by being off the page.
const hidesIn = (el: Element) => !!el.parentElement?.closest("[hidden][aria-labelledby]")

export function createAgent(options: CreateAgentOptions) {
  const descriptors = options.components
  const machines = new Set<RunningMachine>()
  subscribeMachines({
    onStart: (running) => machines.add(running),
    onStop: (running) => machines.delete(running),
  })

  // Refs stay the same while an element stays on the page.
  const refs = new WeakMap<object, string>()
  let nextRef = 0
  const refOf = (key: object) => {
    let ref = refs.get(key)
    if (!ref) {
      ref = `c${++nextRef}`
      refs.set(key, ref)
    }
    return ref
  }

  const descriptorOf = (running: RunningMachine) => descriptors.find((d) => d.machine === running.machine)
  const apiOf = (running: RunningMachine, descriptor: AgentDescriptor) =>
    descriptor.connect(running.getService(), normalize)

  // A menu's content, whose items belong to the menu, not the page. Other popups name theirs with `container`.
  const ownedSelector = "[data-menu-content]"
  // Zag marks each part with `data-<scope>-<part>="<machine id>"`, and gives the rest, like a hidden input, an id
  // that starts with the machine's.
  const isPart = (el: Element, ids: Set<string>) =>
    Array.from(el.attributes).some((attr) => attr.name.startsWith("data-") && ids.has(attr.value)) ||
    (!!el.id && [...ids].some((id) => el.id.startsWith(`${id}:`)))

  function scan(): Live[] {
    const found: Live[] = []
    // Popups' contents, like a dialog's or a popover's, whose fields and buttons belong to them.
    const owned: Element[] = []
    const isOwned = (el: Element) => !!el.closest(ownedSelector) || owned.some((container) => container.contains(el))
    for (const running of machines) {
      const descriptor = descriptorOf(running)
      if (!descriptor) continue
      const scope = running.getService().scope
      const el = descriptor.element(scope)
      if (!el || !el.isConnected || isOffLimits(el)) continue
      const api = apiOf(running, descriptor)
      const container = descriptor.container?.(scope)
      if (container) owned.push(container)
      const label = descriptor.name?.(scope, api) ?? nameOf(el, false)
      const blocked = blockedOf(el)
      const state = descriptor.state(api, scope)
      // A component inside data-agent-secret, like a group of private choices: its value stays private.
      if (el.closest("[data-agent-secret]")) {
        const key = descriptor.value ?? ("value" in state ? "value" : "checked" in state ? "checked" : undefined)
        if (key && key in state) state[key] = REDACTED
      }
      found.push({
        ref: refOf(running),
        kind: descriptor.kind,
        el,
        shown: isShown(el),
        label,
        row: rowOf(el, label),
        in: sectionsOf(el),
        section: sectionOf(el),
        state,
        items: descriptor.items?.(api, scope),
        descriptor,
        running,
        blocked,
        actions: blocked ? [] : Object.keys(descriptor.actions),
      })
    }
    const doc = globalThis.document
    const ids = new Set(Array.from(machines, (running) => running.getService().scope.id).filter(Boolean) as string[])
    // Plain text fields, which Zag leaves to the page.
    for (const el of doc.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")) {
      if (isPart(el, ids) || el.type === "hidden" || el.type === "checkbox" || el.type === "radio") continue
      if (isOffLimits(el) || isOwned(el)) continue
      const label = nameOf(el)
      const blocked = blockedOf(el)
      found.push({
        ref: refOf(el),
        kind: "field",
        el,
        shown: isShown(el),
        label,
        row: rowOf(el, label),
        in: sectionsOf(el),
        section: sectionOf(el),
        state: { value: isSecret(el) ? REDACTED : el.value },
        blocked,
        actions: blocked ? [] : ["setValue"],
      })
    }
    // Plain buttons, like a form's save.
    for (const el of doc.querySelectorAll<HTMLElement>("button")) {
      if (isPart(el, ids) || isOffLimits(el) || isOwned(el)) continue
      const label = nameOf(el)
      const blocked = blockedOf(el)
      found.push({
        ref: refOf(el),
        kind: "button",
        el,
        shown: isShown(el),
        label,
        row: rowOf(el, label),
        in: sectionsOf(el),
        section: sectionOf(el),
        state: {},
        blocked,
        actions: blocked ? [] : ["press"],
      })
    }
    // On the page, or one step away behind a closed section.
    const result = found.filter((live) => live.shown || hidesIn(live.el))
    remember(result)
    warnMisspelledMarks(doc)
    return result
  }

  // Values of components whose section closed and unmounted, by key, so a result still has them.
  const memory = new Map<string, Remembered>()
  function remember(result: Live[]) {
    const present = new Set<string>()
    for (const live of result) {
      const valueKey = valueKeyOf(live)
      // A secret's value isn't kept once it leaves the page.
      if (!valueKey || live.state[valueKey] === REDACTED) continue
      const key = keyOf(live)
      present.add(key)
      memory.set(key, { ...live, key: valueKey, value: live.state[valueKey] })
    }
    for (const [key, item] of memory) {
      if (!present.has(key) && !leftWithSection(item)) memory.delete(key)
    }
  }
  const offPage = () => [...memory.values()].filter((item) => !item.el.isConnected)

  function entryOf(live: Live): AgentEntry {
    const entry: AgentEntry = { ref: live.ref, component: live.kind, actions: live.actions }
    if (live.label) entry.label = live.label
    if (live.row) entry.row = live.row
    if (live.in.length) entry.in = live.in
    if (!live.shown) entry.hidden = true
    Object.assign(entry, live.state)
    if (live.items?.length && live.items.length <= 10) entry.items = live.items
    if (live.descriptor && live.running) {
      const scope = live.running.getService().scope
      const text = live.descriptor.text?.(scope)
      if (text?.length) entry.text = text
      const container = live.descriptor.container?.(scope)
      const buttons = buttonsIn(container).map((el) => nameOf(el) ?? "")
      if (buttons.length) entry.buttons = buttons
    }
    const confirm = confirmsOf([live.el, ...closedTriggersOf(live.el)])
    if (confirm) entry.confirm = confirm
    if (live.blocked === "disabled") entry.disabled = true
    if (live.blocked === "read-only") entry.readOnly = true
    return entry
  }

  const wordsOfLive = (live: Live) => wordsOf([live.label, live.row, ...live.in].filter(Boolean).join(" "))

  // A component by ref, by the words of its label, row or section, by an item it offers, or by its kind.
  function find(all: Live[], ref: string, action: string): Live {
    const byRef = all.find((live) => live.ref === ref)
    if (byRef) return byRef
    const words = wordsOf(ref)
    const needle = fold(ref.trim())
    // "Email > Deploy failures": the places it's in, then its whole label.
    const path = ref.split(">").map((part) => part.trim())
    const label = fold(path.at(-1) ?? "")
    const places = wordsOf(path.slice(0, -1).join(" "))
    const inWords = (live: Live) => wordsOf(live.in.join(" "))
    const tiers = [
      path.length > 1
        ? all.filter(
            (live) =>
              !!live.label && fold(live.label) === label && places.every((word) => inWords(live).includes(word)),
          )
        : [],
      all.filter((live) => words.length > 0 && words.every((word) => wordsOfLive(live).includes(word))),
      all.filter((live) => live.items?.some((item) => fold(item.label) === needle || fold(item.value) === needle)),
      all.filter((live) => fold(live.kind) === needle),
    ]
    for (const near of tiers) {
      if (near.length === 0) continue
      if (near.length === 1) return near[0]
      const able = near.filter((live) => live.actions.includes(action))
      if (able.length === 1) return able[0]
      const shown = (able.length ? able : near).filter((live) => live.shown)
      if (shown.length === 1) return shown[0]
      const which = (able.length ? able : near)
        .slice(0, listLimit)
        .map((live) => `${live.ref} (${[live.kind, live.label, ...live.in].filter(Boolean).join(", ")})`)
        .join("; ")
      throw new Error(`"${ref}" matches more than one component: ${which}. Use a ref.`)
    }
    const labels = all
      .map((live) => live.label)
      .filter(Boolean)
      .slice(0, listLimit)
    // A closed tab or accordion item may hold it, unmounted, where nothing can find it yet.
    const sections = all
      .filter((live) => live.descriptor?.reveal && live.items?.length)
      .map((live) => `${live.label ?? live.kind} (${live.ref}): ${live.items!.map((item) => item.label).join(", ")}`)
    const behind = sections.length
      ? ` It may be behind one of these, which a step can open first: ${sections.join("; ")}.`
      : ""
    throw new Unfound(`Nothing named "${ref}". On the page: ${labels.join(", ")}.${behind}`)
  }

  // How long a step waits for an `allow` to answer.
  const wait = options.timeout ?? 300_000
  const stepName = (action: AgentAction) => `${action.action} on ${action.label ?? action.ref}`
  // What a refusal names: the item or button for open and press, never a value, which may be a secret's.
  const refusedName = (action: AgentAction) => {
    const named = (action.action === "open" || action.action === "press") && action.args?.length
    return named
      ? `${action.action} ${JSON.stringify(String(action.args![0]))} on ${action.label ?? action.ref}`
      : stepName(action)
  }

  // One answer from an `allow`. It fails when the call is cancelled or nobody answers in time, and the signal it
  // gives `allow` aborts then, so a prompt can close.
  async function ask(allow: Allow, action: AgentAction, extra: ActOptions): Promise<boolean> {
    const cancelled = () => new Error(`Cancelled: ${stepName(action)} didn't run.`)
    if (extra.signal?.aborted) throw cancelled()
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let onAbort: (() => void) | undefined
    try {
      return await new Promise<boolean>((resolve, reject) => {
        const stop = (error: Error) => {
          controller.abort()
          reject(error)
        }
        timer = setTimeout(() => stop(new Error(`Nobody answered in time: ${stepName(action)} didn't run.`)), wait)
        onAbort = () => stop(cancelled())
        extra.signal?.addEventListener("abort", onAbort, { once: true })
        Promise.resolve()
          .then(() => allow(action, { signal: controller.signal }))
          .then((answer) => resolve(!!answer), reject)
      })
    } finally {
      clearTimeout(timer)
      if (onAbort) extra.signal?.removeEventListener("abort", onAbort)
    }
  }

  // The caller's `allow`, like the browser agent's rules from `registerTools`, for every step and every place a
  // step opens.
  async function check(action: AgentAction, extra: ActOptions) {
    if (extra.allow && !(await ask(extra.allow, action, extra)))
      throw new Error(`The app refused ${refusedName(action)}.`)
  }

  // The person's answer for a step that touches data-agent-confirm: through the bridge's own `allow`, or, when it
  // has none, the caller's, which `check` already asked with the same marks.
  async function confirmWith(action: AgentAction, extra: ActOptions, what: string) {
    if (!action.confirm) return
    if (options.allow) {
      if (!(await ask(options.allow, action, extra))) throw new Error(`The person said no to "${action.confirm}".`)
      return
    }
    if (!extra.allow) throw new Error(`Needs a person: "${action.confirm}". Ask them to ${what} themselves.`)
  }

  // Opening a place to reach or look for a step's component, like another tab, as `allow` sees it.
  function openAction(owner: Live, label: string, step: AgentStep): AgentAction {
    const place = owner.descriptor?.closed?.(
      () => apiOf(owner.running!, owner.descriptor!),
      owner.running!.getService().scope,
    )
    const el = place?.find((candidate) => fold(candidate.label) === fold(label))?.trigger ?? owner.el
    const confirm = confirmsOf([el])
    return {
      ref: step.ref,
      action: "open",
      args: [label],
      component: owner.kind,
      label: owner.label,
      ...(confirm ? { confirm } : {}),
      el,
    }
  }

  // Asks before a step opens a place to reach its component: the caller's `allow` for every one, and the person for
  // one marked data-agent-confirm.
  async function mayOpen(owner: Live, label: string, step: AgentStep, extra: ActOptions) {
    const action = openAction(owner, label, step)
    if (action.el !== owner.el && action.el && blockedOf(action.el)) {
      throw new Error(`${label} is disabled: a person can't open it either.`)
    }
    await check(action, extra)
    await confirmWith(action, extra, `open "${label}"`)
  }

  // A remembered component whose section unmounted: open its sections, outermost first, so it mounts again.
  async function reopen(step: AgentStep, extra: ActOptions) {
    const ref = step.ref
    const words = wordsOf(ref)
    const matches = offPage().filter(
      (item) =>
        item.ref === ref ||
        (words.length > 0 &&
          words.every((word) => wordsOf([item.label, ...item.in].filter(Boolean).join(" ")).includes(word))),
    )
    if (matches.length !== 1) return false
    for (const section of matches[0].in) {
      const owner = scan().find(
        (live) => live.descriptor?.openItem && live.items?.some((item) => fold(item.label) === fold(section)),
      )
      if (!owner) continue
      const item = owner.items!.find((candidate) => fold(candidate.label) === fold(section))!
      await mayOpen(owner, item.label, step, extra)
      owner.descriptor!.openItem!(apiOf(owner.running!, owner.descriptor!), item.value)
      await frames()
    }
    return true
  }

  // A name that starts with a closed section's, like "Email Deploy failures" with the Email accordion item closed:
  // open that section, so what it holds mounts and the name can find it. Only when one section matches.
  async function openSectionNamed(step: AgentStep, extra: ActOptions) {
    const words = wordsOf(step.ref)
    const matches = scan().flatMap((live) => {
      if (!live.descriptor?.openItem || !live.items) return []
      return live.items
        .filter((item) => {
          const label = wordsOf(item.label)
          return label.length > 0 && label.length < words.length && label.every((word, index) => words[index] === word)
        })
        .map((item) => ({ live, item }))
    })
    if (matches.length !== 1) return false
    const { live, item } = matches[0]
    await mayOpen(live, item.label, step, extra)
    live.descriptor!.openItem!(apiOf(live.running!, live.descriptor!), item.value)
    await frames()
    return true
  }

  const tryFind = (ref: string, action: string) => {
    try {
      return find(scan(), ref, action)
    } catch (error) {
      if (error instanceof Unfound) return undefined
      throw error
    }
  }

  // Opens closed places one at a time, sections on this tab before other tabs, and in each the closed places it
  // brought, and gives `visit` what each one holds. A visit that returns true stops the walk and leaves its places
  // open; every other place goes back, also when the call is cancelled or nobody answers. The caller's `allow` is
  // asked before each one opens; a place marked data-agent-confirm or disabled stays closed, as a look never asks a
  // person.
  async function walkClosed(step: AgentStep, extra: ActOptions, visit: (where: string[], fresh: Live[]) => boolean) {
    let budget = searchLimit
    const ownersOf = (all: Live[]) => all.filter((live) => live.descriptor?.closed && live.running)
    async function look(owners: Set<string>, depth: number, where: string[]): Promise<boolean> {
      const all = scan()
      const candidates = ownersOf(all)
        .filter((live) => !owners.has(live.ref) || depth === 0)
        .filter((live) => !live.el.closest("[data-agent-confirm]") && !live.blocked)
        // Tabs last: a section on this tab is closer than another tab.
        .sort((a, b) => Number(a.kind === "tabs") - Number(b.kind === "tabs"))
      const known = new Set([...owners, ...ownersOf(all).map((live) => live.ref)])
      for (const owner of candidates) {
        const places = owner.descriptor!.closed!(
          () => apiOf(owner.running!, owner.descriptor!),
          owner.running!.getService().scope,
        )
        for (const place of places) {
          if (budget-- <= 0) return false
          if (place.trigger && (place.trigger.closest("[data-agent-confirm]") || blockedOf(place.trigger))) continue
          // A refused place stays closed and the look goes on; a cancel or no answer ends it.
          if (extra.allow && !(await ask(extra.allow, openAction(owner, place.label, step), extra))) continue
          const before = new Set(all.map((live) => live.ref))
          place.open()
          await frames()
          let stop = false
          try {
            const here = [...where, place.label]
            const fresh = scan().filter((live) => !before.has(live.ref))
            stop = visit(here, fresh) || (depth + 1 < searchDepth && (await look(known, depth + 1, here)))
          } finally {
            if (!stop) {
              place.undo()
              await frames()
            }
          }
          if (stop) return true
        }
      }
      return false
    }
    await look(new Set(), 0, [])
  }

  // A name nothing on the page fits: look behind closed places until the component is there. What was opened to
  // reach it stays open.
  async function search(step: AgentStep, extra: ActOptions) {
    // What each place held, for the error when nothing fits.
    const seen: string[] = []
    let found: Live | undefined
    await walkClosed(step, extra, (here, fresh) => {
      found = tryFind(step.ref, step.action)
      if (found) return true
      const named = fresh.filter((live) => live.label)
      if (named.length) {
        seen.push(
          `${here.join(" > ")}: ${named
            .map((live) => live.label)
            .slice(0, 12)
            .join(", ")}`,
        )
      }
      return false
    })
    return { found, seen }
  }

  const confirmOf = (el: Element) => el.closest("[data-agent-confirm]")?.getAttribute("data-agent-confirm") ?? undefined
  // Every mark the elements sit in, once each: a step that touches several needs the person for all of them.
  const confirmsOf = (els: (Element | null | undefined)[]) => {
    const all = new Set(els.flatMap((el) => (el && confirmOf(el)) || []))
    return all.size ? [...all].join("; ") : undefined
  }
  // The triggers of the closed sections that hide an element, like its tab, which a step on it opens.
  function closedTriggersOf(el: Element) {
    const triggers: Element[] = []
    let node = el.parentElement?.closest("[hidden][aria-labelledby]")
    while (node) {
      for (const id of node.getAttribute("aria-labelledby")!.split(/\s+/)) {
        const trigger = node.ownerDocument.getElementById(id)
        if (trigger) triggers.push(trigger)
      }
      node = node.parentElement?.closest("[hidden][aria-labelledby]")
    }
    return triggers
  }
  // The elements of the items a step names, like a select's option, so a mark on one counts while its list is closed.
  function itemElementsOf(live: Live, args: unknown[]) {
    const id = live.running?.getService().scope.id
    if (!live.items?.length || !id) return []
    const values = args.flat().flatMap((arg) => {
      const wanted = fold(String(arg ?? ""))
      const item = live.items!.find((one) => fold(one.value) === wanted || fold(one.label) === wanted)
      return item ? [item.value] : []
    })
    if (!values.length) return []
    const ids = new Set([id])
    return Array.from(live.el.ownerDocument.querySelectorAll<HTMLElement>("[data-value]")).filter(
      (el) => values.includes(el.dataset.value!) && isPart(el, ids),
    )
  }
  const actionOf = (step: AgentStep, live: Live, confirm?: string, el: Element = live.el): AgentAction => ({
    ...step,
    args: step.args ?? [],
    component: live.kind,
    label: live.label,
    ...(confirm ? { confirm } : {}),
    el,
  })
  // What a person would be asked to do themselves.
  const verbOf = (step: AgentStep, live: Live) => {
    const name = JSON.stringify(live.label ?? live.kind)
    if (step.action === "press") return `press ${step.args?.length ? JSON.stringify(String(step.args[0])) : name}`
    if (step.action === "open" || step.action === "close") return `${step.action} ${name}`
    return `change ${name}`
  }

  // A press on a button marked data-agent-confirm that the step's own marks didn't cover, like a menu item or a
  // dialog's button: the caller's `allow` and the person decide on it.
  async function confirmPress(target: Element, step: AgentStep, live: Live, extra: ActOptions, covered?: string) {
    const confirm = confirmOf(target)
    if (!confirm || covered?.split("; ").includes(confirm)) return
    const action = actionOf(step, live, confirm, target)
    await check(action, extra)
    await confirmWith(action, extra, `press ${JSON.stringify(nameOf(target) ?? textOf(target))}`)
  }

  // Opens the closed tabs or accordion items that hold the element, outermost first.
  async function reveal(el: Element) {
    for (let tries = 0; tries < 4 && !isShown(el); tries++) {
      let opened = false
      for (const running of machines) {
        const descriptor = descriptorOf(running)
        if (descriptor?.reveal?.(apiOf(running, descriptor), running.getService().scope, el)) opened = true
      }
      if (!opened) break
      await frames()
    }
  }

  // A pressed button that shows it's busy, like a save with aria-busy, is waited for, up to 15 seconds. False when
  // it's still busy then.
  async function settled(el: Element) {
    await frames()
    const busy = () =>
      el.isConnected &&
      (el.getAttribute("aria-busy") === "true" || el.hasAttribute("data-loading") || el.hasAttribute("data-pending"))
    const end = Date.now() + busyLimit
    while (busy() && Date.now() < end) await new Promise((resolve) => setTimeout(resolve, 50))
    return !busy()
  }

  // Checks a component's value, checked state or row text against what a step expects, without changing it.
  function expectOn(live: Live, wanted: unknown): Ran {
    const name = live.label ?? live.kind
    const what = `expect ${JSON.stringify(wanted)} on ${name}`
    const key = valueKeyOf(live)
    const now = key ? live.state[key] : undefined
    if (now === REDACTED) throw new Error(`${name} is private: its value can't be checked.`)
    const same = (value: unknown) =>
      JSON.stringify(value) === JSON.stringify(wanted) ||
      (typeof wanted === "string" && typeof value === "string" && fold(value) === fold(wanted))
    const checked = "checked" in live.state ? live.state.checked : undefined
    const matches =
      typeof wanted === "boolean"
        ? same(checked ?? now)
        : same(now) ||
          (Array.isArray(now) && now.length === 1 && same(now[0])) ||
          (typeof wanted === "string" && !!live.row && fold(live.row).includes(fold(wanted)))
    if (!matches) {
      const shown = typeof wanted === "boolean" ? (checked ?? now) : key ? now : live.row
      throw new Error(`${name} is ${JSON.stringify(shown ?? null)}, not ${JSON.stringify(wanted)}.`)
    }
    return { what, ref: live.ref, label: live.label, row: live.row }
  }

  // What a step did, and what it asked for when it set a value, so `act` can check the page kept it.
  interface Ran {
    what: string
    ref: string
    label?: string | undefined
    expected?: Expected | void
    /** Its row text and value before the step, for a component a step's search brought onto the page. */
    row?: string | undefined
    value?: { key: string; value: unknown } | undefined
    /** Its whole state before the step, to tell a step that changed nothing. */
    before?: string | undefined
    /** Something the step chose that the agent should know, like a value that was also another item's label. */
    warning?: string | undefined
  }

  async function run(step: AgentStep, extra: ActOptions): Promise<Ran> {
    const action = step.action
    const args = step.args ?? []
    let live: Live
    try {
      live = find(scan(), step.ref, action)
    } catch (error) {
      if (!(error instanceof Unfound)) throw error
      if ((await reopen(step, extra)) || (await openSectionNamed(step, extra))) {
        const back = offPage().find((item) => item.ref === step.ref)
        live = find(scan(), back?.label ?? step.ref, action)
      } else {
        const { found, seen } = await search(step, extra)
        if (!found) {
          const behind = seen.length ? ` Behind closed places: ${seen.join("; ")}.` : ""
          throw new Unfound(`${error.message.replace(/ It may be behind .*$/, "")}${behind}`)
        }
        live = found
      }
    }
    // expect only reads, so it asks no one and opens nothing more: a mismatch fails the step, and the steps
    // after it, like a save, don't run.
    if (action === "expect") return expectOn(live, args[0])
    if (live.blocked) {
      throw new Error(`${live.label ?? live.kind} is ${live.blocked}: a person can't change it either.`)
    }
    // Every mark the step touches: its component, the closed sections it opens to reach it, and the items it names.
    const confirm = confirmsOf([live.el, ...closedTriggersOf(live.el), ...itemElementsOf(live, args)])
    // Asked before its closed section opens, which is part of the step.
    const asked = actionOf(step, live, confirm)
    await check(asked, extra)
    await confirmWith(asked, extra, verbOf(step, live))
    if (!live.shown) {
      await reveal(live.el)
      live = scan().find((next) => next.ref === live.ref) ?? live
    }
    // What a secret field was given stays out of the result, like its value.
    const shownArgs = live.state.value === REDACTED ? [REDACTED] : args
    let what = `${action}${args.length ? ` ${JSON.stringify(shownArgs)}` : ""} on ${live.label ?? live.kind}`
    const valueKey = valueKeyOf(live)
    const was = {
      row: live.row,
      value: valueKey ? { key: valueKey, value: live.state[valueKey] } : undefined,
      before: JSON.stringify(live.state),
    }

    if (live.kind === "field") {
      if (action !== "setValue") throw new Error(`A field takes setValue, not ${action}.`)
      const input = live.el as HTMLInputElement
      const text = toText(oneOf(args))
      // No more than a person could type into it.
      const value = input.maxLength >= 0 ? text.slice(0, input.maxLength) : text
      if (value !== text) what += ` (cut to its ${input.maxLength} characters)`
      fillValue(input, value)
      return { what, ref: live.ref, label: live.label, expected: { key: "value", value }, ...was }
    }
    if (live.kind === "button") {
      if (action !== "press") throw new Error(`A button takes press, not ${action}.`)
      await confirmPress(live.el, step, live, extra, confirm)
      live.el.click()
      if (!(await settled(live.el))) what += " (still running after 15 seconds)"
      return { what, ref: live.ref, label: live.label, ...was }
    }

    const descriptor = live.descriptor!
    const running = live.running!
    const scope = running.getService().scope
    // open and close stand in for setOpen on components without their own, like a menu, and setValue for press on
    // one that only presses, like a menu's "Admin" for its "Make admin".
    const viaSetOpen = !descriptor.actions[action] && (action === "open" || action === "close")
    const viaPress = !descriptor.actions[action] && action === "setValue" && !!descriptor.actions.press
    const handler = viaSetOpen
      ? descriptor.actions.setOpen
      : viaPress
        ? descriptor.actions.press
        : descriptor.actions[action]
    if (!handler) throw new Error(`${descriptor.kind} takes ${live.actions.join(", ")}, not ${action}.`)
    const items = () => descriptor.items?.(apiOf(running, descriptor), scope) ?? []
    const openBefore = live.state.open
    let warning: string | undefined
    const context: ActionContext = {
      api: () => apiOf(running, descriptor),
      prop: (key) => running.getService().prop(key),
      scope,
      args: viaSetOpen ? [action === "open"] : args,
      item(arg) {
        const wanted = fold(String(arg ?? ""))
        const all = items()
        // A value before a label: on a list whose values are numbers, "2" may be one item's value and another's label.
        const byValue = all.find((item) => fold(item.value) === wanted)
        const byLabel = all.find((item) => fold(item.label) === wanted)
        if (byValue && byLabel && byValue !== byLabel) {
          warning = `"${String(arg)}" is ${byValue.label}'s value and ${byLabel.label}'s label: chose ${byValue.label}.`
        }
        // A press takes a near miss of an item's text, like a menu's "Admin" for "Make admin".
        const match =
          byValue ??
          byLabel ??
          (action === "press" || viaPress ? matchText(all, String(arg ?? ""), (item) => [item.label]) : undefined)
        if (!match) {
          // A secret group's choices stay out of the error, like its value.
          const list =
            live.state[valueKey ?? ""] === REDACTED ? "" : ` Items: ${all.map((item) => item.label).join(", ")}.`
          throw new Error(`No item "${String(arg)}".${list}`)
        }
        if (itemElementsOf(live, [match.value]).some((el) => blockedOf(el))) {
          throw new Error(`${match.label} is disabled: a person can't choose it either.`)
        }
        return match
      },
      async press(button) {
        // A near miss, like "Admin" for "Make admin": the caller's `allow` decides on what is really pressed, and
        // `done` says it.
        const pressed = nameOf(button) ?? textOf(button)
        const asked = String(args[0] ?? "")
        const exact = [pressed, button.dataset.value].some((text) => !!text && fold(text.trim()) === fold(asked.trim()))
        const near = !!asked && !!pressed && !exact
        if (near) {
          const really = { ...actionOf(step, live, confirmOf(button), button), args: [pressed] }
          await check(really, extra)
          what = `press ${JSON.stringify([pressed])} (asked ${JSON.stringify(asked)}) on ${live.label ?? live.kind}`
        }
        if (blockedOf(button)) throw new Error(`${pressed} is disabled: a person can't press it either.`)
        await confirmPress(button, step, live, extra, confirm)
        button.click()
        if (!(await settled(button))) what += " (still running after 15 seconds)"
      },
    }
    let expected: Expected | void
    try {
      expected = await handler(context)
    } catch (error) {
      // A popup the step opened to find its button closes again, like a menu whose item was refused.
      const reopened = descriptor.state(apiOf(running, descriptor), scope).open === true
      if (openBefore === false && reopened && descriptor.actions.setOpen) {
        await descriptor.actions.setOpen({ ...context, args: [false] })
      }
      throw error
    }
    // Opening and closing a popup has a state to check, so an app that cancels it fails the step.
    if (!expected && (viaSetOpen || action === "setOpen")) {
      const wanted = viaSetOpen ? action === "open" : toBoolean(oneOf(args))
      if ("open" in live.state) {
        expected = { key: "open", value: wanted }
      } else {
        await frames()
        const now = (apiOf(running, descriptor) as { open?: unknown }).open
        if (typeof now === "boolean" && now !== wanted) {
          throw new Error(`The page kept ${live.label ?? live.kind} ${now ? "open" : "closed"}.`)
        }
      }
    }
    return { what, ref: live.ref, label: live.label, expected, ...was, ...(warning ? { warning } : {}) }
  }

  // The step's value against what the page kept, once the app answered. A component that left the page, like a
  // dialog that unmounts as it closes, has nothing left to compare.
  function rejectionOf(index: number, ran: Ran, now: Live[]): AgentRejection | undefined {
    const expected = ran.expected
    if (!expected) return undefined
    const live = now.find((next) => next.ref === ran.ref)
    if (!live || !(expected.key in live.state)) return undefined
    const committed = live.state[expected.key]
    // A secret field's value can't be read back, so there's nothing to compare.
    if (committed === REDACTED) return undefined
    const holds = expected.holds
      ? expected.holds(committed)
      : JSON.stringify(committed) === JSON.stringify(expected.value)
    if (holds) return undefined
    return { step: index, ref: ran.ref, label: ran.label, requested: expected.value, committed }
  }

  const keyOf = (live: Pick<Live, "in" | "label" | "kind">) => [...live.in, live.label ?? live.kind].join(" › ")
  // The state key that holds its value, if it has one.
  const valueKeyOf = (live: Live) => {
    const declared = live.descriptor?.value
    if (declared) return declared in live.state ? declared : undefined
    if ("value" in live.state) return "value"
    if ("checked" in live.state) return "checked"
    return undefined
  }

  // A component with no name, value, items or actions, like an unlabelled scroll area, says nothing to an agent.
  const listed = (live: Live) => !!live.label || live.actions.length > 0 || !!valueKeyOf(live) || !!live.items?.length

  const offPageEntry = (item: Remembered): AgentEntry => ({
    ref: item.ref,
    component: item.kind,
    actions: [],
    ...(item.label ? { label: item.label } : {}),
    ...(item.in.length ? { in: item.in } : {}),
    [item.key]: item.value,
    offPage: true,
  })

  function snapshot(): AgentEntry[] {
    const all = scan().filter(listed)
    const entries = [...all.map(entryOf), ...offPage().map(offPageEntry)]
    const total = entries.length
    entries.splice(limit)
    if (total > limit) {
      entries.push({
        ref: "more",
        component: "more",
        actions: [],
        text: [`${total - limit} more components. Use query to find them.`],
      })
    }
    return entries
  }

  async function queryNow(input: AgentQuery, extra: ActOptions) {
    if (input.from != null && !input.within) return { error: "from reads a list past its first 50: pass within too." }
    if (!input.text && !input.within && !input.kind && !input.closed) {
      return { error: "Pass text, within, kind, or closed: true." }
    }
    const words = wordsOf(input.text ?? "")
    if (input.within) {
      try {
        const live = find(scan(), input.within, "")
        const matched = (live.items ?? []).filter((item) => words.every((word) => wordsOf(item.label).includes(word)))
        const from = Math.max(0, Math.floor(Number(input.from ?? 0)) || 0)
        const items = matched.slice(from, from + 50)
        const more = matched.length - from - items.length
        return { ref: live.ref, label: live.label, items, ...(more > 0 ? { more } : {}) }
      } catch (error) {
        return { error: String((error as Error).message) }
      }
    }
    const matches = (live: Live) =>
      listed(live) &&
      (!input.kind || fold(live.kind) === fold(input.kind)) &&
      (words.every((word) => wordsOfLive(live).includes(word)) ||
        !!live.items?.some((item) => words.every((word) => wordsOf(item.label).includes(word))))
    const entries = scan().filter(matches).map(entryOf)
    let more = 0
    if (input.closed) {
      // With closed alone, each place shows its first few; text or kind finds the rest.
      const alone = !input.text && !input.kind
      const seen = new Set(entries.map((entry) => entry.ref))
      try {
        await walkClosed({ ref: input.text ?? "query", action: "query" }, extra, (_here, fresh) => {
          const hits = fresh.filter((live) => matches(live) && !seen.has(live.ref))
          const shown = alone ? hits.slice(0, closedRows) : hits
          more += hits.length - shown.length
          for (const live of shown) {
            seen.add(live.ref)
            const { hidden: _hidden, ...entry } = entryOf(live)
            entries.push({ ...entry, actions: [], offPage: true })
          }
          return false
        })
      } catch (error) {
        return { error: String((error as Error).message) }
      }
    }
    more += Math.max(0, entries.length - limit)
    const result = entries.slice(0, limit)
    if (more)
      result.push({ ref: "more", component: "more", actions: [], text: [`${more} more. Use text to find them.`] })
    return result
  }

  // Every field's value, including ones that left the page with a closed section.
  const valuesOf = (all: Live[]) =>
    Object.fromEntries([
      ...offPage().map((item) => [keyOf(item), item.value]),
      ...all.flatMap((live) => {
        const valueKey = valueKeyOf(live)
        return valueKey ? [[keyOf(live), live.state[valueKey]]] : []
      }),
    ])

  // One short line for a component that came onto the page, with what it offers when that's short, like
  // "c20 menu: Actions for Jane Doe [Make admin, Remove]", so a step can use it without a query first.
  const lineOf = (live: Live) => {
    const entry = entryOf(live)
    const items = entry.items && entry.items.length <= lineItemLimit ? entry.items.map((item) => item.label) : []
    const offers = [...items, ...(entry.buttons ?? [])]
    const list = offers.length ? ` [${offers.join(", ")}]` : ""
    return `${live.ref} ${live.kind}${live.label ? `: ${live.label}` : ""}${list}`
  }

  // One call at a time: a call waiting for a person holds the next, so two calls' steps never interleave.
  let line: Promise<unknown> = Promise.resolve()
  function act(input: { steps: AgentStep[] }, extra: ActOptions = {}) {
    const result = line.then(() => actNow(input, extra))
    line = result.catch(() => undefined)
    return result
  }

  /**
   * Finds components without listing the page. `closed: true` also reads what closed tabs and sections hold, asking
   * `allow` before each one opens, and puts them back. Waits behind an `act` that's still running.
   */
  function query(input: AgentQuery = {}, extra: ActOptions = {}) {
    const result = line.then(() => queryNow(input ?? {}, extra))
    line = result.catch(() => undefined)
    return result
  }

  async function actNow(input: { steps: AgentStep[] }, extra: ActOptions) {
    const beforeAll = scan()
    const before = new Map(beforeAll.map((live) => [live.ref, live]))
    const valuesBefore = valuesOf(beforeAll)
    const done: string[] = []
    const rejected: AgentRejection[] = []
    const removed: string[] = []
    const rows: Record<string, string> = {}
    const warnings: string[] = []
    // What each step's own component changed to, by key.
    const stepped: Record<string, unknown> = {}
    let error: { step: number; message: string } | undefined
    // Compared after every step, so a row deleted on a tab a later step closes is still reported.
    // A refused value stops the steps after it, so a save at the end runs only when every change took.
    let previous = beforeAll
    const compare = (now: Live[]) => {
      const byRef = new Map(now.map((live) => [live.ref, live]))
      for (const live of previous) {
        const next = byRef.get(live.ref)
        // Gone while its section stayed, like a deleted row. A closed tab's fields aren't removed.
        if (!next && !leftWithSection(live)) removed.push(live.label ?? live.kind)
        // Text on its row changed, like a member's role.
        if (next?.row && live.row && next.row !== live.row) rows[next.label ?? next.ref] = next.row
      }
      previous = now
    }
    for (const [index, step] of (input.steps ?? []).entries()) {
      if (extra.signal?.aborted) {
        error = { step: index, message: `Cancelled: ${step.action} on ${step.ref} didn't run.` }
        break
      }
      try {
        const ran = await run(step, extra)
        await frames()
        const now = scan()
        const rejection = rejectionOf(index, ran, now)
        if (ran.warning) warnings.push(ran.warning)
        // A step that left its component as it was: a set to what it already held passes and says so, and a move
        // with nowhere to go, like a next on the last step, fails.
        const after = now.find((live) => live.ref === ran.ref)
        const unchanged = !!ran.before && !!after && JSON.stringify(after.state) === ran.before
        if (unchanged && !rejection && ran.expected && after.state[ran.expected.key] !== REDACTED) {
          done.push(
            `${ran.label ?? ran.ref} is already ${JSON.stringify(after.state[ran.expected.key])}, so nothing changed.`,
          )
        } else {
          done.push(ran.what)
        }
        if (unchanged && !ran.expected && moves.has(step.action)) {
          const steps = (input.steps ?? []).length - index - 1
          error = {
            step: index,
            message: `${ran.what} changed nothing.${steps ? ` The ${steps} step${steps > 1 ? "s" : ""} after it didn't run.` : ""}`,
          }
          compare(now)
          break
        }
        compare(now)
        // The step's own component, which may have come onto the page during the step, like a row on a tab its
        // search opened, so the comparisons above never saw it before.
        const target = now.find((live) => live.ref === ran.ref)
        if (target?.row && ran.row && target.row !== ran.row) rows[target.label ?? target.ref] = target.row
        if (target && ran.value && ran.value.key in target.state) {
          const value = target.state[ran.value.key]
          if (JSON.stringify(value) !== JSON.stringify(ran.value.value)) stepped[keyOf(target)] = value
        }
        if (rejection) {
          rejected.push(rejection)
          const kept = JSON.stringify(rejection.committed)
          const steps = (input.steps ?? []).length - index - 1
          error = {
            step: index,
            message: `The page kept ${kept}, not ${JSON.stringify(rejection.requested)}, on ${rejection.label ?? rejection.ref}.${steps ? ` The ${steps} step${steps > 1 ? "s" : ""} after it didn't run.` : ""}`,
          }
          break
        }
      } catch (caught) {
        error = {
          step: index,
          message: String((caught as Error)?.message ?? caught),
        }
        break
      }
    }
    await frames()
    const after = scan()
    compare(after)
    const values = valuesOf(after)
    const changed: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(values)) {
      if (key in valuesBefore && JSON.stringify(valuesBefore[key]) !== JSON.stringify(value)) changed[key] = value
      else if (!(key in valuesBefore) && key in stepped) changed[key] = value
    }
    const fresh = after.filter((live) => !before.has(live.ref) && listed(live))
    const added = fresh.slice(0, addedLimit).map(lineOf)
    if (fresh.length > addedLimit) added.push(`and ${fresh.length - addedLimit} more: use query to find them`)
    return {
      ok: !error && rejected.length === 0,
      done,
      ...(error ? { error } : {}),
      ...(rejected.length ? { rejected } : {}),
      changed,
      ...(Object.keys(rows).length ? { rows } : {}),
      ...(removed.length ? { removed } : {}),
      ...(added.length ? { added } : {}),
      ...(warnings.length ? { warnings } : {}),
      values,
    }
  }

  return { snapshot, query, act }
}

export type Agent = ReturnType<typeof createAgent>

export { textOf }
