import type {
  ActionsOrFn,
  Bindable,
  BindableContext,
  BindableRefs,
  ChooseFn,
  ComputedFn,
  EffectsOrFn,
  GuardFn,
  Machine,
  MachineSchema,
  Params,
  PropFn,
  Scope,
  Service,
  Transition,
} from "@zag-js/core"
import {
  createReplaceTracker,
  createScope,
  findTransition,
  getExitEnterStates,
  hasTag,
  INIT_STATE,
  MachineStatus,
  matchesState,
  resolveStateValue,
} from "@zag-js/core"
import { subscribe } from "@zag-js/store"
import {
  callAll,
  compact,
  ensure,
  identity,
  isEqual,
  isFunction,
  isString,
  runIfFn,
  toArray,
  warn,
} from "@zag-js/utils"
import { bindable } from "./bindable"
import { createRefs } from "./refs"
import { mergeMachineProps } from "./merge-machine-props"

export class VanillaMachine<T extends MachineSchema> {
  scope: Scope
  context: BindableContext<T>
  prop: PropFn<T>
  state: Bindable<T["state"]>
  refs: BindableRefs<T>
  computed: ComputedFn<T>

  private event: T["event"] = { type: "" } as T["event"]
  private previousEvent: T["event"] = { type: "" } as T["event"]

  private effects = new Map<string, VoidFunction>()
  private replaceTracker = createReplaceTracker()
  private transition: Transition<T> | null = null

  private cleanups: VoidFunction[] = []
  private subscriptions: Array<(service: Service<T>) => void> = []

  private userProps: Partial<T["props"]> | undefined
  private userPropsSources: Array<Partial<T["props"]> | (() => Partial<T["props"]>)> = []

  private getUserProps = (): Partial<T["props"]> => {
    let props = this.userProps
    for (const source of this.userPropsSources) {
      const next = runIfFn(source)
      props = props ? mergeMachineProps(props, next) : next
    }
    return props!
  }

  private getEvent = () => ({
    ...this.event,
    current: () => this.event,
    previous: () => this.previousEvent,
  })

  private getState = () => ({
    ...this.state,
    matches: (...values: T["state"][]) =>
      values.some((value) => matchesState(this.state.get() as string, value as string)),
    hasTag: (tag: T["tag"]) => hasTag(this.machine, this.state.get(), tag),
  })

  private debug = (...args: any[]) => {
    if (this.machine.debug) console.log(...args)
  }

  private notify = () => {
    this.publish()
  }

  constructor(
    private machine: Machine<T>,
    userProps: Partial<T["props"]> | (() => Partial<T["props"]>) = {},
  ) {
    if (isFunction(userProps)) this.userPropsSources.push(userProps)
    else this.userProps = userProps

    // create scope
    const { id, ids, getRootNode } = runIfFn(userProps) as any
    this.scope = createScope({ id, ids, getRootNode })

    // create prop
    const prop: PropFn<T> = (key) => {
      const __props = this.getUserProps()
      const props: any = machine.props?.({ props: compact(__props), scope: this.scope }) ?? __props
      return props[key] as any
    }
    this.prop = prop

    // create context
    const context: any = machine.context?.({
      prop,
      bindable,
      scope: this.scope,
      flush(fn: VoidFunction) {
        queueMicrotask(fn)
      },
      getContext() {
        return ctx as any
      },
      getComputed() {
        return computed as any
      },
      getRefs() {
        return refs as any
      },
      getEvent: this.getEvent.bind(this),
    })

    // subscribe to context changes
    if (context) {
      Object.values(context).forEach((item: any) => {
        const unsub = subscribe(item.ref, () => this.notify())
        this.cleanups.push(unsub)
      })
    }

    // context function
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
    this.context = ctx

    const computed: ComputedFn<T> = (key) => {
      ensure(machine.computed, () => `[zag-js] No computed object found on machine`)
      return machine.computed[key]({
        context: ctx as any,
        event: this.getEvent(),
        prop,
        refs: this.refs,
        scope: this.scope,
        computed: computed as any,
      })
    }
    this.computed = computed

    const refs: BindableRefs<T> = createRefs(machine.refs?.({ prop, context: ctx }) ?? {})
    this.refs = refs

    // state
    const state = bindable(() => ({
      defaultValue: resolveStateValue(machine, machine.initialState({ prop })),
      onChange: (nextState, prevState) => {
        const { exiting, entering } = getExitEnterStates(this.machine, prevState, nextState, this.transition?.reenter)

        exiting.forEach((item) => {
          const exitEffects = this.effects.get(item.path)
          exitEffects?.()
          this.effects.delete(item.path)
        })

        exiting.forEach((item) => {
          this.action(item.state?.exit)
        })

        this.action(this.transition?.actions)

        entering.forEach((item) => {
          const cleanup = this.effect(item.state?.effects)
          if (cleanup) {
            const existing = this.effects.get(item.path)
            this.effects.set(item.path, existing ? callAll(existing, cleanup) : cleanup)
          }
        })

        if (prevState === INIT_STATE) {
          this.action(machine.entry)
          const cleanup = this.effect(machine.effects)
          if (cleanup) {
            const existing = this.effects.get(INIT_STATE)
            this.effects.set(INIT_STATE, existing ? callAll(existing, cleanup) : cleanup)
          }
        }

        entering.forEach((item) => {
          this.action(item.state?.entry)
        })
      },
    }))
    this.state = state
    this.cleanups.push(subscribe(this.state.ref, () => this.notify()))
  }

