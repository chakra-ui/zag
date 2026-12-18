import { createNormalizer } from "@zag-js/types"
import { Timeout } from "@zag-js/dom-query"
import { type RunningMachine, subscribeMachines } from "@zag-js/core"
import type { ActionContext, AgentDescriptor, AgentItem, Expected } from "./components/shared"
import { oneOf, toBoolean, toText } from "./components/shared"
import {
  type AgentChange,
  type AgentChangeListener,
  type AgentChanges,
  createChangeFeed,
  createChangeLog,
  type ObservedComponent,
} from "./observe"
import {
  blockedOf,
  buttonsIn,
  disabledSelector,
  errorOf,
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
  /** The machine it runs on, like `select`, or `field` and `button` for plain elements */
  kind: string
  label?: string | undefined
  row?: string | undefined
  /** The sections that hold it, like a tab and an accordion item. */
  sections?: string[] | undefined
  /** A closed section hides it; a step on it opens the section. */
  hidden?: boolean | undefined
  /** It unmounted with its closed section and keeps its last value; a step on it opens the section. */
  unmounted?: boolean | undefined
  items?: AgentItem[] | undefined
  text?: string[] | undefined
  buttons?: string[] | undefined
  confirm?: string | undefined
  /** The user couldn't change it either, like a disabled switch or one behind a modal dialog. */
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  /** The error it shows while marked invalid, like "Enter a valid email". */
  error?: string | undefined
  actions: string[]
  [state: string]: unknown
}

/** A component with the element it was found by, for an app's own tooling, like an overlay over each one. */
export interface AgentInspection {
  entry: AgentEntry
  el: HTMLElement
}

/** A step whose value the app refused or changed: what it asked for and what the page kept. */
export interface AgentRejection {
  step: number
  ref: string
  label?: string | undefined
  requested: unknown
  committed: unknown
}

/** A component's value in a `run` result. */
export interface AgentValue {
  kind: string
  label?: string | undefined
  row?: string | undefined
  sections?: string[] | undefined
  value: unknown
  /** The error it shows while marked invalid, like "Enter a valid email". */
  error?: string | undefined
  /** It unmounted with its closed section and keeps its last value. */
  unmounted?: boolean | undefined
}

/** A component in a `run` result that moved to another row or left the page. */
export interface AgentPlace {
  ref: string
  kind: string
  label?: string | undefined
  /** The row it's in now, when it moved */
  row?: string | undefined
}

/** What `run` returns. */
export interface AgentRunResult {
  /** Every step ran and the page kept every value */
  ok: boolean
  /** What each step did */
  done: string[]
  /** The step that stopped the call */
  error?: { step: number; message: string } | undefined
  /** Steps whose value the page refused */
  rejected?: AgentRejection[] | undefined
  /** Values that changed during the call, by a step, the user or the app, like `trackChanges` reports them */
  changed: Omit<AgentChange, "source">[]
  /** Components that moved to another row */
  moved?: AgentPlace[] | undefined
  /** Components that left the page */
  removed?: AgentPlace[] | undefined
  /** Components that appeared, like a dialog's buttons, one line each */
  added?: string[] | undefined
  /** Choices it made, like a value over a label */
  warnings?: string[] | undefined
  /** Every value on the page, by ref */
  values: Record<string, AgentValue>
}

/** What `find` looks for. Pass at least one. */
export interface AgentQuery {
  /** Words of a label, row, section, or one of a component's items. */
  text?: string | undefined
  kind?: string | undefined
  /** One component by ref or label: returns its items, 50 at a time. */
  itemsOf?: string | undefined
  /** With `itemsOf`, how many items to skip. */
  offset?: number | undefined
  /** Also read closed tabs and sections, opening each in turn and closing it again. */
  includeClosed?: boolean | undefined
}

export interface AgentStep {
  /** A ref, or words of the component's label, row or items */
  ref: string
  action: string
  /** What the action takes, like the text for `setValue` or the button for `press` */
  value?: unknown
}

/** A step the agent asks to run, for `allow` to decide. */
export interface AgentAction extends AgentStep {
  kind: string
  label?: string | undefined
  /** What `data-agent-confirm` says the step does, when the user must approve it. */
  confirm?: string | undefined
  /** The element the step acts on, so an app can point at it before it runs. */
  el?: Element | undefined
}

export interface AllowContext {
  /** Aborts when the call is cancelled or nobody answered in time. */
  signal: AbortSignal
}

/** Decides a step: true runs it, false refuses it. A promise lets the app ask the user first. */
export type Allow = (action: AgentAction, context: AllowContext) => boolean | Promise<boolean>

/** Options for one `run` or `find` call, beside the bridge's own, like a browser agent's rules from `registerTools`. */
export interface CallOptions {
  /** Asked before every step, and again when the button it presses is marked `data-agent-confirm`. */
  allow?: Allow | undefined
  /** Cancels the call: a pending answer fails and no later step runs. */
  signal?: AbortSignal | undefined
}

export interface CreateAgentOptions {
  /** Decides steps on `data-agent-confirm` elements for the user; without it they fail and ask for approval. */
  allow?: Allow
  /** How long a step waits for `allow` to answer, in milliseconds. 5 minutes by default. */
  timeout?: number | undefined
  /** The machines the bridge understands, like `[tabsAgent, selectAgent]` or `allComponents`. Only these are bundled. */
  components: AgentDescriptor[]
  /** The part of the page the agent reads and acts on, with popups its triggers control. The document by default. */
  root?: Element | (() => Element | null | undefined) | undefined
}

// The bridge reads api methods only, so props pass through untouched.
const normalize = createNormalizer((props) => props)

interface Live {
  ref: string
  kind: string
  el: HTMLElement
  shown: boolean
  label?: string | undefined
  row?: string | undefined
  in: string[]
  /** The tab panel or accordion item it sits in. */
  section: Element | null
  state: Record<string, unknown>
  blocked?: "disabled" | "read-only" | undefined
  error?: string | undefined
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
  row?: string | undefined
  in: string[]
  /** The state key its value had, like `value` or `checked`. */
  key: string
  value: unknown
  el: Element
  section: Element | null
}

interface Valued extends AgentValue {
  ref: string
  /** The state key the value is read from, like `value` or `checked` */
  key: string
  /** Its sections and label, to know it again once it remounts with a new ref */
  slot: string
}

const sectionSelector = "[role='tabpanel'][aria-labelledby], [role='region'][aria-labelledby]"
const closedSectionSelector = "[hidden][aria-labelledby]"
const confirmSelector = "[data-agent-confirm]"
// A menu's items belong to the menu, not the page. Other popups name theirs with `container`.
const ownedSelector = "[data-menu-content]"

const maxListedEntries = 100
const maxNamedInError = 30
const maxAddedLines = 30
const maxItemsPerLine = 6
const maxPlacesSearched = 30
const maxSearchDepth = 2
const closedPreviewCount = 3
const busyWaitMs = 15_000
const stillRunningNote = " (still running after 15 seconds)"

// These fail when nothing changes, since there was nowhere to move.
const moveActions = new Set(["increment", "decrement", "next", "previous"])

