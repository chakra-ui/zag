import type { Machine, MachineSchema, Service } from "./types"

/** A machine a framework adapter started */
export interface RunningMachine<T extends MachineSchema = any> {
  readonly machine: Machine<T>
  /** Its service as of the last render: read its state, send it events, or pass it to `connect` */
  getService(): Service<T>
  /**
   * Calls `fn` after the machine's state or context changes, once the framework has updated the page. A call can
   * come with nothing changed, so compare what you read. Returns a function that stops it.
   */
  subscribe(fn: VoidFunction): VoidFunction
}

export interface MachineListener {
  /** A machine started, or was already running when the listener subscribed */
  onStart?: ((running: RunningMachine) => void) | undefined
  onStop?: ((running: RunningMachine) => void) | undefined
}

interface Registry {
  running: Set<RunningMachine>
  listeners: Set<MachineListener>
}

// On globalThis, so two copies of core on one page share one registry
const key = Symbol.for("zag-js.machine-registry")

function getRegistry(): Registry {
  const store = globalThis as typeof globalThis & { [key]?: Registry }
  store[key] ??= { running: new Set(), listeners: new Set() }
  return store[key]
}

/**
 * Hears every machine on the page, for tools like an agent bridge or devtools: the ones already running, then each
 * one that starts or stops. Returns a function that stops listening.
 */
export function subscribeMachines(listener: MachineListener): VoidFunction {
  const registry = getRegistry()
  registry.listeners.add(listener)
  registry.running.forEach((running) => listener.onStart?.(running))
  return () => {
    registry.listeners.delete(listener)
  }
}

/** For framework adapters: call once the machine starts. Returns the function to call when it stops */
export function registerMachine(running: RunningMachine): VoidFunction {
  const registry = getRegistry()
  registry.running.add(running)
  registry.listeners.forEach((listener) => listener.onStart?.(running))
  return () => {
    if (!registry.running.delete(running)) return
    registry.listeners.forEach((listener) => listener.onStop?.(running))
  }
}
