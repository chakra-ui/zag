import type { RunningMachine } from "@zag-js/core"
import { addGlobalEvent, getEventTarget, Timeout } from "@zag-js/dom-query"
import { isShown, REDACTED } from "./dom"

/** A change on the page since the agent last looked, made by a person, the app or the agent. */
export interface AgentChange {
  /** The component's ref, as `snapshot` lists it */
  ref: string
  component: string
  label?: string | undefined
  /** The state key that changed, like `value`, `checked` or `open` */
  key: string
  previous: unknown
  value: unknown
  /** `"agent"` when an `act` step made it, `"user"` for a person or the app */
  source: "agent" | "user"
}

export type AgentChangeListener = (change: AgentChange) => void

/** One component as the feed reads it when it changes. */
export interface ObservedComponent {
  ref: string
  component: string
  label?: string | undefined
  el: Element
  state: Record<string, unknown>
  /** The key whose value stays private, from `data-agent-secret` or a password field */
  secretKey?: string | undefined
}

/**
 * Reports each change to the components the bridge describes. Watches nothing until someone subscribes. A change
 * made while a pointer is pressed, like a drag, reports once the pointer lifts, from its first value to its last.
 */
export function createChangeFeed(options: ChangeFeedOptions) {
  const listeners = new Set<AgentChangeListener>()
  const machines = new Set<RunningMachine>()
  const watched = new Map<RunningMachine, Watched>()
  const fieldValues = new WeakMap<Element, unknown>()
  const settle = Timeout.create()
  let cleanups: VoidFunction[] = []

  /* -----------------------------------------------------------------------------
   * State
   * -----------------------------------------------------------------------------*/

  const state = {
    phase: "idle" as Phase,
    // By ref and key. Values stay unredacted until sent, so a held secret that changed isn't taken for one that didn't
    held: new Map<string, Pending>(),
  }

  /* -----------------------------------------------------------------------------
   * Transitions: every input goes through here
   * -----------------------------------------------------------------------------*/

  function send(input: FeedInput) {
    switch (input.type) {
      case "PRESS":
        // A press before the last one settled starts a new gesture
        if (settle.isActive()) {
          settle.cancel()
          release()
        }
        state.phase = "pressed"
        break

      case "LIFT":
        if (state.phase !== "pressed") return
        // A task later: every adapter renders within the lift's own task, so its last change, like a slider's, is in
        settle.start(0, () => send({ type: "SETTLED" }))
        break

      case "SETTLED":
        state.phase = "idle"
        release()
        break

      case "CHANGE":
        if (input.pending.change.source === "agent") {
          // What the person did before the agent's step comes first
          release()
          emit(input.pending)
        } else if (state.phase === "pressed") {
          hold(input.pending)
        } else {
          emit(input.pending)
        }
        break

      case "STOP":
        settle.cancel()
        state.held.clear()
        state.phase = "idle"
        break
    }
  }

  /* -----------------------------------------------------------------------------
   * Steps
   * -----------------------------------------------------------------------------*/

  function emit({ change, secret }: Pending) {
    const sent = secret ? { ...change, previous: REDACTED, value: REDACTED } : change
    listeners.forEach((listener) => listener(sent))
  }

  function hold(pending: Pending) {
    const id = `${pending.change.ref}:${pending.change.key}`
    const first = state.held.get(id)
    const previous = first ? first.change.previous : pending.change.previous
    state.held.set(id, { ...pending, change: { ...pending.change, previous } })
  }

  function release() {
    const pending = [...state.held.values()]
    state.held.clear()
    for (const one of pending) {
      if (!isSame(one.change.previous, one.change.value)) emit(one)
    }
  }

  function compare(observed: ObservedComponent, last: Record<string, unknown>) {
    // A hidden component's change waits for the next snapshot, but a popup opening or closing is always news
    const hidden = !isShown(observed.el)

    for (const key of Object.keys(observed.state)) {
      const previous = last[key]
      const value = observed.state[key]
      if (isSame(previous, value)) continue
      if (hidden && key !== "open") continue

      const change: AgentChange = {
        ref: observed.ref,
        component: observed.component,
        label: observed.label,
        key,
        previous,
        value,
        source: options.isActing() ? "agent" : "user",
      }
      send({ type: "CHANGE", pending: { change, secret: key === observed.secretKey } })
    }
  }

  function watch(running: RunningMachine) {
    if (watched.has(running)) return

    const entry: Watched = { last: readState(running), stop: noop }
    entry.stop = running.subscribe(() => {
      const observed = options.read(running)
      if (!observed) return
      const last = entry.last
      entry.last = observed.state
      compare(observed, last)
    })

    watched.set(running, entry)
  }

  function unwatch(running: RunningMachine) {
    watched.get(running)?.stop()
    watched.delete(running)
  }

  function readState(running: RunningMachine) {
    return options.read(running)?.state ?? {}
  }

  function readFieldChange(el: Element | null) {
    if (!el) return
    const observed = options.readField(el)
    if (!observed) return

    const previous = fieldValues.has(el) ? fieldValues.get(el) : (el as HTMLInputElement).defaultValue
    fieldValues.set(el, observed.state.value)
    compare(observed, { value: previous })
  }

  function rememberField(el: Element | null) {
    if (!el) return
    const observed = options.readField(el)
    if (observed) fieldValues.set(el, observed.state.value)
  }

  /* -----------------------------------------------------------------------------
   * Listeners
   * -----------------------------------------------------------------------------*/

  function start() {
    machines.forEach(watch)

    const doc = globalThis.document
    const capture = { capture: true }
    cleanups = [
      addGlobalEvent(doc, "focusin", (event) => rememberField(getEventTarget<Element>(event)), capture),
      addGlobalEvent(doc, "input", (event) => readFieldChange(getEventTarget<Element>(event)), capture),
      addGlobalEvent(doc, "pointerdown", () => send({ type: "PRESS" }), capture),
      addGlobalEvent(doc, "pointerup", () => send({ type: "LIFT" }), capture),
      addGlobalEvent(doc, "pointercancel", () => send({ type: "LIFT" }), capture),
    ]
  }

  function stop() {
    watched.forEach((entry) => entry.stop())
    watched.clear()
    cleanups.forEach((cleanup) => cleanup())
    cleanups = []
    send({ type: "STOP" })
  }

  return {
    /** For the bridge: a machine started */
    add(running: RunningMachine) {
      machines.add(running)
      if (listeners.size) watch(running)
    },
    /** For the bridge: a machine stopped */
    remove(running: RunningMachine) {
      machines.delete(running)
      unwatch(running)
    },
    subscribe(listener: AgentChangeListener): VoidFunction {
      listeners.add(listener)
      if (listeners.size === 1) start()
      return () => {
        if (!listeners.delete(listener) || listeners.size) return
        stop()
      }
    },
  }
}

