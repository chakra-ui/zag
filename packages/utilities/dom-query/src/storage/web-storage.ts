import { addGlobalEvent } from "../event"
import { createValueStorage } from "./create-storage"
import type { StorageArea, StorageOptions, StorageScriptOptions, WebValueStorage } from "./types"

const PROBE = "__zag_storage_probe__"
const noop = () => {}

function webStorageArea(kind: "local" | "session", key: string): StorageArea {
  // Reading the property itself throws where storage is blocked, like a sandboxed iframe
  const getArea = (): Storage | undefined => {
    try {
      return kind === "local" ? globalThis.localStorage : globalThis.sessionStorage
    } catch {
      return undefined
    }
  }

  return {
    available() {
      const area = getArea()
      if (!area) return false
      try {
        area.setItem(PROBE, PROBE)
        area.removeItem(PROBE)
        return true
      } catch {
        return false
      }
    },

    read() {
      try {
        return getArea()?.getItem(key) ?? null
      } catch {
        return null
      }
    },

    write(raw) {
      const area = getArea()
      if (!area) return false
      try {
        if (raw === null) area.removeItem(key)
        else area.setItem(key, raw)
        return true
      } catch {
        return false
      }
    },

    watch(notify) {
      // Only localStorage is shared between tabs
      if (kind !== "local" || typeof window === "undefined") return noop
      return addGlobalEvent<StorageEvent>(window, "storage", (event) => {
        if (event.storageArea !== getArea()) return
        // A null key means the whole area was cleared
        if (event.key === null || event.key === key) notify()
      })
    },
  }
}

function createWebStorage<T>(kind: "local" | "session", options: StorageOptions<T>): WebValueStorage<T> {
  const storage = createValueStorage(kind, webStorageArea(kind, options.key), options)
  return {
    ...storage,
    script: (scriptOptions) => createScript(kind, options.key, scriptOptions),
  }
}

/** A value saved in localStorage: kept until removed, and shared with other tabs */
export function createLocalStorage<T>(options: StorageOptions<T>): WebValueStorage<T> {
  return createWebStorage("local", options)
}

/** A value saved in sessionStorage: kept while the tab is open */
export function createSessionStorage<T>(options: StorageOptions<T>): WebValueStorage<T> {
  return createWebStorage("session", options)
}

// Safe inside an inline <script>: no `</script>` can close it early
const literal = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c")

function createScript(kind: "local" | "session", key: string, options: StorageScriptOptions) {
  if (!options.attribute.startsWith("data-")) {
    throw new Error(`[zag-js/storage] The script only sets data-* attributes, not "${options.attribute}"`)
  }

  const area = kind === "local" ? "localStorage" : "sessionStorage"
  return [
    "(function(){try{",
    `var s=${area}.getItem(${literal(key)}),t=document.currentScript,el=t&&t.previousElementSibling;`,
    `if(el&&s!==null&&${literal(options.values)}.indexOf(s)>-1)el.setAttribute(${literal(options.attribute)},s)`,
    "}catch(e){}})()",
  ].join("")
}