  updateProps(newProps: Partial<T["props"]> | (() => Partial<T["props"]>)) {
    const sources = this.userPropsSources
    if (isFunction(newProps)) {
      sources.push(newProps)
    } else if (sources.length === 0) {
      this.userProps = mergeMachineProps(this.userProps!, newProps)
    } else {
      const lastIndex = sources.length - 1
      const previous = sources[lastIndex]
      if (isFunction(previous)) {
        const patch = mergeMachineProps({}, newProps)
        if (patch && Object.keys(patch).length > 0) sources.push(patch)
      } else {
        sources[lastIndex] = mergeMachineProps(previous, newProps)
      }
    }

    this.notify()
  }

  send = (event: T["event"]) => {
    if (this.status !== MachineStatus.Started) {
      // Held until the first start, e.g. a focus during the first render
      this.pendingEvents?.push(event)
      return
    }

    const key = event?.replaces
    const token = key ? this.replaceTracker.claim(key) : undefined

    queueMicrotask(() => {
      if (!event) return
      if (key && token && this.replaceTracker.isReplaced(key, token)) return

      this.previousEvent = this.event
      this.event = event

      this.debug("send", event)

      let currentState = this.state.get()

      const eventType = event.type as string
      const { transitions, source } = findTransition(this.machine, currentState, eventType)
      const transition = this.choose(transitions)
      if (!transition) return

      // save current transition
      this.transition = transition
      const target = resolveStateValue(this.machine, transition.target ?? currentState, source)

      this.debug("transition", transition)

      const changed = target !== currentState
      if (changed) {
        // state change is high priority
        this.state.set(target)
      } else if (transition.reenter) {
        // reenter will re-invoke the current state
        this.state.invoke(currentState, currentState)
      } else {
        // call transition actions
        this.action(transition.actions)
      }
    })
  }

  private action = (keys: ActionsOrFn<T> | undefined) => {
    const strs = isFunction(keys) ? keys(this.getParams()) : keys
    if (!strs) return
    const fns = strs.map((s) => {
      const fn = this.machine.implementations?.actions?.[s]
      if (!fn) warn(`[zag-js] No implementation found for action "${JSON.stringify(s)}"`)
      return fn
    })
    for (const fn of fns) {
      fn?.(this.getParams())
    }
  }

  private guard = (str: T["guard"] | GuardFn<T>) => {
    if (isFunction(str)) return str(this.getParams())
    const fn = this.machine.implementations?.guards?.[str]
    if (!fn) warn(`[zag-js] No implementation found for guard "${JSON.stringify(str)}"`)
    return fn?.(this.getParams())
  }

  private effect = (keys: EffectsOrFn<T> | undefined) => {
    const strs = isFunction(keys) ? keys(this.getParams()) : keys
    if (!strs) return
    const fns = strs.map((s) => {
      const fn = this.machine.implementations?.effects?.[s]
      if (!fn) warn(`[zag-js] No implementation found for effect "${JSON.stringify(s)}"`)
      return fn
    })
    const cleanups: VoidFunction[] = []
    for (const fn of fns) {
      const cleanup = fn?.(this.getParams())
      if (cleanup) cleanups.push(cleanup)
    }
    return () => cleanups.forEach((fn) => fn?.())
  }

  private choose: ChooseFn<T> = (transitions) => {
    return toArray(transitions).find((t: any) => {
      let result = !t.guard
      if (isString(t.guard)) result = !!this.guard(t.guard)
      else if (isFunction(t.guard)) result = t.guard(this.getParams())
      return result
    })
  }

  start() {
    this.status = MachineStatus.Started
    this.debug("initializing...")
    this.state.invoke(this.state.initial!, INIT_STATE)
    this.setupTrackers()

    const pendingEvents = this.pendingEvents
    this.pendingEvents = null
    pendingEvents?.forEach((event) => this.send(event))
  }

  stop() {
    // run exit effects
    this.effects.forEach((fn) => fn?.())
    this.effects.clear()
    this.transition = null
    this.action(this.machine.exit)

    // unsubscribe from all subscriptions
    this.cleanups.forEach((unsub) => unsub())
    this.cleanups = []
    this.subscriptions = []

    this.status = MachineStatus.Stopped
    this.debug("unmounting...")
  }

  subscribe = (fn: (service: Service<T>) => void) => {
    this.subscriptions.push(fn)
    return () => {
      const index = this.subscriptions.indexOf(fn)
      if (index > -1) this.subscriptions.splice(index, 1)
    }
  }

  private status = MachineStatus.NotStarted
  // `null` once started, so events sent after `stop` are dropped
  private pendingEvents: T["event"][] | null = []

  get service(): Service<T> {
    return {
      state: this.getState(),
      send: this.send,
      context: this.context,
      prop: this.prop,
      scope: this.scope,
      refs: this.refs,
      computed: this.computed,
      event: this.getEvent(),
      getStatus: () => this.status,
    } as Service<T>
  }

  private publish = () => {
    this.callTrackers()
    this.subscriptions.forEach((fn) => fn(this.service))
  }

  private trackers: { deps: any[]; fn: any }[] = []

  private setupTrackers = () => {
    this.machine.watch?.(this.getParams())
  }

  private callTrackers = () => {
    this.trackers.forEach(({ deps, fn }) => {
      const next = deps.map((dep) => dep())
      if (!isEqual(fn.prev, next)) {
        fn()
        fn.prev = next
      }
    })
  }

  getParams = (): Params<T> =>
    ({
      state: this.getState(),
      context: this.context,
      event: this.getEvent(),
      prop: this.prop,
      send: this.send,
      action: this.action,
      guard: this.guard,
      track: (deps: any[], fn: any) => {
        fn.prev = deps.map((dep) => dep())
        this.trackers.push({ deps, fn })
      },
      refs: this.refs,
      computed: this.computed,
      flush: identity,
      scope: this.scope,
      choose: this.choose,
    }) as Params<T>
}
