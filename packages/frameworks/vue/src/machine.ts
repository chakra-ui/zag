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
  InputProps,
  Scope,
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
  computed as __computed,
  getCurrentScope,
  nextTick,
  onBeforeUnmount,
  onMounted,
  toValue,
  watch,
  type ComputedRef,
  type Ref,
} from "vue"
import { bindable } from "./bindable"
import { useRefs } from "./refs"
import { useEffectSync, useTrack } from "./track"

type MaybeRef<T> = T | Ref<T> | ComputedRef<T>

export function useMachine<T extends MachineSchema>(
  machine: Machine<T>,
  userProps: MaybeRef<InputProps<T>> = {} as InputProps<T>,
): Service<T> {
  let scopeProps: Pick<Scope, "id" | "ids" | "getRootNode"> | undefined

  // Reuse the scope so readers don't track every prop
  const scope = __computed((prev?: Scope) => {
    const { id, ids, getRootNode } = toValue(userProps) as any
    if (
      prev &&
      scopeProps &&
      scopeProps.id === id &&
      scopeProps.getRootNode === getRootNode &&
      isEqual(scopeProps.ids, ids)
    ) {
      return prev
    }
    scopeProps = { id, ids, getRootNode }
    return createScope(scopeProps)
  })

  const debug = (...args: any[]) => {
    if (machine.debug) console.log(...args)
  }

  const props: any = __computed(
    () =>
      machine.props?.({
        props: compact(toValue(userProps)),
        get scope() {
          return scope.value
        },
      }) ?? toValue(userProps),
  )

  const prop = useProp<any>(props)

  const context: any = machine.context?.({
    prop,
    bindable,
    get scope() {
      return scope.value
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
  })

  const ctx: BindableContext<T> = {
    get(key) {
      return context[key]?.get()
    },
    set(key, value) {
      context[key]?.set(value)
    },
    initial(key) {
      return context[key]?.initial
    },
    hash(key) {
      const current = context[key]?.get()
      return context[key]?.hash(current)
    },
  }

  let effects = new Map<number, EffectRecord>()
  let effectId = 0

  let notify: VoidFunction = noop
  let transitionRef: any = null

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
    matches(...values: T["state"][]) {
      const currentState = state.get()
      return values.some((value) => matchesState(currentState as string, value as string))
    },
    hasTag(tag: T["tag"]) {
      const currentState = state.get()
      return hasTag(machine, currentState, tag)
    },
  })

  const refs = useRefs(machine.refs?.({ prop, context: ctx }) ?? {})

  const getParams = (): any => ({
    state: getState(),
    context: ctx,
    event: getEvent(),
    prop,
    send,
    action,
    guard,
    track: useTrack,
    refs,
    computed,
    flush,
    get scope() {
      return scope.value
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
      context: ctx as any,
      event: getEvent(),
      prop,
      refs,
      get scope() {
        return scope.value
      },
      computed: computed as any,
    })
  }

  const state = bindable(() => ({
    defaultValue: resolveStateValue(machine, machine.initialState({ prop })),
    onChange(nextState, prevState) {
      const { exiting, entering } = getExitEnterStates(machine, prevState, nextState, transitionRef?.reenter)

      exiting.forEach((item) => {
        stopEffects(item.path)
      })

      exiting.forEach((item) => {
        action(item.state?.exit)
      })

      action(transitionRef?.actions)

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
  let pendingEvents: T["event"][] = []
  let unregister: VoidFunction | undefined

  // For the machine registry: watches state and context while someone listens, after Vue updates the page
  const changeListeners = new Set<VoidFunction>()
  const setupScope = getCurrentScope()
  let stopWatching: VoidFunction | undefined
  const subscribe = (fn: VoidFunction) => {
    changeListeners.add(fn)
    stopWatching ??= setupScope?.run(() =>
      watch(
        () => [state.get(), ...Object.keys(context ?? {}).map((key) => ctx.get(key as any))],
        () => changeListeners.forEach((listener) => listener()),
        { flush: "post" },
      ),
    )
    return () => {
      changeListeners.delete(fn)
      if (changeListeners.size) return
      stopWatching?.()
      stopWatching = undefined
    }
  }

  onMounted(() => {
    const started = status === MachineStatus.Started
    status = MachineStatus.Started
    debug(started ? "rehydrating..." : "initializing...")
    state.invoke(state.initial!, INIT_STATE)

    // Replay events buffered before machine started (child mounts before parent in Vue)
    const events = pendingEvents
    pendingEvents = []
    for (const event of events) {
      send(event)
    }

    unregister = registerMachine({ machine, getService: () => service, subscribe })
  })

  onBeforeUnmount(() => {
    unregister?.()
    unregister = undefined
    stopWatching?.()
    stopWatching = undefined
    status = MachineStatus.Stopped
    pendingEvents = []
    debug("unmounting...")

    for (const record of effects.values()) record.cleanup?.("exit")
    effects = new Map()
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
      pendingEvents.push(event)
      return
    }

    previousEventRef.current = eventRef.current
    eventRef.current = event

    let currentState = state.get()

    const { transitions, source } = findTransition(machine, currentState, event.type as string)
    const transition = choose(transitions)
    if (!transition) return

    // save current transition
    transitionRef = transition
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

  notify = useEffectSync(reconcileEffects)

  const service = {
    state: getState(),
    send,
    context: ctx,
    prop,
    get scope() {
      return scope.value
    },
    refs,
    computed,
    event: getEvent(),
    getStatus: () => status,
  } as Service<T>

  return service
}

function useProp<T>(valueRef: Ref<T>) {
  return function get<K extends keyof T>(key: K): T[K] {
    return valueRef.value[key]
  }
}

const flush = (fn: VoidFunction) => {
  nextTick().then(() => {
    fn()
  })
}
