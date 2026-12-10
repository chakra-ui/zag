import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { getDefaultLocale, trackLocale } from "../../src/i18n"

beforeEach(() => {
  vi.stubGlobal("navigator", undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("trackLocale on the server", () => {
  test("reports the fallback and doesn't throw", () => {
    const onLocaleChange = vi.fn()
    const cleanup = trackLocale({ locale: "fr-CA", onLocaleChange })
    expect(onLocaleChange).toHaveBeenCalledWith({ locale: "fr-CA", dir: "ltr" })
    expect(() => cleanup()).not.toThrow()
  })

  test("getDefaultLocale falls back to en-US", () => {
    expect(getDefaultLocale()).toEqual({ locale: "en-US", dir: "ltr" })
  })
})