// A name that fits nothing on the page, which a step then looks for behind closed places.
class Unfound extends Error {}

export function createAgent(options: CreateAgentOptions) {
  const descriptors = options.components
  const machines = new Set<RunningMachine>()

  /* -----------------------------------------------------------------------------
   * Refs
   * -----------------------------------------------------------------------------*/

  // A ref stays the same while its element stays on the page.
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

  // Only described machines: an undescribed one's buttons and text fields are read as plain ones
  function machineIds() {
    const described = Array.from(machines).filter((running) => descriptorOf(running))
    return new Set(described.map((running) => running.getService().scope.id).filter(Boolean) as string[])
  }

  // Every part carries `data-<scope>-<part>="<machine id>"`; a hidden input is never the agent's, described or not
  const isPart = (el: Element, ids: Set<string>) =>
    Array.from(el.attributes).some(
      (attr) => attr.name.startsWith("data-") && (ids.has(attr.value) || attr.name.endsWith("-hidden-input")),
    )

  const rootOf = () => (typeof options.root === "function" ? options.root() : options.root)

  // Inside the root, or inside a popup a trigger in the root controls, like a portaled menu's items
  function inScope(el: Element) {
    if (options.root === undefined) return true
    const root = rootOf()
    if (!root) return false
    if (root.contains(el)) return true
    for (let node: Element | null = el; node; node = node.parentElement) {
      if (node.id && root.querySelector(`[aria-controls~="${CSS.escape(node.id)}"]`)) return true
    }
    return false
  }

  const isOutside = (el: Element) => isOffLimits(el) || !inScope(el)

  /* -----------------------------------------------------------------------------
   * Change feed
   * -----------------------------------------------------------------------------*/

  // While a `run` call goes, the changes it causes are the agent's.
  let acting = 0

  const feed = createChangeFeed({
    read(running): ObservedComponent | undefined {
      const descriptor = descriptorOf(running)
      if (!descriptor) return

      const scope = running.getService().scope
      const el = descriptor.element({ scope })
      if (!el || !el.isConnected || isOutside(el)) return

      const api = apiOf(running, descriptor)
      const state = descriptor.state({ api, scope })
      const isSecretGroup = !!el.closest("[data-agent-secret]")

      const label = descriptor.name?.({ api, scope }) ?? nameOf(el, false)
      return {
        ref: refOf(running),
        kind: descriptor.kind,
        label,
        row: rowOf(el, label),
        sections: sectionsOf(el),
        el,
        id: scope.id,
        state,
        secretKey: isSecretGroup ? valueKeyIn(descriptor, state) : undefined,
      }
    },

    readField(el): ObservedComponent | undefined {
      if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return
      if (!isTextField(el)) return
      if (isPart(el, machineIds()) || isOutside(el)) return

      const label = nameOf(el)
      return {
        ref: refOf(el),
        kind: "field",
        label,
        row: rowOf(el, label),
        sections: sectionsOf(el),
        el,
        state: { value: el.value },
        secretKey: isSecret(el) ? "value" : undefined,
      }
    },

    isActing: () => acting > 0,
  })

  const stopMachines = subscribeMachines({
    onStart: (running) => {
      machines.add(running)
      feed.add(running)
    },
    onStop: (running) => {
      machines.delete(running)
      feed.remove(running)
    },
  })

  // Every listener and change log, so `destroy` ends them all
  const listening = new Set<VoidFunction>()

  /**
   * Hears each change the user, the app or a `run` step makes to the components the bridge describes. Returns a
   * function that stops listening.
   */
  function subscribe(listener: AgentChangeListener): VoidFunction {
    const stop = feed.subscribe(listener)
    const end = () => {
      listening.delete(end)
      stop()
    }
    listening.add(end)
    return end
  }

  /** Stops hearing machines and every listener and change log, like when the page or its route goes away. */
  function destroy() {
    stopMachines()
    listening.forEach((end) => end())
    machines.forEach((running) => feed.remove(running))
    machines.clear()
  }

  /**
   * Collects what the user or the app changes until `stop`. Each `take` returns what changed since the last one,
   * and counts as the agent having read those components.
   */
  function trackChanges() {
    const log = createChangeLog(subscribe)

    function take(): AgentChanges {
      const result = log.take()
      const reported = new Set(result.changes.map((change) => change.ref))
      markRead(scan().filter((live) => reported.has(live.ref)))
      return result
    }

    return { take, stop: log.stop }
  }

  /* -----------------------------------------------------------------------------
   * Reading the page
   * -----------------------------------------------------------------------------*/

  function scan(): Live[] {
    const found: Live[] = []
    // Popup contents, like a dialog's, whose buttons belong to the popup (its text fields are still listed)
    const owned: Element[] = []
    const isOwned = (el: Element) => !!el.closest(ownedSelector) || owned.some((container) => container.contains(el))

    for (const running of machines) {
      const descriptor = descriptorOf(running)
      if (!descriptor) continue

      const scope = running.getService().scope
      const el = descriptor.element({ scope })
      if (!el || !el.isConnected || isOutside(el)) continue

      const api = apiOf(running, descriptor)
      const container = descriptor.container?.({ scope })
      if (container) owned.push(container)

      const label = descriptor.name?.({ api, scope }) ?? nameOf(el, false)
      const blocked = blockedOf(el)
      const state = descriptor.state({ api, scope })
      const valueKey = valueKeyIn(descriptor, state)
      if (el.closest("[data-agent-secret]") && valueKey && valueKey in state) state[valueKey] = REDACTED

      // Only what holds a value, or a dialog would take the error of a field inside it
      const error = valueKey ? errorOf(el) : undefined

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
        items: descriptor.items?.({ api, scope }),
        descriptor,
        running,
        blocked,
        error,
        actions: blocked ? [] : Object.keys(descriptor.actions),
      })
    }

    const doc = globalThis.document
    const ids = machineIds()

    // Plain text fields, which Zag leaves to the page.
    for (const el of doc.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")) {
      if (isPart(el, ids) || !isTextField(el)) continue
      if (isOutside(el)) continue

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
        error: errorOf(el),
        actions: blocked ? [] : ["setValue"],
      })
    }

    // Plain buttons, like a form's save.
    for (const el of doc.querySelectorAll<HTMLElement>("button")) {
      if (isPart(el, ids) || isOutside(el) || isOwned(el)) continue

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

    // On the page, or one step away behind a closed section. In page order: machines start in a different order
    // in each framework
    const result = found.filter((live) => live.shown || hidesIn(live.el)).sort(inPageOrder)
    remember(result)
    warnMisspelledMarks(doc)
    return result
  }

  // Values of components whose section closed and unmounted, so a result still has them.
  const memory = new Map<string, Remembered>()

  function remember(result: Live[]) {
    const present = new Set<string>()
    for (const live of result) {
      const valueKey = valueKeyOf(live)
      // A secret's value isn't kept once it leaves the page.
      if (!valueKey || live.state[valueKey] === REDACTED) continue

      present.add(live.ref)
      memory.set(live.ref, { ...live, key: valueKey, value: live.state[valueKey] })
    }

    // Forgotten once it's gone for good, or back on the page under a new ref
    const slots = new Set(result.map(slotOf))
    for (const [ref, item] of memory) {
      if (present.has(ref)) continue
      if (!leftWithSection(item) || slots.has(slotOf(item))) memory.delete(ref)
    }
  }

  const unmounted = () => [...memory.values()].filter((item) => !item.el.isConnected)

  const keyOf = (live: Pick<Live, "in" | "label" | "kind">) => [...live.in, live.label ?? live.kind].join(" › ")

  // Where a component sits, to know it again once it remounts with a new ref
  const slotOf = (live: Pick<Live, "in" | "label" | "kind" | "row">) => `${keyOf(live)}\u0000${live.row ?? ""}`

  const valueKeyOf = (live: Live) => {
    const declared = live.descriptor?.value
    if (declared) return declared in live.state ? declared : undefined
    if ("value" in live.state) return "value"
    if ("checked" in live.state) return "checked"
    return undefined
  }

  /* -----------------------------------------------------------------------------
   * What the agent has read
   * -----------------------------------------------------------------------------*/

  // Each component's value, as the agent last read it, by ref
  const lastRead = new Map<string, string>()

  function markRead(all: Live[]) {
    for (const live of all) {
      const key = valueKeyOf(live)
      if (key) lastRead.set(live.ref, JSON.stringify(live.state[key]))
    }
  }

  // Tabs and sections the current step opened or put back on its way, which it accounts for
  const opened = new Set<string>()

  // After one step of several: its own component, the places it opened and what it brought onto the page. Any other
  // value that changed, like a field the app refreshed while the step waited, keeps the agent's earlier reading.
  function markStepRead(now: Live[], target: string) {
    markRead(now.filter((live) => live.ref === target || opened.has(live.ref) || !lastRead.has(live.ref)))
  }

  // A step on a value that changed since the agent read it fails once, so the agent can check it's still wanted
  function assertUnchangedSinceRead(live: Live) {
    const key = valueKeyOf(live)
    const last = lastRead.get(live.ref)
    if (!key || last === undefined) return

    const now = JSON.stringify(live.state[key])
    if (now === last) return

    lastRead.set(live.ref, now)
    const name = live.label ?? live.kind
    throw new Error(
      `${name} is now ${now}, changed since you last read it. If the task still wants this, run the step again.`,
    )
  }

  // Read again right before acting: approval and opening a section both wait, and the page can change meanwhile
  function current(live: Live): Live {
    const now = scan().find((next) => next.ref === live.ref)
    const name = live.label ?? live.kind
    if (!now) throw new Error(`${name} left the page while the step waited, so it didn't run.`)
    if (now.blocked) throw new Error(`${name} is ${now.blocked}, so it can't be changed.`)
    assertUnchangedSinceRead(now)
    return now
  }

  // A component with no name, value, items or actions, like an unlabelled scroll area, says nothing to an agent.
  const listed = (live: Live) => !!live.label || live.actions.length > 0 || !!valueKeyOf(live) || !!live.items?.length

  const wordsOfLive = (live: Live) => wordsOf([live.label, live.row, ...live.in].filter(Boolean).join(" "))

  function entryOf(live: Live): AgentEntry {
    const entry: AgentEntry = { ref: live.ref, kind: live.kind, actions: live.actions }
    if (live.label) entry.label = live.label
    if (live.row) entry.row = live.row
    if (live.in.length) entry.sections = live.in
    if (!live.shown) entry.hidden = true
    Object.assign(entry, live.state)
    if (live.items?.length && live.items.length <= 10) entry.items = live.items

    if (live.descriptor && live.running) {
      const scope = live.running.getService().scope
      const text = live.descriptor.text?.({ scope })
      if (text?.length) entry.text = text
      const container = live.descriptor.container?.({ scope })
      const buttons = buttonsIn(container).map((el) => nameOf(el) ?? "")
      if (buttons.length) entry.buttons = buttons
    }

    const confirm = confirmsOf([live.el, ...closedTriggersOf(live.el)])
    if (confirm) entry.confirm = confirm
    if (live.blocked === "disabled") entry.disabled = true
    if (live.blocked === "read-only") entry.readOnly = true
    if (live.error) entry.error = live.error
    return entry
  }

  const unmountedEntry = (item: Remembered): AgentEntry => ({
    ref: item.ref,
    kind: item.kind,
    actions: [],
    ...(item.label ? { label: item.label } : {}),
    ...(item.in.length ? { sections: item.in } : {}),
    [item.key]: item.value,
    unmounted: true,
  })

  // Every value by ref, including ones that left the page with a closed section.
  function valuesOf(all: Live[]) {
    const values = new Map<string, Valued>()
    for (const item of unmounted()) {
      values.set(item.ref, { ...valueParts(item), key: item.key, value: item.value, unmounted: true })
    }
    for (const live of all) {
      const key = valueKeyOf(live)
      if (!key) continue
      values.set(live.ref, {
        ...valueParts(live),
        key,
        value: live.state[key],
        ...(live.error ? { error: live.error } : {}),
      })
    }
    return values
  }

  const valueParts = (item: Pick<Live, "ref" | "kind" | "label" | "row" | "in">) => ({
    ref: item.ref,
    kind: item.kind,
    slot: slotOf(item),
    ...(item.label ? { label: item.label } : {}),
    ...(item.row ? { row: item.row } : {}),
    ...(item.in.length ? { sections: item.in } : {}),
  })

  const placeOf = (live: Live, row?: string): AgentPlace => ({
    ref: live.ref,
    kind: live.kind,
    ...(live.label ? { label: live.label } : {}),
    ...(row ? { row } : {}),
  })

  // Like "c20 menu: Actions for Jane Doe [Make admin, Remove]", so a step can use it without a query first.
  const lineOf = (live: Live) => {
    const entry = entryOf(live)
    const items = entry.items && entry.items.length <= maxItemsPerLine ? entry.items.map((item) => item.label) : []
    const offers = [...items, ...(entry.buttons ?? [])]
    const list = offers.length ? ` [${offers.join(", ")}]` : ""
    const label = live.label ? `: ${live.label}` : ""
    return `${live.ref} ${live.kind}${label}${list}`
  }

  /* -----------------------------------------------------------------------------
   * Finding a component
   * -----------------------------------------------------------------------------*/

  // By ref, then by path, by the words of its label, row or section, by an item it offers, or by its kind.
  function resolve(all: Live[], ref: string, action: string): Live {
    const byRef = all.find((live) => live.ref === ref)
    if (byRef) return byRef

    const words = wordsOf(ref)
    const needle = fold(ref.trim())
    // "Email > Deploy failures": the places it's in, then its whole label.
    const path = ref.split(">").map((part) => part.trim())
    const label = fold(path.at(-1) ?? "")
    const places = wordsOf(path.slice(0, -1).join(" "))
    const inWords = (live: Live) => wordsOf(live.in.join(" "))

    const byPath =
      path.length > 1
        ? all.filter(
            (live) =>
              !!live.label && fold(live.label) === label && places.every((word) => inWords(live).includes(word)),
          )
        : []
    const byWords = all.filter((live) => words.length > 0 && words.every((word) => wordsOfLive(live).includes(word)))
    const byItem = all.filter((live) =>
      live.items?.some((item) => fold(item.label) === needle || fold(item.value) === needle),
    )
    const byKind = all.filter((live) => fold(live.kind) === needle)

    for (const near of [byPath, byWords, byItem, byKind]) {
      if (near.length === 0) continue
      if (near.length === 1) return near[0]

      const able = near.filter((live) => live.actions.includes(action))
      if (able.length === 1) return able[0]

      const pool = able.length ? able : near
      const shown = pool.filter((live) => live.shown)
      if (shown.length === 1) return shown[0]

      const which = pool
        .slice(0, maxNamedInError)
        .map((live) => `${live.ref} (${[live.kind, live.label, ...live.in].filter(Boolean).join(", ")})`)
        .join("; ")
      throw new Error(`"${ref}" fits more than one component: ${which}. Pick one by its ref.`)
    }

    const labels = all
      .map((live) => live.label)
      .filter(Boolean)
      .slice(0, maxNamedInError)
    // A closed tab or accordion item may hold it unmounted, where nothing can find it yet.
    const sections = all
      .filter((live) => live.descriptor?.reveal && live.items?.length)
      .map((live) => `${live.label ?? live.kind} (${live.ref}): ${live.items!.map((item) => item.label).join(", ")}`)
    const behind = sections.length ? ` Closed places a step can open to look: ${sections.join("; ")}.` : ""
    throw new Unfound(`Nothing fits "${ref}". On the page: ${labels.join(", ")}.${behind}`)
  }

  const tryFind = (ref: string, action: string) => {
    try {
      return resolve(scan(), ref, action)
    } catch (error) {
      if (error instanceof Unfound) return undefined
      throw error
    }
  }

  /* -----------------------------------------------------------------------------
   * Confirm and allow
   * -----------------------------------------------------------------------------*/

  const allowTimeoutMs = options.timeout ?? 300_000

  const stepName = (action: AgentAction) => `${action.action} on ${action.label ?? action.ref}`

  // Names the item or button for open and press, never a value, which may be a secret's.
  const refusedName = (action: AgentAction) => {
    const named = (action.action === "open" || action.action === "press") && action.value !== undefined
    if (!named) return stepName(action)
    return `${action.action} ${JSON.stringify(String(action.value))} on ${action.label ?? action.ref}`
  }

  // Fails on cancel or timeout, and aborts the signal it gives `allow` then, so a prompt can close.
  async function ask(allow: Allow, action: AgentAction, extra: CallOptions): Promise<boolean> {
    const cancelled = () => new Error(`Cancelled: ${stepName(action)} didn't run.`)
    if (extra.signal?.aborted) throw cancelled()

    const controller = new AbortController()
    const deadline = Timeout.create()
    let onAbort: (() => void) | undefined

    // Changes while the user answers, like a prompt on the page, are theirs.
    acting--
    try {
      return await new Promise<boolean>((resolve, reject) => {
        const stop = (error: Error) => {
          controller.abort()
          reject(error)
        }
        deadline.start(allowTimeoutMs, () =>
          stop(new Error(`Nobody answered in time: ${stepName(action)} didn't run.`)),
        )
        onAbort = () => stop(cancelled())
        extra.signal?.addEventListener("abort", onAbort, { once: true })
        Promise.resolve()
          .then(() => allow(action, { signal: controller.signal }))
          .then((answer) => resolve(!!answer), reject)
      })
    } finally {
      acting++
      deadline.cancel()
      if (onAbort) extra.signal?.removeEventListener("abort", onAbort)
    }
  }

  // The caller's `allow`, asked for every step and every place a step opens.
  async function check(action: AgentAction, extra: CallOptions) {
    if (extra.allow && !(await ask(extra.allow, action, extra))) throw new Error(`Not allowed: ${refusedName(action)}.`)
  }

  // Without the bridge's own `allow`, the caller's stands in; `check` already asked it with the same marks.
  async function confirmWith(action: AgentAction, extra: CallOptions, what: string) {
    if (!action.confirm) return

    if (options.allow) {
      if (!(await ask(options.allow, action, extra))) throw new Error(`Declined: "${action.confirm}" wasn't approved.`)
      return
    }

    if (!extra.allow) throw new Error(`Approval required: "${action.confirm}". Ask the user to ${what}.`)
  }

  const confirmOf = (el: Element) => el.closest(confirmSelector)?.getAttribute("data-agent-confirm") ?? undefined

  // A step that touches several marks needs the user for all of them, each named once.
  const confirmsOf = (els: (Element | null | undefined)[]) => {
    const all = new Set(els.flatMap((el) => (el && confirmOf(el)) || []))
    return all.size ? [...all].join("; ") : undefined
  }

  // The triggers of the closed sections that hide an element, like its tab, which a step on it opens.
  function closedTriggersOf(el: Element) {
    const triggers: Element[] = []
    let node = el.parentElement?.closest(closedSectionSelector)
    while (node) {
      for (const id of node.getAttribute("aria-labelledby")!.split(/\s+/)) {
        const trigger = node.ownerDocument.getElementById(id)
        if (trigger) triggers.push(trigger)
      }
      node = node.parentElement?.closest(closedSectionSelector)
    }
    return triggers
  }

  // Item elements a step names, like a select's option, so a mark on one counts while its list is closed.
  function itemElementsOf(live: Live, value: unknown) {
    const id = live.running?.getService().scope.id
    if (!live.items?.length || !id || value === undefined) return []

    const values = [value].flat().flatMap((arg) => {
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

  // Items a step takes out, so dropping a marked one needs the user just as choosing it does: what a replace or clear
  // lets go of, and the one a single toggle group releases as it takes another.
  function takenOut(live: Live, action: string): unknown[] {
    const service = live.running?.getService()
    if (!service || !live.items?.length) return []
    const releases = action === "toggle" && service.prop("multiple") === false
    if (action !== "setValue" && !action.startsWith("clear") && !releases) return []
    return [heldValue(service)].flat().filter((one) => one !== undefined && one !== null && one !== "")
  }

  // The values a machine holds, read from its context, since its state may show labels. A machine without one throws.
  function heldValue(service: ReturnType<RunningMachine["getService"]>): unknown {
    try {
      return service.context.get("value")
    } catch {
      return undefined
    }
  }

  const actionOf = (step: AgentStep, live: Live, confirm?: string, el: Element = live.el): AgentAction => ({
    ...step,
    kind: live.kind,
    label: live.label,
    ...(confirm ? { confirm } : {}),
    el,
  })

  // What the user would be asked to do themselves.
  const verbOf = (step: AgentStep, live: Live) => {
    const name = JSON.stringify(live.label ?? live.kind)
    if (step.action === "press") return `press ${step.value !== undefined ? JSON.stringify(String(step.value)) : name}`
    if (step.action === "open" || step.action === "close") return `${step.action} ${name}`
    return `change ${name}`
  }

  // For a pressed button with a mark the step's own marks didn't cover, like a menu item or a dialog's button.
  async function confirmPress(
    target: Element,
    step: AgentStep,
    live: Live,
    extra: CallOptions,
    covered?: string,
    allowed = false,
  ) {
    const confirm = confirmOf(target)
    if (!confirm || covered?.split("; ").includes(confirm)) return

    const action = actionOf(step, live, confirm, target)
    // `allowed` when `allow` already decided on this button, like on a near miss
    if (!allowed) await check(action, extra)
    await confirmWith(action, extra, `press ${JSON.stringify(nameOf(target) ?? textOf(target))}`)

    const name = nameOf(target) ?? textOf(target)
    if (!target.isConnected || isOutside(target)) throw new Error(`${name} left the page while the step waited.`)
    if (blockedOf(target)) throw new Error(`${name} is ${blockedOf(target)}, so it can't be pressed.`)
  }

  /* -----------------------------------------------------------------------------
   * Opening closed places
   * -----------------------------------------------------------------------------*/

  const closedPlacesOf = (owner: Live) =>
    owner.descriptor?.closed?.({
      api: () => apiOf(owner.running!, owner.descriptor!),
      scope: owner.running!.getService().scope,
    })

  // Opening a place to reach or look for a step's component, like another tab, as `allow` sees it.
  function openAction(owner: Live, label: string, step: AgentStep): AgentAction {
    const place = closedPlacesOf(owner)
    const el = place?.find((candidate) => fold(candidate.label) === fold(label))?.trigger ?? owner.el
    const confirm = confirmsOf([el])
    return {
      ref: step.ref,
      action: "open",
      value: label,
      kind: owner.kind,
      label: owner.label,
      ...(confirm ? { confirm } : {}),
      el,
    }
  }

  async function mayOpen(owner: Live, label: string, step: AgentStep, extra: CallOptions) {
    const action = openAction(owner, label, step)
    if (action.el !== owner.el && action.el && blockedOf(action.el)) {
      throw new Error(`${label} is disabled, so it can't be opened.`)
    }

    await check(action, extra)
    await confirmWith(action, extra, `open "${label}"`)
  }

  async function openSection(owner: Live, item: AgentItem, step: AgentStep, extra: CallOptions) {
    await mayOpen(owner, item.label, step, extra)
    owner.descriptor!.openItem!({ api: apiOf(owner.running!, owner.descriptor!), value: item.value })
    opened.add(owner.ref)
    await frames()
  }

  // A remembered component whose section unmounted: open its sections, outermost first, so it mounts again.
  async function reopen(step: AgentStep, extra: CallOptions) {
    const ref = step.ref
    const words = wordsOf(ref)
    const fitsWords = (item: Remembered) =>
      words.length > 0 &&
      words.every((word) => wordsOf([item.label, ...item.in].filter(Boolean).join(" ")).includes(word))

    const matches = unmounted().filter((item) => item.ref === ref || fitsWords(item))
    if (matches.length !== 1) return false

    for (const section of matches[0].in) {
      const owner = scan().find(
        (live) => live.descriptor?.openItem && live.items?.some((item) => fold(item.label) === fold(section)),
      )
      if (!owner) continue

      const item = owner.items!.find((candidate) => fold(candidate.label) === fold(section))!
      await openSection(owner, item, step, extra)
    }
    return true
  }

  // A name that starts with one closed section's label, like "Email Deploy failures": open it so the rest can match.
  async function openSectionNamed(step: AgentStep, extra: CallOptions) {
    const words = wordsOf(step.ref)
    const isPrefix = (item: AgentItem) => {
      const label = wordsOf(item.label)
      return label.length > 0 && label.length < words.length && label.every((word, index) => words[index] === word)
    }

    const matches = scan().flatMap((live) => {
      if (!live.descriptor?.openItem || !live.items) return []
      return live.items.filter(isPrefix).map((item) => ({ live, item }))
    })
    if (matches.length !== 1) return false

    const { live, item } = matches[0]
    await openSection(live, item, step, extra)
    return true
  }

  // Opens closed places one at a time, sections on this tab before other tabs, then the places each one brought.
  // A visit that returns true stops the walk and leaves its places open; every other place goes back, even on cancel.
  // Places marked data-agent-confirm or disabled stay closed, since a look never asks the user.
  async function walkClosed(step: AgentStep, extra: CallOptions, visit: (where: string[], fresh: Live[]) => boolean) {
    let budget = maxPlacesSearched
    const ownersOf = (all: Live[]) => all.filter((live) => live.descriptor?.closed && live.running)

    async function look(owners: Set<string>, depth: number, where: string[]): Promise<boolean> {
      const all = scan()
      const candidates = ownersOf(all)
        .filter((live) => !owners.has(live.ref) || depth === 0)
        .filter((live) => !live.el.closest(confirmSelector) && !live.blocked)
        // A section on this tab is closer than another tab.
        .sort((a, b) => Number(a.kind === "tabs") - Number(b.kind === "tabs"))
      const known = new Set([...owners, ...ownersOf(all).map((live) => live.ref)])

      for (const owner of candidates) {
        for (const place of closedPlacesOf(owner) ?? []) {
          if (budget-- <= 0) return false
          if (place.trigger && (place.trigger.closest(confirmSelector) || blockedOf(place.trigger))) continue
          // A refused place stays closed and the look goes on; a cancel or no answer throws and ends it.
          if (extra.allow && !(await ask(extra.allow, openAction(owner, place.label, step), extra))) continue

          const before = new Set(all.map((live) => live.ref))
          opened.add(owner.ref)
          place.open()
          await frames()

          let stop = false
          try {
            const here = [...where, place.label]
            const fresh = scan().filter((live) => !before.has(live.ref))
            stop = visit(here, fresh) || (depth + 1 < maxSearchDepth && (await look(known, depth + 1, here)))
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

  // Looks behind closed places for a name nothing on the page fits; what was opened to reach it stays open.
  async function search(step: AgentStep, extra: CallOptions) {
    // What each place held, for the error when nothing fits.
    const seen: string[] = []
    let found: Live | undefined

    await walkClosed(step, extra, (here, fresh) => {
      found = tryFind(step.ref, step.action)
      if (found) return true

      const names = fresh
        .filter((live) => live.label)
        .map((live) => live.label)
        .slice(0, 12)
      if (names.length) seen.push(`${here.join(" > ")}: ${names.join(", ")}`)
      return false
    })

    return { found, seen }
  }

  // Opens the closed tabs or accordion items that hold the element, outermost first.
  async function reveal(el: Element) {
    for (let tries = 0; tries < 4 && !isShown(el); tries++) {
      let any = false
      for (const running of machines) {
        const descriptor = descriptorOf(running)
        const scope = running.getService().scope
        if (descriptor?.reveal?.({ api: apiOf(running, descriptor), scope, target: el })) {
          any = true
          opened.add(refOf(running))
        }
      }
      if (!any) break
      await frames()
    }
  }

  /* -----------------------------------------------------------------------------
   * Steps
   * -----------------------------------------------------------------------------*/

  interface Ran {
    what: string
    ref: string
    label?: string | undefined
    expected?: Expected | void
    /** Row text before the step, for a component a step's search brought onto the page. */
    row?: string | undefined
    value?: { key: string; value: unknown } | undefined
    /** Whole state before the step, to tell a step that changed nothing. */
    before?: string | undefined
    /** Something the agent should know, like a value that was also another item's label. */
    warning?: string | undefined
  }

  // Waits for a pressed button that shows it's busy, like a save with aria-busy. False when it's still busy.
  async function settled(el: Element) {
    await frames()
    return whenIdle(el, busyWaitMs)
  }

  // Checks a value, checked state or row text against what a step expects, without changing it.
  function expectOn(live: Live, wanted: unknown): Ran {
    const name = live.label ?? live.kind
    const what = `expect ${JSON.stringify(wanted)} on ${name}`
    const key = valueKeyOf(live)
    const now = key ? live.state[key] : undefined
    if (now === REDACTED) throw new Error(`${name} is marked secret, so its value can't be compared.`)

    const same = (value: unknown) =>
      JSON.stringify(value) === JSON.stringify(wanted) ||
      (typeof wanted === "string" && typeof value === "string" && fold(value) === fold(wanted))
    const isToggle = typeof wanted === "boolean"
    const checked = "checked" in live.state ? live.state.checked : undefined
    const toggled = checked ?? now
    const soleItem = Array.isArray(now) && now.length === 1 && same(now[0])
    const inRow = typeof wanted === "string" && !!live.row && fold(live.row).includes(fold(wanted))

    const matches = isToggle ? same(toggled) : same(now) || soleItem || inRow
    if (!matches) {
      const shown = isToggle ? toggled : key ? now : live.row
      throw new Error(`${name} is ${JSON.stringify(shown ?? null)}, not ${JSON.stringify(wanted)}.`)
    }

    return { what, ref: live.ref, label: live.label, row: live.row }
  }

  // Finds the step's component, opening closed places to reach it when nothing on the page fits.
  async function locate(step: AgentStep, extra: CallOptions): Promise<Live> {
    try {
      return resolve(scan(), step.ref, step.action)
    } catch (error) {
      if (!(error instanceof Unfound)) throw error

      if ((await reopen(step, extra)) || (await openSectionNamed(step, extra))) {
        const back = unmounted().find((item) => item.ref === step.ref)
        return resolve(scan(), back?.label ?? step.ref, step.action)
      }

      const { found, seen } = await search(step, extra)
      if (found) return found

      const behind = seen.length ? ` Behind closed places: ${seen.join("; ")}.` : ""
      throw new Unfound(`${error.message.replace(/ Closed places a step can open .*$/, "")}${behind}`)
    }
  }

  async function runStep(step: AgentStep, extra: CallOptions): Promise<Ran> {
    const action = step.action
    const value = step.value
    let live = await locate(step, extra)

    // expect only reads, so it asks no one; a mismatch fails the step and stops the ones after it, like a save.
    if (action === "expect") return expectOn(live, value)

    if (live.blocked) {
      throw new Error(`${live.label ?? live.kind} is ${live.blocked}, so it can't be changed.`)
    }

    assertUnchangedSinceRead(live)

    // Every mark the step touches: its component, the closed sections it opens, and the items it names or takes out.
    const touched = [value, ...takenOut(live, action)].flat().filter((one) => one !== undefined)
    const confirm = confirmsOf([live.el, ...closedTriggersOf(live.el), ...itemElementsOf(live, touched)])
    // Asked before its closed section opens, which is part of the step.
    const asked = actionOf(step, live, confirm)
    await check(asked, extra)
    await confirmWith(asked, extra, verbOf(step, live))

    live = current(live)
    if (!live.shown) {
      await reveal(live.el)
      live = current(live)
    }

    const shownValue = live.state.value === REDACTED ? REDACTED : value
    let what = `${action}${value !== undefined ? ` ${JSON.stringify(shownValue)}` : ""} on ${live.label ?? live.kind}`
    const valueKey = valueKeyOf(live)
    const was = {
      row: live.row,
      value: valueKey ? { key: valueKey, value: live.state[valueKey] } : undefined,
      before: JSON.stringify(live.state),
    }

    if (live.kind === "field") {
      if (action !== "setValue") throw new Error(`A field takes setValue, not ${action}.`)

      const input = live.el as HTMLInputElement
      const text = toText(oneOf(value))
      // No more than the user could type into it.
      const typed = input.maxLength >= 0 ? text.slice(0, input.maxLength) : text
      if (typed !== text) what += ` (trimmed to the field's limit of ${input.maxLength} characters)`
      fillValue(input, typed)
      return { what, ref: live.ref, label: live.label, expected: { key: "value", value: typed }, ...was }
    }

    if (live.kind === "button") {
      if (action !== "press") throw new Error(`A button takes press, not ${action}.`)

      await confirmPress(live.el, step, live, extra, confirm)
      live.el.click()
      if (!(await settled(live.el))) what += stillRunningNote
      return { what, ref: live.ref, label: live.label, ...was }
    }

    const descriptor = live.descriptor!
    const running = live.running!
    const scope = running.getService().scope

    // open/close stand in for setOpen, and setValue for press, on components without their own, like a menu.
    const viaSetOpen = !descriptor.actions[action] && (action === "open" || action === "close")
    const viaPress = !descriptor.actions[action] && action === "setValue" && !!descriptor.actions.press
    let handler = descriptor.actions[action]
    if (viaSetOpen) handler = descriptor.actions.setOpen
    else if (viaPress) handler = descriptor.actions.press
    if (!handler) throw new Error(`${descriptor.kind} takes ${live.actions.join(", ")}, not ${action}.`)

    const items = () => descriptor.items?.({ api: apiOf(running, descriptor), scope }) ?? []
    const openBefore = live.state.open
    let warning: string | undefined

    const context: ActionContext = {
      api: () => apiOf(running, descriptor),
      prop: (key) => running.getService().prop(key),
      waitFor: (done, ms = 2000) => whenTrue(running, () => done(apiOf(running, descriptor)), ms),
      scope,
      input: viaSetOpen ? action === "open" : value,

      item(arg) {
        const wanted = fold(String(arg ?? ""))
        const all = items()
        // Value before label: on a numeric list, "2" may be one item's value and another's label.
        const byValue = all.find((item) => fold(item.value) === wanted)
        const byLabel = all.find((item) => fold(item.label) === wanted)
        if (byValue && byLabel && byValue !== byLabel) {
          warning = `"${String(arg)}" is ${byValue.label}'s value and ${byLabel.label}'s label: picked ${byValue.label}.`
        }

        let match = byValue ?? byLabel
        // A press takes a near miss, like a menu's "Admin" for "Make admin".
        if (!match && (action === "press" || viaPress)) {
          match = matchText(all, String(arg ?? ""), (item) => [item.label])
        }

        if (!match) {
          // A secret group's choices stay out of the error, like its value.
          const isSecretValue = live.state[valueKey ?? ""] === REDACTED
          const list = isSecretValue ? "" : ` Items: ${all.map((item) => item.label).join(", ")}.`
          throw new Error(`"${String(arg)}" isn't one of its items.${list}`)
        }

        // Own marks only: a list portaled outside an open modal is inert
        if (itemElementsOf(live, [match.value]).some((el) => el.matches(disabledSelector))) {
          throw new Error(`${match.label} is disabled, so it can't be chosen.`)
        }
        return match
      },

      async press(button) {
        const pressed = nameOf(button) ?? textOf(button)
        const asked = String(value ?? "")
        const exact = [pressed, button.dataset.value].some((text) => !!text && fold(text.trim()) === fold(asked.trim()))

        // On a near miss, `allow` decides on what is really pressed, and `done` names it.
        const nearMiss = !!asked && !!pressed && !exact
        if (nearMiss) {
          const really = { ...actionOf(step, live, confirmOf(button), button), value: pressed }
          await check(really, extra)
          what = `press ${JSON.stringify([pressed])} (asked ${JSON.stringify(asked)}) on ${live.label ?? live.kind}`
        }

        if (blockedOf(button)) throw new Error(`${pressed} is disabled, so it can't be pressed.`)

        await confirmPress(button, step, live, extra, confirm, nearMiss)
        button.click()
        if (!(await settled(button))) what += stillRunningNote
      },
    }

    let expected: Expected | void
    try {
      expected = await handler(context)
    } catch (error) {
      // A popup the step opened to find its button closes again, like a menu whose item was refused.
      const openNow = descriptor.state({ api: apiOf(running, descriptor), scope }).open === true
      if (openBefore === false && openNow && descriptor.actions.setOpen) {
        await descriptor.actions.setOpen({ ...context, input: false })
      }
      throw error
    }

    // Opening and closing have a state to check, so an app that cancels it fails the step.
    if (!expected && (viaSetOpen || action === "setOpen")) {
      const wanted = viaSetOpen ? action === "open" : toBoolean(oneOf(value))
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

  // A component that left the page, like a dialog that unmounts as it closes, has nothing to compare.
  function rejectionOf(index: number, ran: Ran, now: Live[]): AgentRejection | undefined {
    const expected = ran.expected
    if (!expected) return undefined

    const live = now.find((next) => next.ref === ran.ref)
    if (!live || !(expected.key in live.state)) return undefined

    const committed = live.state[expected.key]
    if (committed === REDACTED) return undefined

    const holds = expected.holds
      ? expected.holds(committed)
      : JSON.stringify(committed) === JSON.stringify(expected.value)
    if (holds) return undefined

    return { step: index, ref: ran.ref, label: ran.label, requested: expected.value, committed }
  }

  /* -----------------------------------------------------------------------------
   * Read and find
   * -----------------------------------------------------------------------------*/

  /** Lists the components on the page, the first 100, with their state and actions. */
  function list(): AgentEntry[] {
    const all = scan().filter(listed)
    markRead(all.slice(0, maxListedEntries))
    const entries = [...all.map(entryOf), ...unmounted().map(unmountedEntry)]
    const total = entries.length
    entries.splice(maxListedEntries)

    if (total > maxListedEntries) {
      entries.push({
        ref: "more",
        kind: "more",
        actions: [],
        text: [`${total - maxListedEntries} more components not listed. Call find to reach them.`],
      })
    }
    return entries
  }

  /**
   * Every component on the page with its element, in page order. For the app, not the agent: it isn't capped like
   * `list`, and it doesn't count as the agent reading the values, so a step on one isn't let through as up to date.
   */
  function inspect(): AgentInspection[] {
    return scan()
      .filter(listed)
      .map((live) => ({ entry: entryOf(live), el: live.el }))
  }

  async function findNow(input: AgentQuery, extra: CallOptions) {
    if (input.offset != null && !input.itemsOf)
      return { error: "offset pages through one component's items: pass itemsOf too." }
    if (!input.text && !input.itemsOf && !input.kind && !input.includeClosed) {
      return { error: "Nothing to find: pass text, kind, itemsOf or includeClosed." }
    }

    const words = wordsOf(input.text ?? "")
    const hasWords = (text: string) => words.every((word) => wordsOf(text).includes(word))

    if (input.itemsOf) {
      try {
        const live = resolve(scan(), input.itemsOf, "")
        const matched = (live.items ?? []).filter((item) => hasWords(item.label))
        const from = Math.max(0, Math.floor(Number(input.offset ?? 0)) || 0)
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
      (words.every((word) => wordsOfLive(live).includes(word)) || !!live.items?.some((item) => hasWords(item.label)))
    const found = scan().filter(matches)
    markRead(found.slice(0, maxListedEntries))
    const entries = found.map(entryOf)
    let more = 0

    if (input.includeClosed) {
      // With includeClosed alone, each place shows its first few; text or kind finds the rest.
      const alone = !input.text && !input.kind
      const listedRefs = new Set(entries.map((entry) => entry.ref))
      try {
        await walkClosed({ ref: input.text ?? "find", action: "find" }, extra, (_here, fresh) => {
          const hits = fresh.filter((live) => matches(live) && !listedRefs.has(live.ref))
          const shown = alone ? hits.slice(0, closedPreviewCount) : hits
          more += hits.length - shown.length
          markRead(shown)
          for (const live of shown) {
            listedRefs.add(live.ref)
            const { hidden: _hidden, ...entry } = entryOf(live)
            entries.push({ ...entry, actions: [], unmounted: true })
          }
          return false
        })
      } catch (error) {
        return { error: String((error as Error).message) }
      }
    }

    more += Math.max(0, entries.length - maxListedEntries)
    const result = entries.slice(0, maxListedEntries)
    if (more)
      result.push({ ref: "more", kind: "more", actions: [], text: [`${more} more not listed. Narrow it with text.`] })
    return result
  }

  // One call at a time: a call waiting for the user holds the next, so two calls' steps never interleave.
  let line: Promise<unknown> = Promise.resolve()

  /**
   * Finds components without listing the page. `includeClosed` also reads what closed tabs and sections hold, asking
   * `allow` before each one opens, and closes them again. Waits behind a `run` that's still going.
   */
  function find(input: AgentQuery = {}, extra: CallOptions = {}) {
    const result = line.then(() => findNow(input ?? {}, extra))
    line = result.catch(() => undefined)
    return result
  }

  /* -----------------------------------------------------------------------------
   * Run
   * -----------------------------------------------------------------------------*/

  /** Runs steps in order, stopping at the first that fails or whose value the page refuses. */
  function run(input: { steps: AgentStep[] }, extra: CallOptions = {}) {
    const result = line.then(async () => {
      acting++
      try {
        return await runNow(input, extra)
      } finally {
        acting--
      }
    })
    line = result.catch(() => undefined)
    return result
  }

  async function runNow(input: { steps: AgentStep[] }, extra: CallOptions): Promise<AgentRunResult> {
    const steps = input.steps ?? []
    const beforeAll = scan()
    const before = new Map(beforeAll.map((live) => [live.ref, live]))
    const valuesBefore = valuesOf(beforeAll)

    const done: string[] = []
    const rejected: AgentRejection[] = []
    const removed: AgentPlace[] = []
    const moved = new Map<string, AgentPlace>()
    const warnings: string[] = []
    // The steps' own components whose value differs from what the step asked for
    const stepped = new Set<string>()
    let error: { step: number; message: string } | undefined

    // Compared after every step, so a row deleted on a tab a later step closes is still reported.
    let previous = beforeAll
    const compare = (now: Live[]) => {
      const byRef = new Map(now.map((live) => [live.ref, live]))
      for (const live of previous) {
        const next = byRef.get(live.ref)
        // A closed tab's fields aren't removed; a deleted row is.
        if (!next && !leftWithSection(live)) removed.push(placeOf(live))
        if (next?.row && live.row && next.row !== live.row) moved.set(next.ref, placeOf(next, next.row))
      }
      previous = now
    }

    // A refused value stops the steps after it, so a save at the end runs only when every change took.
    for (const [index, step] of steps.entries()) {
      if (extra.signal?.aborted) {
        error = { step: index, message: `Cancelled: ${step.action} on ${step.ref} didn't run.` }
        break
      }

      try {
        opened.clear()
        const ran = await runStep(step, extra)
        await frames()
        const now = scan()
        // The agent's own change, and what it opened on the way, aren't news to it
        markStepRead(now, ran.ref)
        const rejection = rejectionOf(index, ran, now)
        if (ran.warning) warnings.push(ran.warning)

        // A set to what it already held passes and says so; a move with nowhere to go fails.
        const after = now.find((live) => live.ref === ran.ref)
        const unchanged = !!ran.before && !!after && JSON.stringify(after.state) === ran.before
        if (unchanged && !rejection && ran.expected && after.state[ran.expected.key] !== REDACTED) {
          done.push(
            `${ran.label ?? ran.ref} is already ${JSON.stringify(after.state[ran.expected.key])}, so nothing changed.`,
          )
        } else {
          done.push(ran.what)
        }

        const remaining = steps.length - index - 1
        if (unchanged && !ran.expected && moveActions.has(step.action)) {
          error = { step: index, message: `${ran.what} had no effect.${skippedNote(remaining)}` }
          compare(now)
          break
        }

        compare(now)

        // The step's own component may have come onto the page during the step, so `compare` never saw it before.
        const target = now.find((live) => live.ref === ran.ref)
        if (target?.row && ran.row && target.row !== ran.row) moved.set(target.ref, placeOf(target, target.row))
        if (target && ran.value && ran.value.key in target.state) {
          const value = target.state[ran.value.key]
          if (JSON.stringify(value) !== JSON.stringify(ran.value.value)) stepped.add(target.ref)
        }

        if (rejection) {
          rejected.push(rejection)
          const kept = JSON.stringify(rejection.committed)
          const requested = JSON.stringify(rejection.requested)
          const name = rejection.label ?? rejection.ref
          error = {
            step: index,
            message: `The page kept ${kept}, not ${requested}, on ${name}.${skippedNote(remaining)}`,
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
    // The result lists every value, so the agent has read them all
    markRead(after)

    const valuesAfter = valuesOf(after)
    // A component that remounted has a new ref, so it's matched by where it sits
    const remounted = new Map(
      [...valuesBefore.values()].filter((item) => item.unmounted).map((item) => [item.slot, item]),
    )
    const values: AgentRunResult["values"] = {}
    const changed: AgentRunResult["changed"] = []
    for (const [ref, item] of valuesAfter) {
      const { ref: _ref, key, slot, ...value } = item
      values[ref] = value

      const was = valuesBefore.get(ref) ?? (item.unmounted ? undefined : remounted.get(slot))
      const differs = was ? JSON.stringify(was.value) !== JSON.stringify(item.value) : stepped.has(ref)
      if (!differs) continue

      const { value: _value, unmounted: _unmounted, error: _error, ...about } = value
      changed.push({ ref, ...about, key, previous: was?.value, value: item.value })
    }

    // New on the page, or there but empty before, like a disabled button the step gave a name
    const fresh = after.filter((live) => {
      const was = before.get(live.ref)
      return listed(live) && !(was && listed(was))
    })
    const added = fresh.slice(0, maxAddedLines).map(lineOf)
    if (fresh.length > maxAddedLines) added.push(`and ${fresh.length - maxAddedLines} more: call find to reach them`)

    return {
      ok: !error && rejected.length === 0,
      done,
      ...(error ? { error } : {}),
      ...(rejected.length ? { rejected } : {}),
      changed,
      ...(moved.size ? { moved: [...moved.values()] } : {}),
      ...(removed.length ? { removed } : {}),
      ...(added.length ? { added } : {}),
      ...(warnings.length ? { warnings } : {}),
      values,
    }
  }

  return { list, inspect, find, run, subscribe, trackChanges, destroy }
}

export type Agent = ReturnType<typeof createAgent>

function sectionOf(el: Element) {
  return el.parentElement?.closest(sectionSelector) ?? null
}

// Hidden by a closed section a step can open, not by being off the page.
function hidesIn(el: Element) {
  return !!el.parentElement?.closest(closedSectionSelector)
}

function inPageOrder(a: { el: Element }, b: { el: Element }) {
  if (a.el === b.el) return 0
  return a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
}

// Gone because its section closed and unmounted, not because the app removed it.
function leftWithSection(item: { section: Element | null }) {
  return !!item.section && !item.section.isConnected
}

function isTextField(el: HTMLInputElement | HTMLTextAreaElement) {
  return el.type !== "hidden" && el.type !== "checkbox" && el.type !== "radio"
}

// The declared value key, else `value` or `checked` when the state has one.
function valueKeyIn(descriptor: AgentDescriptor, state: Record<string, unknown>) {
  if (descriptor.value != null) return descriptor.value
  if ("value" in state) return "value"
  if ("checked" in state) return "checked"
  return undefined
}

function skippedNote(count: number) {
  return count ? ` The ${count} step${count > 1 ? "s" : ""} after it didn't run.` : ""
}

const isBusy = (el: Element) =>
  el.isConnected &&
  (el.getAttribute("aria-busy") === "true" || el.hasAttribute("data-loading") || el.hasAttribute("data-pending"))

// Resolves true once a pressed button stops showing it's busy, or false after `ms`
function whenIdle(el: Element, ms: number): Promise<boolean> {
  if (!isBusy(el)) return Promise.resolve(true)

  return new Promise((resolve) => {
    const deadline = Timeout.create()

    // The whole document, so the button leaving the page counts as done
    const observer = new MutationObserver(() => {
      if (!isBusy(el)) finish(true)
    })

    const finish = (idle: boolean) => {
      observer.disconnect()
      deadline.cancel()
      resolve(idle)
    }

    observer.observe(el.ownerDocument, {
      subtree: true,
      childList: true,
      attributeFilter: ["aria-busy", "data-loading", "data-pending"],
    })
    deadline.start(ms, () => finish(!isBusy(el)))
  })
}

// Checked after each machine update, so it waits on the page, not on a guess at render time.
function whenTrue(running: RunningMachine, done: () => boolean, ms: number): Promise<boolean> {
  if (done()) return Promise.resolve(true)

  return new Promise((resolve) => {
    const deadline = Timeout.create()

    const finish = (ok: boolean) => {
      stop()
      deadline.cancel()
      resolve(ok)
    }

    const stop = running.subscribe(() => {
      if (done()) finish(true)
    })
    deadline.start(ms, () => finish(false))
  })
}

export { textOf }
