import { addGlobalEvent } from "../event"
import { createValueStorage } from "./create-storage"
import type { CookieJar, CookieStorageOptions, CookieValueStorage, StorageArea } from "./types"

const ONE_YEAR = 60 * 60 * 24 * 365
const noop = () => {}

function cookieArea<T>(options: CookieStorageOptions<T>): StorageArea {
  const name = encodeURIComponent(options.key)
  const isServer = typeof document === "undefined"

  return {
    available() {
      if (isServer) return false
      return navigator.cookieEnabled
    },

    read() {
      if (isServer) return null
      try {
        return readCookie(document.cookie, name)
      } catch {
        return null
      }
    },

    write(raw) {
      // On the server, setting cookies is up to the response
      if (isServer) return false

      const { path = "/", domain, sameSite = "lax" } = options
      const secure = options.secure ?? location.protocol === "https:"
      const maxAge = raw === null ? 0 : (options.maxAge ?? ONE_YEAR)

      const parts = [
        `${name}=${encodeURIComponent(raw ?? "")}`,
        `path=${path}`,
        `max-age=${maxAge}`,
        `samesite=${sameSite}`,
      ]
      if (domain) parts.push(`domain=${domain}`)
      if (secure) parts.push("secure")

      try {
        document.cookie = parts.join("; ")
        return true
      } catch {
        return false
      }
    },

    watch(notify) {
      // Other tabs, in browsers with the Cookie Store API
      const store = (globalThis as any).cookieStore as EventTarget | undefined
      if (!store) return noop
      return addGlobalEvent<any>(store, "change", (event) => {
        const changed = [...(event.changed ?? []), ...(event.deleted ?? [])]
        if (changed.some((cookie: { name: string }) => cookie.name === name)) notify()
      })
    },
  }
}

/** A value saved in a cookie: the server can read it with `read()`, so it renders right on the first paint */
export function createCookieStorage<T>(options: CookieStorageOptions<T>): CookieValueStorage<T> {
  const storage = createValueStorage("cookie", cookieArea(options), options)
  return {
    ...storage,
    read: (source) => storage.parse(readSource(source, options.key)),
  }
}

function readCookie(header: string | null | undefined, name: string) {
  if (!header) return null

  for (const part of header.split(";")) {
    const index = part.indexOf("=")
    if (index === -1 || part.slice(0, index).trim() !== name) continue
    try {
      return decodeURIComponent(part.slice(index + 1).trim())
    } catch {
      return null
    }
  }
  return null
}

function readSource(source: string | CookieJar | null | undefined, key: string) {
  if (source == null) return null

  const name = encodeURIComponent(key)
  if (typeof source === "string") return readCookie(source, name)

  // Frameworks' cookie objects decode values, not names
  const cookie = source.get(name)
  if (cookie == null) return null
  return typeof cookie === "string" ? cookie : (cookie.value ?? null)
}
