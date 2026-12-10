// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { getDefaultLocale, trackLocale } from "../../src/i18n"

function setLanguage(language: string) {
  Object.defineProperty(navigator, "language", { value: language, configurable: true })
}

afterEach(() => {
  setLanguage("en-US")
})

describe("getDefaultLocale", () => {
  test("reads the browser's language and direction", () => {
    setLanguage("ar-EG")
    expect(getDefaultLocale()).toEqual({ locale: "ar-EG", dir: "rtl" })
  })

  test("uses the fallback for an invalid language", () => {
    setLanguage("not a locale!")
    expect(getDefaultLocale("fr-FR")).toEqual({ locale: "fr-FR", dir: "ltr" })
  })
})

describe("trackLocale", () => {
  test("reports the locale right away", () => {
    setLanguage("de-DE")
    const onLocaleChange = vi.fn()
    const cleanup = trackLocale({ onLocaleChange })
    expect(onLocaleChange).toHaveBeenCalledWith({ locale: "de-DE", dir: "ltr" })
    cleanup()
  })

  test("reports a language change", () => {
    const onLocaleChange = vi.fn()
    const cleanup = trackLocale({ onLocaleChange })

    setLanguage("he-IL")
    window.dispatchEvent(new Event("languagechange"))

    expect(onLocaleChange).toHaveBeenLastCalledWith({ locale: "he-IL", dir: "rtl" })
    cleanup()
  })

  test("skips a languagechange that keeps the same locale", () => {
    const onLocaleChange = vi.fn()
    const cleanup = trackLocale({ onLocaleChange })

    window.dispatchEvent(new Event("languagechange"))

    expect(onLocaleChange).toHaveBeenCalledTimes(1)
    cleanup()
  })

  test("uses the locale option as the fallback", () => {
    setLanguage("not a locale!")
    const onLocaleChange = vi.fn()
    const cleanup = trackLocale({ locale: "ja-JP", onLocaleChange })
    expect(onLocaleChange).toHaveBeenCalledWith({ locale: "ja-JP", dir: "ltr" })
    cleanup()
  })

  test("stops listening after cleanup", () => {
    const onLocaleChange = vi.fn()
    const cleanup = trackLocale({ onLocaleChange })
    cleanup()

    setLanguage("he-IL")
    window.dispatchEvent(new Event("languagechange"))

    expect(onLocaleChange).toHaveBeenCalledTimes(1)
  })
})
