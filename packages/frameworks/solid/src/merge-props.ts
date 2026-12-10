import { mergeProps as zagMergeProps } from "@zag-js/core"
import { $PROXY } from "solid-js"

export type MaybeAccessor<T> = T | (() => T)

const resolve = (source: any) => (typeof source === "function" ? source() : source) || {}

const isComposed = (key: string) => key === "style" || key === "data-ownedby" || key.startsWith("on")

// Solid takes a class array or object, which zag's string merge drops: hand those to Solid as an array
function mergeClass(sources: any[]) {
  const values = sources.map((source) => resolve(source).class).filter((value) => value != null && value !== "")
  if (values.some((value) => typeof value !== "string")) return values
  return zagMergeProps(...values.map((value) => ({ class: value }))).class
}

const keyTraps = {
  get(_: any, key: PropertyKey, receiver: any) {
    if (key === $PROXY) return receiver
    return _.get(key)
  },
  has(_: any, key: PropertyKey) {
    if (key === $PROXY) return true
    return _.has(key)
  },
  ownKeys(_: any) {
    return _.keys()
  },
  getOwnPropertyDescriptor(_: any, key: PropertyKey) {
    if (!_.has(key)) return undefined
    return { configurable: true, enumerable: true, get: () => _.get(key) }
  },
  set: () => true,
  deleteProperty: () => true,
  // Ignore redefinitions like writes; reject non-configurable ones, which the descriptor trap couldn't honor
  defineProperty: (_: any, __: PropertyKey, desc: PropertyDescriptor) => desc.configurable !== false,
  // Locking the internal target would break every later key lookup
  preventExtensions: () => false,
}

export function mergeProps<T>(source: MaybeAccessor<T>): T
export function mergeProps<T, U>(source: MaybeAccessor<T>, source1: MaybeAccessor<U>): T & U
export function mergeProps<T, U, V>(
  source: MaybeAccessor<T>,
  source1: MaybeAccessor<U>,
  source2: MaybeAccessor<V>,
): T & U & V
export function mergeProps<T, U, V, W>(
  source: MaybeAccessor<T>,
  source1: MaybeAccessor<U>,
  source2: MaybeAccessor<V>,
  source3: MaybeAccessor<W>,
): T & U & V & W
// Sources are read on every access, so keys a source adds or drops after the first render reach the element.
// The `$PROXY` marker tells Solid's own `mergeProps`/`splitProps` to stay dynamic too.
export function mergeProps(...sources: any[]) {
  return new Proxy(
    {
      get(key: PropertyKey) {
        if (typeof key !== "string") return undefined
        if (key === "class") return mergeClass(sources)
        if (isComposed(key)) {
          let merged: any = {}
          for (const source of sources) merged = zagMergeProps(merged, { [key]: resolve(source)[key] })
          return merged[key]
        }
        for (let i = sources.length - 1; i >= 0; i--) {
          const value = resolve(sources[i])[key]
          if (value !== undefined) return value
        }
      },
      // Checks the last source first, like `get`, and stops at the first that has the key, so finding
      // a key in a static source never calls (and subscribes to) the function sources before it
      has(key: PropertyKey) {
        if (typeof key !== "string") return false
        for (let i = sources.length - 1; i >= 0; i--) {
          if (Object.prototype.hasOwnProperty.call(resolve(sources[i]), key)) return true
        }
        return false
      },
      keys() {
        const keys = new Set<string>()
        for (const source of sources) for (const key of Object.getOwnPropertyNames(resolve(source))) keys.add(key)
        return [...keys]
      },
    },
    keyTraps,
  )
}
