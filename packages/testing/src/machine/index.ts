import type { InputProps, Machine, MachineSchema, Service } from "@zag-js/core"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { onTestFinished, vi } from "vitest"

export interface StartOptions<T extends MachineSchema, Api> {
  machine: Machine<T>
  connect: (service: Service<T>, normalize: typeof normalizeProps) => Api
  props?: InputProps<T> | undefined
}

export interface Started<T extends MachineSchema, Api> {
  /** The connected API right now */
  api: () => Api
  /** Sends an event, then waits for the machine to handle it */
  send: (event: T["event"]) => Promise<void>
  /** Runs `fn`, then waits for deferred sends and the updates they cause */
  act: <R>(fn: () => R | Promise<R>) => Promise<R>
  /** Updates props the way a parent re-render would, then waits */
  setProps: (props: Partial<InputProps<T>>) => Promise<void>
  service: VanillaMachine<T>
  /** Stops the machine. Runs on its own when the test finishes */
  stop: () => void
}

async function flush() {
  for (let i = 0; i < 2; i++) {
    if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(0)
    else await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

function createHarness<T extends MachineSchema, Api>({ machine, connect, props }: StartOptions<T, Api>) {
  const service = new VanillaMachine<T>(machine, props ?? ({} as InputProps<T>))
  const cleanups: Array<() => void> = []

  let stopped = false
  const stop = () => {
    if (stopped) return
    stopped = true
    for (const cleanup of cleanups) cleanup()
    service.stop()
  }

  try {
    onTestFinished(stop)
  } catch {
    // Called outside a running test: call `stop` yourself
  }

  const act = async <R>(fn: () => R | Promise<R>) => {
    const result = await fn()
    await flush()
    return result
  }

  const harness: Started<T, Api> = {
    api: () => connect(service.service, normalizeProps),
    service,
    stop,
    act,
    send: (event) => act(() => service.send(event)),
    async setProps(next) {
      service.updateProps(next as InputProps<T>)
      await flush()
    },
  }

  return { harness, service, cleanups }
}

/**
 * Starts a machine with nothing rendered: send events, read the connected API, check callbacks. For tests of the
 * machine's own logic
 */
export function startMachine<T extends MachineSchema, Api>(options: StartOptions<T, Api>): Started<T, Api> {
  const { harness, service } = createHarness(options)
  service.start()
  return harness
}

/** Binds an element to a prop getter of the connected API. Reapplied on every update */
export type Bind<Api> = (element: Element, getProps: (api: Api) => Record<string, any>) => void

// The index signature lets `render` return elements without a `root`
type Markup = { [key: string]: unknown; root?: Element }

type Connect<T extends MachineSchema> = StartOptions<T, any>["connect"]

// Generic over `connect` itself: inferring `Api` from a generic `connect` beside `render` gives `unknown`
export interface MountOptions<
  T extends MachineSchema,
  C extends Connect<T>,
  Rendered extends Markup,
> extends StartOptions<T, ReturnType<C>> {
  connect: C
  /** Builds the markup. Return `root` to append it to the document */
  render?: (bind: Bind<ReturnType<C>>) => Rendered
}

export type Mounted<T extends MachineSchema, Api, Rendered> = Omit<Rendered, "root"> &
  Started<T, Api> & {
    root: Element | undefined
    /** Stops the machine and removes the markup. Runs on its own when the test finishes */
    unmount: () => void
  }

/** Starts a machine with real elements bound to it, without a framework */
export function mountMachine<
  T extends MachineSchema,
  C extends Connect<T>,
  Rendered extends Markup = { root?: Element },
>(options: MountOptions<T, C, Rendered>): Mounted<T, ReturnType<C>, Rendered> {
  type Api = ReturnType<C>
  const { harness, service, cleanups } = createHarness(options)
  const bindings: Array<{ element: Element; getProps: (api: Api) => Record<string, any>; cleanup?: () => void }> = []
  const rendered = options.render?.((element, getProps) => bindings.push({ element, getProps })) ?? ({} as Rendered)

  const apply = () => {
    const current = harness.api()
    for (const binding of bindings) {
      binding.cleanup = spreadProps(binding.element, binding.getProps(current), service.service.scope.id)
    }
  }

  if (rendered.root) document.body.append(rendered.root)
  apply()
  const unsubscribe = service.subscribe(apply)
  cleanups.push(() => {
    unsubscribe()
    for (const binding of bindings) binding.cleanup?.()
    rendered.root?.remove()
  })
  service.start()

  return { ...rendered, ...harness, root: rendered.root, unmount: harness.stop }
}
