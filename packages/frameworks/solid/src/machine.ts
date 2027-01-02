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
import {
  type Accessor,
  createEffect,
  createMemo,
  createRoot,
  flush as flushSolid,
  merge,
  onSettled,
  untrack,
} from "solid-js"
import { createBindable } from "./bindable"
import { createRefs } from "./refs"
import { createEffectSync, createTrack, isRunningEffect } from "./track"

export function useMachine<T extends MachineSchema>(
  machine: Machine<T>,
  userProps: InputProps<T> | Accessor<InputProps<T>> = {} as InputProps<T>,
): Service<T> {
  const scope = createMemo(() => {
    const { id, ids, getRootNode } = access(userProps) as any
    return createScope({ id, ids, getRootNode })
  })

  const debug = (...args: any[]) => {
    if (machine.debug) console.log(...args)
  }

  const props = createMemo(
    () =>
      machine.props?.({
        // Solid's merged props are proxies, which compact() skips
        props: compact({ ...access(userProps) }),
        scope: scope(),
      }) ?? access(userProps),
  )

  const prop: any = createProp(props)

  const context: any = untrack(() =>
    machine.context?.({
      prop,
      bindable: createBindable,
      get scope() {
        return scope()
      },
      flush,
      getContext() {
        return ctx as any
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
    }),
  )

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

  const effects = { current: new Map<number, EffectRecord>() }
  let effectId = 0

  let notify: VoidFunction = noop
  const transitionRef: { current: any } = { current: null }

  const previousEventRef: { current: any } = { current: null }
  const eventRef: { current: any } = { current: { type: "" } }

  const getEvent = (): any =>
    merge(eventRef.current, {
      current() {
        return eventRef.current
      },
      previous() {
        return previousEventRef.current
      },
    })

  const getState = () =>
    merge(state, {
      matches(...values: T["state"][]) {
        const current = state.get()
        return values.some((value) => matchesState(current as string, value as string))
      },
      hasTag(tag: T["tag"]) {
        const current = state.get()
        return hasTag(machine, current, tag)
      },
    })

  const refs = createRefs(untrack(() => machine.refs?.({ prop, context: ctx })) ?? {})

  const getParams = (): Params<T> => ({
    state: getState(),
    context: ctx,
    event: getEvent(),
    prop,
    send,
    action,
    guard,
    track: createTrack,
    refs,
    computed,
    flush,
    get scope() {
      return scope()
    },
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

      effects.current.set(id, record)
    }

    notify()
  }

  const stopEffects = (path: string) => {
    for (const [id, record] of effects.current) {
      if (record.path !== path) continue
      record.cleanup?.("exit")
      effects.current.delete(id)
    }
    notify()
  }

  const readEffectDeps = () => {
    const values: [EffectRecord, any[]][] = []
    for (const record of effects.current.values()) {
      if (record.deps) values.push([record, record.deps.map((d) => d())])
    }
    return values
  }

  const reconcileEffects = (values: [EffectRecord, any[]][]) => {
    if (status !== MachineStatus.Started) return

    let stale: EffectRecord[] | undefined

    for (const [record, next] of values) {
      if (!effects.current.has(record.id)) continue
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
        if (!effects.current.has(record.id)) continue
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
      event: eventRef.current,
      prop,
      refs,
      scope: scope(),
      computed: computed,
    })
  }

  const state = createBindable(() => ({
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

  let status = MachineStatus.NotStarted
  let unregister: VoidFunction | undefined
  // `null` once started, so events sent after stop are dropped
  let pendingEvents: any[] | null = []

  // For the machine registry: watches state and context while someone listens, after Solid updates the page
  const changeListeners = new Set<VoidFunction>()
  let stopWatching: VoidFunction | undefined
  const subscribe = (fn: VoidFunction) => {
    changeListeners.add(fn)
    stopWatching ??= createRoot((dispose) => {
      const read = () => [state.get(), ...Object.keys(context ?? {}).map((key) => ctx.get(key as any))]
      // Compared, not skipped: the first run can come after a change
      let last = untrack(read)
      createEffect(read, (next) => {
        if (next.every((value, index) => Object.is(value, last[index]))) return
        last = next
        untrack(() => changeListeners.forEach((listener) => listener()))
      })
      return dispose
    })
    return () => {
      changeListeners.delete(fn)
      if (changeListeners.size) return
      stopWatching?.()
      stopWatching = undefined
    }
  }

  const replaceTracker = createReplaceTracker()

  const send = (event: any) => {
    const key = event.replaces
    const token = key ? replaceTracker.claim(key) : undefined
    queueMicrotask(() => {
      if (key && token && replaceTracker.isReplaced(key, token)) return
      processEvent(event)
    })
  }

  const processEvent = (event: any) => {
    if (status !== MachineStatus.Started) {
      // Held until the first start, e.g. a ref handing over its node during render
      pendingEvents?.push(event)
      return
    }

    previousEventRef.current = eventRef.current
    eventRef.current = event

    let currentState = untrack(() => state.get())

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

  onSettled(() => {
    let cancelled = false
    // Entry actions may flush, which onSettled forbids.
    queueMicrotask(() => {
      if (cancelled) return
      const started = status === MachineStatus.Started
      status = MachineStatus.Started
      debug(started ? "rehydrating..." : "initializing...")
      state.invoke(state.initial!, INIT_STATE)

      const events = pendingEvents
      pendingEvents = null
      events?.forEach((event) => processEvent(event))

      unregister = registerMachine({ machine, getService: () => service, subscribe })
    })
    // Stops the machine here rather than in `onCleanup`: exit effects and actions may write context, and Solid reports
    // a write from `onCleanup` as a write in an owned scope.
    return () => {
      cancelled = true
      if (status !== MachineStatus.Started) return
      unregister?.()
      unregister = undefined
      stopWatching?.()
      stopWatching = undefined

      debug("unmounting...")
      status = MachineStatus.Stopped

      effects.current.forEach((record) => record.cleanup?.("exit"))
      effects.current = new Map()
      transitionRef.current = null

      action(machine.exit)
    }
  })

  notify = createEffectSync(readEffectDeps, reconcileEffects)

  const service = {
    state: getState(),
    send,
    context: ctx,
    prop,
    get scope() {
      return scope()
    },
    refs,
    computed,
    event: getEvent(),
    getStatus: () => status,
  } as unknown as Service<T>

  return service
}

function flush(fn: VoidFunction) {
  fn()
  // Solid applies writes made in an effect itself, and warns if asked to flush there
  if (!isRunningEffect()) flushSolid()
}

function access<T>(value: T | Accessor<T>) {
  return isFunction(value) ? value() : value
}

function createProp<T>(value: Accessor<T>) {
  return function get<K extends keyof T>(key: K): T[K] {
    return value()[key]
  }
}
