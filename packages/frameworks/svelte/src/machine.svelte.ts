import type {
  ActionsOrFn,
  BindableContext,
  ChooseFn,
  ComputedFn,
  EffectParams,
  EffectRecord,
  EffectsOrFn,
  GuardFn,
  Machine,
  MachineSchema,
  Params,
  InputProps,
  Service,
} from "@zag-js/core"
import {
  createReplaceTracker,
  createScope,
  findTransition,
  getExitEnterStates,
  hasTag,
  INIT_STATE,
  isWatchEffect,
  MachineStatus,
  matchesState,
  registerMachine,
  resolveStateValue,
  watchEffect,
} from "@zag-js/core"
import { toArray } from "@zag-js/utils/array"
import { noop } from "@zag-js/utils/functions"
import { ensure, isFunction, isString, warn } from "@zag-js/utils/guard"
import { compact, isEqual } from "@zag-js/utils/object"
import { flushSync, onDestroy, onMount, untrack } from "svelte"
import { bindable } from "./bindable.svelte"
import { useRefs } from "./refs.svelte"
import { effectSync, track } from "./track.svelte"

function access<T>(userProps: T | (() => T)): T {
  if (isFunction(userProps)) return userProps()
  return userProps
}

export function useMachine<T extends MachineSchema>(
  machine: Machine<T>,
  userProps: InputProps<T> | (() => InputProps<T>),
): Service<T> {
  let status = MachineStatus.NotStarted

  const liveScope = $derived.by(() => {
    const { id, ids, getRootNode } = access(userProps) as any
    return createScope({ id, ids, getRootNode })
  })
  // Reads after stop get the values at unmount: a component derived can't be read once it's destroyed
  let scopeAtStop: any
  const scope = () => (status === MachineStatus.Stopped ? scopeAtStop : liveScope)

  const debug = (...args: any[]) => {
    if (machine.debug) console.log(...args)
  }

  const liveProps: any = $derived(
    machine.props?.({ props: compact(access(userProps)), scope: scope() }) ?? access(userProps),
  )
  let propsAtStop: any
  const prop = useProp(() => (status === MachineStatus.Stopped ? propsAtStop : liveProps))

  const context: any = machine.context?.({
    prop,
    bindable: bindable,
    get scope() {
      return scope()
    },
    flush: flush,
    getContext() {
      return ctx
    },
    getComputed() {
      return computed as any
    },
    getRefs() {
      return refs as any
    },
    getEvent() {
      return getEvent()
    },
  })

  const ctx: BindableContext<T> = {
    get(key) {
      return context?.[key].get()
    },
    set(key, value) {
      context?.[key].set(value)
    },
    initial(key) {
      return context?.[key].initial
    },
    hash(key) {
      const current = context?.[key].get()
      return context?.[key].hash(current)
    },
  }

  let effects = new Map<number, EffectRecord>()
  let effectId = 0

  let notify: VoidFunction = noop
  let transitionRef: { current: any } = { current: null }

  let previousEventRef: { current: any } = { current: null }
  let eventRef: { current: any } = { current: { type: "" } }

  const getEvent = () => ({
    ...eventRef.current,
    current() {
      return eventRef.current
    },
    previous() {
      return previousEventRef.current
    },
  })

  const getState = () => ({
    ...state,
    hasTag(tag: T["tag"]) {
      const currentState = state.get()
      return hasTag(machine, currentState, tag)
    },
    matches(...values: T["state"][]) {
      const currentState = state.get()
      return values.some((value) => matchesState(currentState as string, value as string))
    },
  })

  const refs = useRefs(machine.refs?.({ prop, context: ctx }) ?? {})

  const getParams = (): Params<T> => ({
    state: getState(),
    context: ctx,
    event: getEvent(),
    prop,
    send,
    action,
    guard,
    track,
    refs,
    computed,
    flush,
    scope: scope(),
    choose,
  })

  const action = (keys: ActionsOrFn<T> | undefined) => {
    const strs = isFunction(keys) ? keys(getParams()) : keys
    if (!strs) return
    const fns = strs.map((s) => {
      const fn = machine.implementations?.actions?.[s]
      if (!fn) warn(`[zag-js] No implementation found for action "${JSON.stringify(s)}"`)
      return fn
    })
    for (const fn of fns) {
      fn?.(getParams())
    }
  }

  const guard = (str: T["guard"] | GuardFn<T>) => {
    if (isFunction(str)) return str(getParams())
    const fn = machine.implementations?.guards?.[str]
    if (!fn) warn(`[zag-js] No implementation found for guard "${JSON.stringify(str)}"`)
    return fn?.(getParams())
  }

  const startEffects = (path: string, keys: EffectsOrFn<T> | undefined) => {
    const strs = isFunction(keys) ? keys(getParams()) : keys
    if (!strs) return

    for (const name of strs) {
      const fn = machine.implementations?.effects?.[name]
      if (!fn) {
        warn(`[zag-js] No implementation found for effect "${JSON.stringify(name)}"`)
        continue
      }

      const result = fn({ ...getParams(), watchEffect } as EffectParams<T>)

      // one record per invocation, so a re-entered path keeps every setup's own cleanup
      const id = ++effectId
      const record: EffectRecord = { id, path, cleanup: undefined }

      if (isWatchEffect(result)) {
        record.deps = result.deps
        record.setup = result.setup
        const cleanup = result.setup()
        record.cleanup = isFunction(cleanup) ? cleanup : undefined
        // snapshot after setup, so a dep that setup itself touches cannot loop
        record.values = result.deps.map((d) => d())
      } else if (isFunction(result)) {
        record.cleanup = result
      }

      effects.set(id, record)
    }

    notify()
  }

  const stopEffects = (path: string) => {
    for (const [id, record] of effects) {
      if (record.path !== path) continue
      record.cleanup?.("exit")
      effects.delete(id)
    }
    notify()
  }

  const reconcileEffects = () => {
    if (status !== MachineStatus.Started) return

    let stale: EffectRecord[] | undefined

    for (const record of effects.values()) {
      const deps = record.deps
      if (!deps) continue
      const next = deps.map((d) => d())
      if (!next.some((value, index) => !isEqual(record.values![index], value))) continue
      record.values = next
      // setup() reads live values, so an already-queued restart covers this change too
      if (record.pending) continue
      record.pending = true
      ;(stale ??= []).push(record)
    }

    if (!stale) return

    // restart off the tracked scope, so setup()'s reads don't subscribe the reconciler
    queueMicrotask(() => {
      for (const record of stale) {
        record.pending = false
        if (!effects.has(record.id)) continue
        record.cleanup?.("restart")
        const cleanup = record.setup!()
        record.cleanup = isFunction(cleanup) ? cleanup : undefined
      }
    })
  }

  const choose: ChooseFn<T> = (transitions) => {
    return toArray(transitions).find((t) => {
      let result = !t.guard
      if (isString(t.guard)) result = !!guard(t.guard)
      else if (isFunction(t.guard)) result = t.guard(getParams())
      return result
    })
  }

  const computed: ComputedFn<T> = (key) => {
    ensure(machine.computed, () => `[zag-js] No computed object found on machine`)
    const fn = machine.computed[key]
    return fn({
      context: ctx,
      event: getEvent(),
      prop,
      refs,
      scope: scope(),
      computed: computed as any,
    })
  }

  const state = bindable(() => ({
    defaultValue: resolveStateValue(machine, machine.initialState({ prop })),
    onChange(nextState, prevState) {
      const { exiting, entering } = getExitEnterStates(machine, prevState, nextState, transitionRef.current?.reenter)

      exiting.forEach((item) => {
        stopEffects(item.path)
      })

      exiting.forEach((item) => {
        action(item.state?.exit)
      })

      action(transitionRef.current?.actions)

      entering.forEach((item) => {
        startEffects(item.path, item.state?.effects)
      })

      if (prevState === INIT_STATE) {
        action(machine.entry)
        startEffects(INIT_STATE, machine.effects)
      }

      entering.forEach((item) => {
        action(item.state?.entry)
      })
    },
  }))

  // `null` once started, so events sent after unmount are dropped
  let pendingEvents: any[] | null = []
  let unregister: VoidFunction | undefined

  // For the machine registry: watches state and context while someone listens, after Svelte updates the page
  const changeListeners = new Set<VoidFunction>()
  let stopWatching: VoidFunction | undefined
  const subscribe = (fn: VoidFunction) => {
    changeListeners.add(fn)
    stopWatching ??= $effect.root(() => {
      const read = () => [state.get(), ...Object.keys(context ?? {}).map((key) => ctx.get(key as any))]
      // Compared, not skipped: the first run can come after a change
      let last = untrack(read)
      $effect(() => {
        const next = read()
        if (next.every((value, index) => Object.is(value, last[index]))) return
        last = next
        untrack(() => changeListeners.forEach((listener) => listener()))
      })
    })
    return () => {
      changeListeners.delete(fn)
      if (changeListeners.size) return
      stopWatching?.()
      stopWatching = undefined
    }
  }

  onMount(() => {
    const started = status === MachineStatus.Started
    status = MachineStatus.Started
    debug(started ? "rehydrating..." : "initializing...")
    state.invoke(state.initial!, INIT_STATE)

    const events = pendingEvents
    pendingEvents = null
    events?.forEach((event) => processEvent(event))

    unregister = registerMachine({ machine, getService: () => service, subscribe })
  })

  onDestroy(() => {
    if (status !== MachineStatus.Started) return
    unregister?.()
    unregister = undefined
    stopWatching?.()
    stopWatching = undefined

    debug("unmounting...")
    // Teardown reads are current and don't warn
    propsAtStop = liveProps
    scopeAtStop = liveScope
    status = MachineStatus.Stopped

    effects.forEach((record) => record.cleanup?.("exit"))
    effects = new Map()
    transitionRef.current = null

    action(machine.exit)
  })

  const replaceTracker = createReplaceTracker()

  const send = (event: any) => {
    const key = event.replaces
    if (!key) return processEvent(event)
    // A later event with the same key replaces this one if it hasn't run yet
    const token = replaceTracker.claim(key)
    queueMicrotask(() => {
      if (replaceTracker.isReplaced(key, token)) return
      processEvent(event)
    })
  }

  const processEvent = (event: any) => {
    if (status !== MachineStatus.Started) {
      // Held until the first start, e.g. a focus from an action or attachment
      pendingEvents?.push(event)
      return
    }

    previousEventRef.current = eventRef.current
    eventRef.current = event

    let currentState = state.get()

    const { transitions, source } = findTransition(machine, currentState, event.type as string)
    const transition = choose(transitions)
    if (!transition) return

    // save current transition
    transitionRef.current = transition
    const target = resolveStateValue(machine, transition.target ?? currentState, source)

    debug("transition", event.type, transition.target || currentState, `(${transition.actions})`)

    const changed = target !== currentState
    if (changed) {
      // state change is high priority
      state.set(target)
    } else if (transition.reenter) {
      // reenter will re-invoke the current state
      state.invoke(currentState, currentState)
    } else {
      // call transition actions
      action(transition.actions)
    }
  }

  machine.watch?.(getParams())

  notify = effectSync(reconcileEffects)

  const service = {
    get state() {
      return getState()
    },
    send,
    context: ctx,
    prop,
    get scope() {
      return scope()
    },
    refs,
    computed,
    get event() {
      return getEvent()
    },
    getStatus: () => status,
  } as Service<T>

  return service
}

function useProp<T>(value: () => T) {
  return function get<K extends keyof T>(key: K): T[K] {
    return value()[key]
  }
}

function flush(fn: VoidFunction) {
  // Wait for the current update to finish, then apply the changes made in `fn` synchronously.
  // Calling `flushSync` while Svelte runs effects is ignored and warns (`flush_sync_ignored`).
  queueMicrotask(() => {
    flushSync(() => fn())
  })
}
