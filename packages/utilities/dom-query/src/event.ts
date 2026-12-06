import type { MaybeFn } from "@zag-js/types"
import type { NativeEvent } from "./types"

function getComposedPath(event: any): EventTarget[] | undefined {
  return event.composedPath?.() ?? event.nativeEvent?.composedPath?.()
}

export function getEventTarget<T extends EventTarget>(
  event: Partial<Pick<UIEvent, "target" | "composedPath">>,
): T | null {
  const composedPath = getComposedPath(event)
  return (composedPath?.[0] ?? event.target) as T | null
}

export function getNativeEvent<E>(event: E): NativeEvent<E> {
  return (event as any).nativeEvent ?? event
}

/** The `inputType` of an input event, like `insertFromPaste`, from a native or framework event */
export function getInputType(event: unknown): string | undefined {
  return (getNativeEvent(event) as Partial<InputEvent>).inputType
}

interface DOMEventMap extends DocumentEventMap, WindowEventMap, HTMLElementEventMap {}

export const addDomEvent = <K extends keyof DOMEventMap>(
  target: MaybeFn<EventTarget | null>,
  eventName: K | (string & {}),
  handler: (event: DOMEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
) => {
  const node = typeof target === "function" ? target() : target
  node?.addEventListener(eventName, handler as any, options)
  return () => {
    node?.removeEventListener(eventName, handler as any, options)
  }
}

type Handler = (event: any) => void

interface ListenerOptions {
  capture?: boolean | undefined
  passive?: boolean | undefined
}

const registry = new WeakMap<EventTarget, Map<string, Set<Handler>>>()
const nativeListeners = new WeakMap<Set<Handler>, (event: Event) => void>()

const getKey = (type: string, { capture = false, passive = false }: ListenerOptions) =>
  `${type}:${capture ? 1 : 0}:${passive ? 1 : 0}`

/**
 * Adds an event listener that shares one native listener with every other handler for the same
 * target, event type and options. Returns a cleanup that removes the handler.
 */
export function addGlobalEvent<E extends Event = Event>(
  target: EventTarget,
  type: string,
  handler: (event: E) => void,
  options: ListenerOptions = {},
): VoidFunction {
  let byKey = registry.get(target)
  if (!byKey) {
    byKey = new Map()
    registry.set(target, byKey)
  }

  const key = getKey(type, options)
  let handlers = byKey.get(key)

  if (!handlers) {
    const set = new Set<Handler>()
    handlers = set
    byKey.set(key, set)
    // a handler removed earlier in the same dispatch doesn't run, like native listeners
    const dispatch = (event: Event) => {
      for (const fn of Array.from(set)) if (set.has(fn)) fn(event)
    }
    target.addEventListener(type, dispatch, { capture: !!options.capture, passive: !!options.passive })
    nativeListeners.set(set, dispatch)
  }

  handlers.add(handler)

  return () => {
    const set = byKey!.get(key)
    if (!set || !set.delete(handler) || set.size > 0) return
    target.removeEventListener(type, nativeListeners.get(set)!, { capture: !!options.capture })
    nativeListeners.delete(set)
    byKey!.delete(key)
  }
}

export const isSelfTarget = (event: Partial<Pick<UIEvent, "currentTarget" | "target" | "composedPath">>) => {
  const composedPath = getComposedPath(event)
  const target = composedPath?.[0] ?? event.target
  return event.currentTarget === target
}