/** What changed since the last `take`, newest last. */
export interface AgentChanges {
  changes: Omit<AgentChange, "source">[]
  /** How many older changes were left out past the limit */
  olderLeftOut?: number | undefined
}

// Beyond this, `take` keeps the newest and counts the rest
const CHANGE_LOG_LIMIT = 100

/**
 * Collects what a person or the app changes, one entry per component and key, from its first value to its last.
 * A key that changes back to where it started drops out.
 */
export function createChangeLog(subscribe: (listener: AgentChangeListener) => VoidFunction) {
  const queued = new Map<string, AgentChange>()

  const stop = subscribe((change) => {
    if (change.source === "agent") return

    const id = `${change.ref}:${change.key}`
    const first = queued.get(id)
    const merged = first ? { ...change, previous: first.previous } : change
    // Re-added, so the queue stays in the order of each key's latest change
    queued.delete(id)

    // A secret reads the same before and after, so it stays listed
    const isBack = merged.value !== REDACTED && isSame(merged.previous, merged.value)
    if (!isBack) queued.set(id, merged)
  })

  function take(): AgentChanges {
    const all = [...queued.values()].map(withoutSource)
    queued.clear()

    const changes = all.slice(-CHANGE_LOG_LIMIT)
    const olderLeftOut = all.length - changes.length
    return olderLeftOut ? { changes, olderLeftOut } : { changes }
  }

  return { take, stop }
}

const withoutSource = ({ source: _source, ...change }: AgentChange) => change

const noop = () => {}

const isSame = (a: unknown, b: unknown) => Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b)

/* -----------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------*/

interface ChangeFeedOptions {
  /** Reads a machine the bridge describes, or nothing when it's unknown, off the page or off-limits */
  read: (running: RunningMachine) => ObservedComponent | undefined
  /** Reads a plain text field the bridge lists, or nothing for any other element */
  readField: (el: Element) => ObservedComponent | undefined
  isActing: () => boolean
}

type Phase = "idle" | "pressed"

interface Pending {
  change: AgentChange
  secret: boolean
}

type FeedInput =
  | { type: "PRESS" }
  | { type: "LIFT" }
  | { type: "SETTLED" }
  | { type: "CHANGE"; pending: Pending }
  | { type: "STOP" }

interface Watched {
  last: Record<string, unknown>
  stop: VoidFunction
}
