// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest"
import { createCookieStorage, createLocalStorage, createSessionStorage } from "../src/storage"

function clearCookies() {
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim()
    if (name) document.cookie = `${name}=; path=/; max-age=0`
  }
}

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  clearCookies()
})

describe("storage / values", () => {
  test("returns the default when nothing is saved", () => {
    const theme = createLocalStorage({ key: "theme", defaultValue: "light" })
    expect(theme.get()).toBe("light")
  })

  test("saves, reads and removes a value", () => {
    const theme = createLocalStorage({ key: "theme", defaultValue: "light" })
    theme.set("dark")
    expect(theme.get()).toBe("dark")
    theme.remove()
    expect(theme.get()).toBe("light")
  })

  test("saves strings without quotes", () => {
    const theme = createLocalStorage({ key: "theme", defaultValue: "light" })
    theme.set("dark")
    expect(localStorage.getItem("theme")).toBe("dark")
  })

  test("saves numbers and booleans as text", () => {
    const width = createLocalStorage({ key: "width", defaultValue: 240 })
    const open = createLocalStorage({ key: "open", defaultValue: false })
    width.set(320)
    open.set(true)

    expect(localStorage.getItem("width")).toBe("320")
    expect(width.get()).toBe(320)
    expect(open.get()).toBe(true)
  })

  test("saves objects as JSON and returns the same object until it changes", () => {
    const layouts = createLocalStorage<Record<string, number[]>>({ key: "layouts", defaultValue: {} })
    layouts.set({ "a,b": [30, 70] })

    expect(localStorage.getItem("layouts")).toBe('{"a,b":[30,70]}')
    expect(layouts.get()).toEqual({ "a,b": [30, 70] })
    expect(layouts.get()).toBe(layouts.get())
  })

  test("falls back to the default when a saved value doesn't load", () => {
    localStorage.setItem("layouts", "{oops")
    localStorage.setItem("width", "wide")
    expect(createLocalStorage({ key: "layouts", defaultValue: {} }).get()).toEqual({})
    expect(createLocalStorage({ key: "width", defaultValue: 240 }).get()).toBe(240)
  })

  test("a deserialize that returns undefined falls back to the default", () => {
    const managers = ["npm", "pnpm"] as const
    const pm = createLocalStorage<(typeof managers)[number]>({
      key: "pm",
      defaultValue: "npm",
      deserialize: (raw) => managers.find((value) => value === raw),
    })
    localStorage.setItem("pm", "garbage")
    expect(pm.get()).toBe("npm")
  })

  test("session storage is separate from local storage", () => {
    createSessionStorage({ key: "tab", defaultValue: "a" }).set("b")
    expect(createLocalStorage({ key: "tab", defaultValue: "a" }).get()).toBe("a")
    expect(sessionStorage.getItem("tab")).toBe("b")
  })

  test("needs a key", () => {
    expect(() => createLocalStorage({ key: "", defaultValue: "" })).toThrow()
  })
})

describe("storage / subscribe", () => {
  test("hears writes from another storage with the same key", () => {
    const a = createLocalStorage({ key: "theme", defaultValue: "light" })
    const b = createLocalStorage({ key: "theme", defaultValue: "light" })
    const listener = vi.fn()

    const stop = a.subscribe(listener)
    b.set("dark")
    expect(listener).toHaveBeenCalledWith("dark")

    stop()
    b.set("light")
    expect(listener).toHaveBeenCalledTimes(1)
  })

  test("skips writes that leave the value the same", () => {
    const theme = createLocalStorage({ key: "theme", defaultValue: "light" })
    theme.set("dark")
    const listener = vi.fn()
    theme.subscribe(listener)
    theme.set("dark")
    expect(listener).not.toHaveBeenCalled()
  })

  test("hears another tab clearing storage", () => {
    const theme = createLocalStorage({ key: "theme", defaultValue: "light" })
    theme.set("dark")
    const listener = vi.fn()
    theme.subscribe(listener)

    localStorage.clear()
    window.dispatchEvent(new StorageEvent("storage", { key: null, storageArea: localStorage }))
    expect(listener).toHaveBeenCalledWith("light")
  })

  test("ignores other tabs when sync is off", () => {
    const theme = createLocalStorage({ key: "theme", defaultValue: "light", sync: false })
    const listener = vi.fn()
    theme.subscribe(listener)

    localStorage.setItem("theme", "dark")
    window.dispatchEvent(new StorageEvent("storage", { key: "theme", storageArea: localStorage }))
    expect(listener).not.toHaveBeenCalled()
  })
})

describe("storage / server", () => {
  test("renders with the default on the server", () => {
    const theme = createLocalStorage({ key: "theme", defaultValue: "light" })
    theme.set("dark")
    expect(theme.getServerValue()).toBe("light")
  })

  test("parses a string read elsewhere, with the same rules as get", () => {
    const width = createLocalStorage({ key: "width", defaultValue: 240 })
    expect(width.parse("320")).toBe(320)
    expect(width.parse("wide")).toBe(240)
    expect(width.parse(null)).toBe(240)
  })

  test("reads a cookie from a request header", () => {
    const theme = createCookieStorage({ key: "theme", defaultValue: "light" })
    expect(theme.read("a=1; theme=dark%20mode")).toBe("dark mode")
    expect(theme.read("a=1")).toBe("light")
  })

  test("reads a cookie from a framework's cookie object", () => {
    const layouts = createCookieStorage<Record<string, number[]>>({ key: "layouts", defaultValue: {} })
    const withValue = { get: () => ({ value: '{"a,b":[30,70]}' }) }
    const withString = { get: () => '{"a,b":[40,60]}' }
    const missing = { get: () => undefined }

    expect(layouts.read(withValue)).toEqual({ "a,b": [30, 70] })
    expect(layouts.read(withString)).toEqual({ "a,b": [40, 60] })
    expect(layouts.read(missing)).toEqual({})
  })

  test("saves and removes a cookie in the browser", () => {
    const theme = createCookieStorage({ key: "theme", defaultValue: "light" })
    theme.set("dark")
    expect(document.cookie).toContain("theme=dark")
    expect(theme.get()).toBe("dark")

    theme.remove()
    expect(theme.get()).toBe("light")
  })
})

describe("storage / script", () => {
  test("sets only listed values on a data attribute", () => {
    const density = createLocalStorage({ key: "density", defaultValue: "comfortable" })
    const script = density.script({ attribute: "data-density", values: ["compact", "comfortable"] })

    expect(script).toContain('localStorage.getItem("density")')
    expect(script).toContain('["compact","comfortable"]')
    expect(script).toContain('setAttribute("data-density",s)')
  })

  test("can't close its own script tag", () => {
    const storage = createLocalStorage({ key: "</script><script>alert(1)", defaultValue: "" })
    const script = storage.script({ attribute: "data-x", values: ["</script>"] })
    expect(script).not.toContain("</script>")
  })
})
