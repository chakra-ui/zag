"use client"

import type {
  ActionsOrFn,
  Bindable,
  BindableContext,
  BindableRefs,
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
import { useMemo, useRef } from "react"
import { flushSync } from "react-dom"
import { useBindable } from "./bindable"
import { useRefs } from "./refs"
import { useConst, useStableFn } from "./stable"
import { useEffectSync, useTrack } from "./track"
import { useSafeLayoutEffect } from "./use-layout-effect"

export function useMachine<T extends MachineSchema>(
  machine: Machine<T>,
  userProps: InputProps<T> = {} as InputProps<T>,
): Service<T> {
  const scope = useMemo(() => {
    const { id, ids, getRootNode } = userProps as any
    return createScope({ id, ids, getRootNode })
  }, [userProps])

  const debug = (...args: any[]) => {
    if (machine.debug) console.log(...args)
  }

  const props: any = machine.props?.({ props: compact(userProps), scope }) ?? userProps
  const prop = useProp(props)

  const context = machine.context?.({
    prop,
    bindable: useBindable,
    scope,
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

  const contextRef = useLiveRef<any>(context)

  const ctx: BindableContext<T> = useConst(() => ({
    get(key) {
      return contextRef.current?.[key].ref.current
    },
    set(key, value) {
      contextRef.current?.[key].set(value)
    },
    initial(key) {
      return contextRef.current?.[key].initial
    },
    hash(key) {
      const current = contextRef.current?.[key].get()
      return contextRef.current?.[key].hash(current)
    },
  }))

  const effects = useRef(new Map<number, EffectRecord>())
  const effectId = useRef(0)
  const transitionRef = useRef<any>(null)

  let notify: VoidFunction = noop

  const previousEventRef = useRef<any>(null)
  const eventRef = useRef<any>({ type: "" })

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
      return values.some((value) => matchesState(state.ref.current as string, value as string))
    },
    hasTag(tag: T["tag"]) {
      return hasTag(machine, state.ref.current, tag)
    },
  })

  const refs: BindableRefs<T> = useRefs(machine.refs?.({ prop, context: ctx }) ?? {})

  const transition = useStableFn<Service<T>["send"]>((event) => {
    if (statusRef.current !== MachineStatus.Started) {
      // Held until the first start, e.g. the focus from `autoFocus` during commit
      pendingEventsRef.current?.push(event)
      return
    }

    previousEventRef.current = eventRef.current
    eventRef.current = event

    const currentState = getCurrentState()

    const { transitions, source } = findTransition(machine, currentState, event.type as string)
    const selectedTransition = choose(transitions)
    if (!selectedTransition) return

    // save current transition
    transitionRef.current = selectedTransition
    const target = resolveStateValue(machine, selectedTransition.target ?? currentState, source)

    debug("transition", event.type, selectedTransition.target || currentState, `(${selectedTransition.actions})`)

    const changed = target !== currentState
    if (changed) {
      // state change is high priority
      flushSync(() => state.set(target))
    } else if (selectedTransition.reenter) {
      // reenter will re-invoke the current state
      state.invoke(currentState, currentState)
    } else {
      // call transition actions
      action(selectedTransition.actions ?? [])
    }
  })

  const replaceTracker = useConst(createReplaceTracker)

  const send = useStableFn<Service<T>["send"]>((event) => {
    const key = event.replaces
    const token = key ? replaceTracker.claim(key) : undefined
    queueMicrotask(() => {
      if (key && token && replaceTracker.isReplaced(key, token)) return
      transition(event)
    })
  })

  const computed: ComputedFn<T> = useStableFn((key) => {
    ensure(machine.computed, () => `[zag-js] No computed object found on machine`)
    const fn = machine.computed[key]

    return fn({
      context: ctx as any,
      event: getEvent(),
      prop,
      refs,
      scope,
      computed: computed as any,
    })
  })

  const getParams = (): Params<T> => ({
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
    scope,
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

  const getEffectParams = (): EffectParams<T> => ({ ...getParams(), watchEffect })

  const startEffects = (path: string, keys: EffectsOrFn<T> | undefined) => {
    const strs = isFunction(keys) ? keys(getParams()) : keys
    if (!strs) return

    for (const name of strs) {
      const fn = machine.implementations?.effects?.[name]
      if (!fn) {
        warn(`[zag-js] No implementation found for effect "${JSON.stringify(name)}"`)
        continue
      }

      const result = fn(getEffectParams())

      // one record per invocation, so a re-entered path keeps every setup's own cleanup
      const id = ++effectId.current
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

  const reconcileEffects = () => {
    if (statusRef.current !== MachineStatus.Started) return

    let stale: EffectRecord[] | undefined

    for (const record of effects.current.values()) {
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

  const state = useBindable(() => ({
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

  // improve HMR (to restart effects)
  const hydratedStateRef = useRef<string | undefined>(undefined)
  const statusRef = useRef(MachineStatus.NotStarted)
  // `null` once started, so events sent after unmount are dropped
  const pendingEventsRef = useRef<Parameters<Service<T>["send"]>[0][] | null>([])

  const getStatus = useStableFn(() => statusRef.current)

  // The last committed service, and who hears each commit, for the machine registry
  const serviceRef = useRef<Service<T> | null>(null)
  const commitListeners = useConst(() => new Set<VoidFunction>())
  useSafeLayoutEffect(() => {
    serviceRef.current = service
    commitListeners.forEach((fn) => fn())
  })

  useSafeLayoutEffect(() => {
    // per mount, so a strict-mode remount doesn't revive the discarded mount's start
    let mounted = true
    let startedHere = false
    let unregister: VoidFunction | undefined

    queueMicrotask(() => {
      // Unmounted before starting: its effects would never be cleaned up
      if (!mounted) return
      startedHere = true
      const started = statusRef.current === MachineStatus.Started
      statusRef.current = MachineStatus.Started
      debug(started ? "rehydrating..." : "initializing...")

      // start the transition
      const initialState = hydratedStateRef.current ?? state.initial!
      state.invoke(initialState, started ? state.get() : INIT_STATE)

      const pendingEvents = pendingEventsRef.current
      pendingEventsRef.current = null
      pendingEvents?.forEach((event) => transition(event))

      unregister = registerMachine({
        machine,
        getService: () => serviceRef.current!,
        subscribe(fn) {
          commitListeners.add(fn)
          return () => commitListeners.delete(fn)
        },
      })
    })

    const fns = effects.current
    return () => {
      mounted = false
      unregister?.()
      const currentState = getCurrentState()
      debug("unmounting...")
      hydratedStateRef.current = currentState
      statusRef.current = MachineStatus.Stopped

      fns.forEach((record) => record.cleanup?.("exit"))
      effects.current = new Map()
      transitionRef.current = null

      queueMicrotask(() => {
        if (!startedHere) return
        action(machine.exit)
        statusRef.current = MachineStatus.Stopped
      })
    }
  }, [])

  const getCurrentState = () => {
    if ("ref" in state) return state.ref.current
    return (state as Bindable<string>).get()
  }

  machine.watch?.(getParams())

  notify = useEffectSync(reconcileEffects)

  const service = {
    state: getState(),
    send,
    context: ctx,
    prop,
    scope,
    refs,
    computed,
    event: getEvent(),
    getStatus,
  } as Service<T>

  return service
}

function useLiveRef<T>(value: T) {
  const ref = useRef(value)
  ref.current = value
  return ref
}

function useProp<T>(value: T) {
  const ref = useLiveRef(value)

  return useStableFn(function get<K extends keyof T>(key: K): T[K] {
    return ref.current[key]
  })
}

function flush(fn: VoidFunction) {
  queueMicrotask(() => {
    flushSync(() => fn())
  })
}
