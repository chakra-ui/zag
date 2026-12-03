import { globalStore } from "../global-store"
import type { StorageArea, StorageKind, StorageOptions, ValueStorage } from "./types"

// Shared by every copy of dom-query, so two installs still hear each other's writes
const listeners = globalStore("storage-listeners@1", () => new Map<string, Set<VoidFunction>>())

export function createValueStorage<T>(
  kind: StorageKind,
  area: StorageArea,
  options: StorageOptions<T>,
): ValueStorage<T> {
  const { key, defaultValue, sync = true } = options
  if (!key) {
    throw new Error(
      `[zag-js/storage] A storage needs a key, like createLocalStorage({ key: "theme", defaultValue: "light" })`,
    )
  }

  const format = getFormat(defaultValue)
  const serialize = options.serialize ?? format.serialize
  const deserialize = options.deserialize ?? format.deserialize

  const listenerKey = `${kind}:${key}`
  let cache: { raw: string | null; value: T } | undefined

  function parse(raw: string | null | undefined) {
    if (raw == null) return defaultValue
    try {
      const value = deserialize(raw)
      return value === undefined ? defaultValue : value
    } catch {
      return defaultValue
    }
  }

  function get() {
    const raw = area.read()
    if (cache?.raw === raw) return cache.value

    cache = { raw, value: parse(raw) }
    return cache.value
  }

  function save(raw: string | null) {
    if (!area.write(raw)) return false
    listeners.get(listenerKey)?.forEach((notify) => notify())
    return true
  }

  function subscribe(listener: (value: T) => void) {
    let last = get()

    const notify = () => {
      const value = get()
      if (value === last) return
      last = value
      listener(value)
    }

    let set = listeners.get(listenerKey)
    if (!set) {
      set = new Set()
      listeners.set(listenerKey, set)
    }
    set.add(notify)

    const unwatch = sync ? area.watch(notify) : undefined

    return () => {
      set.delete(notify)
      unwatch?.()
    }
  }

  return {
    key,
    kind,
    available: area.available,
    get,
    set: (value) => save(serialize(value)),
    remove: () => save(null),
    parse,
    getServerValue: () => defaultValue,
    subscribe,
  }
}

// Strings stay as they are, so a saved "npm" has no quotes
function getFormat<T>(defaultValue: T) {
  switch (typeof defaultValue) {
    case "string":
      return { serialize: (value: T) => String(value), deserialize: (raw: string) => raw as T }
    case "number":
      return {
        serialize: (value: T) => String(value),
        deserialize: (raw: string) => {
          const value = Number(raw)
          return (Number.isNaN(value) ? undefined : value) as T | undefined
        },
      }
    case "boolean":
      return {
        serialize: (value: T) => String(value),
        deserialize: (raw: string) => (raw === "true" ? true : raw === "false" ? false : undefined) as T | undefined,
      }
    default:
      return {
        serialize: (value: T) => JSON.stringify(value),
        deserialize: (raw: string) => JSON.parse(raw) as T,
      }
  }
}
